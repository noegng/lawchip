"""Deploy LawChip end to end: own processor, transistors, 4 circuits, RuleBook, rule v1, formula declarations.

  python3 deploy/deploy.py --network fork               # anvil fork of X Layer: fake OKB/BEM, impersonated author
  python3 deploy/deploy.py --network mainnet --plan     # read-only: exact fees read on chain, estimated cost
  LAWCHIP_ALLOW_MAINNET=1 DEPLOYER_ADDRESS=0x… DEPLOYER_KEYSTORE=… DEPLOYER_PASSWORD_FILE=… \
      python3 deploy/deploy.py --network mainnet          # Noé only: asks to type DEPLOY

Writes deployments/<network>.json (read by web/build.py). Every circuit is checked on chain after tape-out:
stored netlist == compiled netlist, and eval()/step() == the Python reference on the published vectors.
"""
from __future__ import annotations

import argparse
import calendar
import json
import os
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "circuits"))
from lawchip import law as L, minwage as MW, rideco as R, sim  # noqa: E402
from lawchip.chain import MAINNET_RPC, Cast, tapedout_id  # noqa: E402

FACTORY = "0x1f09DAeFA827f02CBb40967cc91b259763760761"
BEM = "0x60e62Efa9405d6873C5deaBD4E6CC91c25363952"
BEM_WHALE_FORK = "0x2CcF8aa17F5DF9Fb5D51C9de12135a913fF29f7A"  # BEM/OKB pool: only used to fund the fork author
FORK_AUTHOR = "0x00000000000000000000000000000000000A11CE"
CHAIN_ID = 196
EFFECTIVE = calendar.timegm(time.strptime("2026-07-01", "%Y-%m-%d"))  # 2026-07-01 00:00 UTC
ORDER = ["law", "rideco1", "rideco2", "minwage"]
GAS_ESTIMATE = {"createCPU": 1_600_000, "approve": 50_000, "mint": 120_000, "tapeout_per_kb": 850_000,
                "rulebook": 1_400_000, "publishRule": 260_000, "declareFormula": 220_000}


def b32(s: str) -> str:
    return "0x" + s.encode().hex().ljust(64, "0")


class Sender:
    def __init__(self, c: Cast, network: str):
        self.c, self.network, self.ledger = c, network, []
        if network == "fork":
            self.addr = FORK_AUTHOR
            c("rpc", "anvil_setBalance", self.addr, hex(10**20))
            c("rpc", "anvil_impersonateAccount", self.addr)
            c("rpc", "anvil_impersonateAccount", BEM_WHALE_FORK)
            c("rpc", "anvil_setBalance", BEM_WHALE_FORK, hex(10**18))
            c.send_unlocked(BEM_WHALE_FORK, BEM, "transfer(address,uint256)", self.addr, str(10**8))  # 1 BEM
            self.auth = ["--from", self.addr, "--unlocked"]
        else:
            self.addr = os.environ["DEPLOYER_ADDRESS"]
            self.auth = ["--keystore", os.environ["DEPLOYER_KEYSTORE"], "--password-file", os.environ["DEPLOYER_PASSWORD_FILE"]]
        self.gas_price = int(Cast(MAINNET_RPC)("gas-price"))

    def send(self, label: str, *args: str, value: int = 0) -> dict:
        rc = json.loads(self.c("send", *self.auth, "--value", str(value), "--json", *args))
        assert rc["status"] in ("0x1", 1), rc
        gas = int(rc["gasUsed"], 16)
        self.ledger.append({"tx": label, "hash": rc["transactionHash"], "value_wei": value, "gas": gas,
                            "okb_at_mainnet_gas_price": (value + gas * self.gas_price) / 1e18})
        print(f"  ✓ {label}  gas={gas:,}  value={value / 1e18:.4f} OKB")
        return rc

    def create(self, label: str, bytecode: str) -> str:
        rc = json.loads(self.c("send", *self.auth, "--json", "--create", bytecode))
        assert rc["status"] in ("0x1", 1), rc
        gas = int(rc["gasUsed"], 16)
        self.ledger.append({"tx": label, "hash": rc["transactionHash"], "value_wei": 0, "gas": gas,
                            "okb_at_mainnet_gas_price": gas * self.gas_price / 1e18})
        print(f"  ✓ {label}  gas={gas:,}  at {rc['contractAddress']}")
        return rc["contractAddress"]


def compiled() -> dict:
    law = L.parse(open(os.path.join(ROOT, "circuits", "laws", "id-2w-cut-v1.law")).read())
    return {"law": L.build(law), "rideco1": R.build(1), "rideco2": R.build(2), "minwage": MW.build(), "_law": law}


def plan(c: Cast, nls: dict) -> dict:
    tap_fee = None
    deploy_fee, proto_fee = c.uint(FACTORY, "deployFee()(uint256)"), c.uint(FACTORY, "protocolFee()(uint256)")
    # TAPEOUT_FEE of a zero-price processor: same as Lingxi (#419) and OrderGuard, read on chain
    tap_fee = c.uint("0xf70d324Da8C1C4Cb0dE3FF147E53E7E9db543c4e", "TAPEOUT_FEE()(uint256)")
    opener_fee = c.uint("0x536adD8F30f03b69f6fbF29d425A816A0dC50106", "FEE()(uint256)")
    gp = int(c("gas-price"))
    kb = sum(len(nls[k].encode()) for k in ORDER) / 1024
    gas = (GAS_ESTIMATE["createCPU"] + 3 * GAS_ESTIMATE["approve"] + 2 * GAS_ESTIMATE["mint"] + kb * GAS_ESTIMATE["tapeout_per_kb"]
           + GAS_ESTIMATE["rulebook"] + GAS_ESTIMATE["publishRule"] + 2 * GAS_ESTIMATE["declareFormula"])
    okb = (4 * tap_fee + gas * gp) / 1e18
    bem = (deploy_fee + 2 * proto_fee) / 1e8
    out = {"bem_needed": bem, "okb_circuits_rulebook": okb, "okb_container_deweb": opener_fee / 1e18,
           "okb_total": okb + opener_fee / 1e18 + 0.002, "tapeout_fee_okb": tap_fee / 1e18, "gas_estimate": int(gas),
           "gas_price_gwei": gp / 1e9, "gates": {k: nls[k].gates for k in ORDER}}
    print(json.dumps(out, indent=1))
    return out


def check_circuit(c: Cast, proc: str, cid: int, key: str, nl) -> None:
    info = [int(x.split()[0]) for x in c.call(proc, "circuitInfo(uint256)(uint32,uint32,uint32,uint32)", str(cid)).split("\n")]
    assert info == [nl.n_in, nl.n_out, nl.n_latch, nl.gates], (key, info)
    assert c.call(proc, "netlist(uint256)(bytes)", str(cid)).lower() == nl.hex().lower(), f"{key}: stored netlist differs"


def eval_chain(c: Cast, proc: str, cid: int, bits: list[int], n_out: int) -> list[int]:
    res = c.call(proc, "eval(uint256,bytes)(bytes)", str(cid), "0x" + sim.pack(bits).hex())
    return sim.unpack(bytes.fromhex(res[2:]), n_out)


def step_chain(c: Cast, proc: str, cid: int, state: list[int], bits: list[int], n_latch: int, n_out: int):
    res = c.call(proc, "step(uint256,bytes,bytes)(bytes,bytes)", str(cid), "0x" + sim.pack(state).hex(), "0x" + sim.pack(bits).hex()).split("\n")
    return sim.unpack(bytes.fromhex(res[0].strip()[2:]), n_latch), sim.unpack(bytes.fromhex(res[1].strip()[2:]), n_out)


def verify_on_chain(c: Cast, proc: str, ids: dict, nls: dict) -> dict:
    circuits = json.load(open(os.path.join(ROOT, "build", "circuits.json")))
    law = nls["_law"]
    n = 0
    for v in circuits["law"]["vectors"]:
        x = v["in"]
        got = eval_chain(c, proc, ids["law"], L.pack_inputs(x["T"], x["P"], x["G"], x["D"], x["Z"]), 5)
        assert dict(zip(L.OUTPUTS, got)) == L.reference(law, x["T"], x["P"], x["G"], x["D"], x["Z"]), x
        n += 1
    for k, ver in (("rideco1", 1), ("rideco2", 2)):
        for v in circuits[k]["vectors"][:16]:
            x = v["in"]
            got = eval_chain(c, proc, ids[k], R.pack_inputs(*(x[f] for f in R.ORDER)), 42)
            assert (sim.val(got[0:14]), sim.val(got[14:28]), sim.val(got[28:42])) == R.reference(ver, *(x[f] for f in R.ORDER)), x
            n += 1
    trips = circuits["minwage"]["trips"]
    state = [0] * nls["minwage"].n_latch
    outs = []
    for G, m, close in trips:
        state, out = step_chain(c, proc, ids["minwage"], state, MW.pack_inputs(G, m, close), nls["minwage"].n_latch, 2)
        outs.append(tuple(out))
        n += 1
    assert outs == MW.reference_run(trips), outs
    print(f"  ✓ {n} on-chain evaluations equal the Python reference")
    return {"vectors_checked": n}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--network", choices=["fork", "mainnet"], required=True)
    ap.add_argument("--plan", action="store_true")
    ap.add_argument("--rpc")
    a = ap.parse_args()
    nls = compiled()
    c = Cast(a.rpc or (MAINNET_RPC if a.network == "mainnet" else None))
    if a.plan:
        return plan(c, nls)
    if a.network == "fork":
        assert c.is_fork(), "refusing: RPC is not an anvil fork"
    else:
        if os.environ.get("LAWCHIP_ALLOW_MAINNET") != "1":
            sys.exit("refusing: set LAWCHIP_ALLOW_MAINNET=1 (Noé only)")
        p = plan(c, nls)
        if input(f"Deploy LawChip on X Layer mainnet (~{p['okb_total']:.4f} OKB + {p['bem_needed']:.2f} BEM)? type DEPLOY: ") != "DEPLOY":
            sys.exit("aborted")
    s = Sender(c, a.network)
    print(f"author {s.addr} on {a.network}")
    # 1. own processor (transistors at price 0)
    s.send("approve BEM -> factory", BEM, "approve(address,uint256)", FACTORY, str(10**8))
    rc = s.send("createCPU LawChip", FACTORY, "createCPU(string,string,string,uint256,uint256)", "LawChip", "LAW",
                "Laws etched into chips: rules that anyone can check", "10000000", "0")
    created = {l["address"].lower() for l in rc["logs"]} - {FACTORY.lower(), BEM.lower()}
    proc = next(x for x in created if c.call(FACTORY, "isCPU(address)(bool)", x) == "true")
    count = c.uint(FACTORY, "cpuCount()(uint256)")
    number = next(i for i in range(count - 1, max(count - 20, -1), -1) if c.call(FACTORY, "cpuAt(uint256)(address)", str(i)).lower() == proc)
    print(f"  processor #{number} at {proc}")
    trans = c.call(proc, "transistors()(address)")
    s.send("approve BEM -> transistors", BEM, "approve(address,uint256)", trans, str(10**8))
    nand = sum(nls[k].n_nand for k in ORDER)
    latch = sum(nls[k].n_latch for k in ORDER)
    s.send(f"mint {nand} NAND", trans, "mint(uint256,uint256)", "0", str(nand))
    s.send(f"mint {latch} LATCH", trans, "mint(uint256,uint256)", "1", str(latch))
    # 2. tape out
    fee = c.uint(proc, "TAPEOUT_FEE()(uint256)")
    ids = {}
    for k in ORDER:
        nl = nls[k]
        rc = s.send(f"tapeout {k} ({nl.gates} gates)", proc, "tapeout(bytes,uint32,uint32)", nl.hex(), str(nl.n_in), str(nl.n_out), value=fee)
        ids[k] = tapedout_id(rc, proc)
        check_circuit(c, proc, ids[k], k, nl)
    checks = verify_on_chain(c, proc, ids, nls)
    # 3. RuleBook
    art = json.load(open(os.path.join(ROOT, "contracts", "out", "RuleBook.sol", "RuleBook.json")))
    args = subprocess.run(["cast", "abi-encode", "constructor(address,address)", FACTORY, s.addr], capture_output=True, text=True, check=True).stdout.strip()
    book = s.create("deploy RuleBook", art["bytecode"]["object"] + args[2:])
    h = lambda k: subprocess.run(["cast", "keccak", nls[k].hex()], capture_output=True, text=True, check=True).stdout.strip()
    law = nls["_law"]
    s.send("publishRule ID/2W-CUT v1", book, "publishRule(bytes32,bytes32,uint16,address,uint256,bytes32,uint64,string,string)",
           b32("ID"), b32("2W-CUT"), "1", proc, str(ids["law"]), h("law"), str(EFFECTIVE), law.source, "lawchip:layout/ID-2W-CUT/v1")
    formulas = {}
    for k, label in (("rideco1", "RideCo v1 (fictional)"), ("rideco2", "RideCo v2 (fictional)")):
        s.send(f"declareFormula {label}", book, "declareFormula(bytes32,address,uint256,bytes32,bytes32,bytes32,uint16)",
               b32(label[:31]), proc, str(ids[k]), h(k), b32("ID"), b32("2W-CUT"), "1")
        formulas[k] = {"declarer": s.addr, "label": label}
    assert c.uint(book, "versions(bytes32,bytes32)(uint256)", b32("ID"), b32("2W-CUT")) == 1
    out = {"network": a.network, "chainId": CHAIN_ID, "rpc": MAINNET_RPC + "/" if a.network == "mainnet" else c.rpc,
           "processor": proc, "processorNumber": number, "transistors": trans, "ids": ids, "rulebook": book,
           "formulas": formulas, "author": s.addr, "checks": checks, "ledger": s.ledger,
           "total_okb_at_mainnet_gas_price": sum(x["okb_at_mainnet_gas_price"] for x in s.ledger)}
    os.makedirs(os.path.join(ROOT, "deployments"), exist_ok=True)
    json.dump(out, open(os.path.join(ROOT, "deployments", f"{a.network}.json"), "w"), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k not in ("ledger",)}, indent=1))


if __name__ == "__main__":
    main()
