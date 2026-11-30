"""Deploy Hardwired: mint transistors, tape out both circuits, deploy the StrategyVault.

    python3 deploy/deploy.py --network fork            # anvil fork (default RPC 127.0.0.1:8547), fake funds
    python3 deploy/deploy.py --network mainnet --plan  # print the plan and expected costs, sends nothing

Mainnet sending is for Noé only, from his own wallet: it needs HARDWIRED_ALLOW_MAINNET=1, a key
(DEPLOYER_KEYSTORE + DEPLOYER_PASSWORD_FILE, or DEPLOYER_PRIVATE_KEY), and typing DEPLOY at the prompt.
Writes deployments/<network>.json.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "compiler"))
from hardwired.chain import MAINNET_RPC, PROCESSOR, Cast, tapedout_id  # noqa: E402

POOL = "0xe3BE6A0137f1b0602Fc1a4841686f43B340a5082"
USDT0 = "0x779Ded0c9e1022225f8E0630b35a9b54bE713736"
# Fork-only test key = keccak("hardwired fork-only test key, never fund on mainnet"). Public on purpose:
# it only ever holds fake balance set by anvil_setBalance. (Anvil's key #0 has code on X Layer mainnet.)
FORK_KEY = ("0x0fFBC3951DCC3Ebd3354e70E4cE3F4D99a0b163d",
            "0x33b599a2c62fc04bbbcc58d0aeda48b3f2e427e3d1d09495cf21772ff7b9b196")
VAULT_DEFAULTS = {"priceBits": 14, "qtyBits": 12, "twapWindow": 1800, "minInterval": 840,
                  "unitSize": 10_000_000, "paperCapital": 10_000_000_000, "authorFeeBps": 10}
PARAMS_TYPE = "(address,uint256,uint256,address,address,uint8,uint8,int24,uint32,uint32,uint256,uint256,uint16)"


def count_gates(nl_hex: str) -> tuple[int, int]:
    b = bytes.fromhex(nl_hex[2:])
    i = nand = latch = 0
    while i < len(b):
        if b[i] == 0:
            nand, i = nand + 1, i + 7
        else:
            latch, i = latch + 1, i + 4
    return nand, latch


def twap_tick(c: Cast, window: int = 1800, pool: str = POOL) -> int:
    out = c.call(pool, "observe(uint32[])(int56[],uint160[])", f"[{window},0]").split("\n")[0]
    a, b = [int(x.strip().split()[0]) for x in out.strip("[]").split(",")]
    d = b - a
    return d // window  # floor, as the vault does


class Sender:
    """Signs with cast. On a fork: anvil key 0 (fake funds). On mainnet: Noé's key from the env."""

    def __init__(self, c: Cast, network: str):
        self.c = c
        if network == "fork":
            self.addr, self.auth = FORK_KEY[0], ["--private-key", FORK_KEY[1]]
            c("rpc", "anvil_setBalance", self.addr, hex(10**20))
        else:
            if os.environ.get("DEPLOYER_KEYSTORE"):
                self.auth = ["--keystore", os.environ["DEPLOYER_KEYSTORE"], "--password-file", os.environ["DEPLOYER_PASSWORD_FILE"]]
            else:
                self.auth = ["--private-key", os.environ["DEPLOYER_PRIVATE_KEY"]]
            self.addr = os.environ["DEPLOYER_ADDRESS"]
        self.ledger: list[dict] = []
        self.gas_price = int(Cast(MAINNET_RPC)("gas-price"))

    def send(self, label: str, *args: str, value: int = 0) -> dict:
        out = self.c("send", *self.auth, "--value", str(value), "--json", *args)
        rc = json.loads(out)
        assert rc["status"] in ("0x1", 1), rc
        gas = int(rc["gasUsed"], 16)
        self.ledger.append({"tx": label, "hash": rc["transactionHash"], "value_wei": value, "gas": gas,
                            "cost_okb_at_mainnet_gas_price": (value + gas * self.gas_price) / 1e18})
        print(f"  {label:32s} gas={gas:>9,}  value={value / 1e18:.5f} OKB")
        return rc


def plan(c: Cast) -> list[dict]:
    ema = open(os.path.join(ROOT, "circuits", "okb-ema-cross.ema.hex")).read().strip()
    guard = open(os.path.join(ROOT, "circuits", "okb-ema-cross.guard.hex")).read().strip()
    (en, el), (gn, gl) = count_gates(ema), count_gates(guard)
    t = c.call(PROCESSOR, "transistors()(address)")
    price, pfee = c.uint(t, "mintPrice()(uint256)"), c.uint(t, "protocolFee()(uint256)")
    tfee = c.uint(PROCESSOR, "TAPEOUT_FEE()(uint256)")
    gp = int(Cast(MAINNET_RPC)("gas-price"))
    gas = {"mint": 87_000, "tapeout_ema": 1_862_000, "tapeout_guard": 837_000, "vault": 2_100_000}  # measured on fork
    return [
        {"step": 1, "tx": f"mint {en + gn} NAND transistors", "value_wei": price * (en + gn) + pfee, "gas": gas["mint"]},
        {"step": 2, "tx": f"mint {el + gl} LATCH transistors", "value_wei": price * (el + gl) + pfee, "gas": gas["mint"]},
        {"step": 3, "tx": "tapeout EMA circuit (id from TapedOut)", "value_wei": tfee, "gas": gas["tapeout_ema"]},
        {"step": 4, "tx": "tapeout RTS 6 guard circuit", "value_wei": tfee, "gas": gas["tapeout_guard"]},
        {"step": 5, "tx": "deploy StrategyVault (anchor = live TWAP)", "value_wei": 0, "gas": gas["vault"]},
    ], gp


def strategy_hex(strategy: str | None) -> tuple[str, str, str]:
    """(name, ema netlist hex, guard netlist hex): the committed mainnet circuits, or a strategy compiled now (fork only)."""
    if not strategy:
        return ("okb-ema-cross", open(os.path.join(ROOT, "circuits", "okb-ema-cross.ema.hex")).read().strip(),
                open(os.path.join(ROOT, "circuits", "okb-ema-cross.guard.hex")).read().strip())
    sys.path.insert(0, os.path.join(ROOT, "compiler"))
    from hardwired.dsl import compile_spec, parse
    spec = parse(open(strategy).read())
    cs = compile_spec(spec)
    return spec["name"], cs["ema"].netlist.hex(), cs["guard"].netlist.hex()


def deploy(network: str, rpc: str | None, strategy: str | None = None) -> dict:
    if strategy and network != "fork":
        sys.exit("refusing: --strategy is for the fork only (a new mainnet strategy is Noé's decision)")
    c = Cast(rpc or (MAINNET_RPC if network == "mainnet" else None))
    if network == "fork":
        assert c.is_fork(), "refusing: --network fork but RPC is not an anvil fork"
    else:
        assert not c.is_fork(), "mainnet RPC expected"
        if os.environ.get("HARDWIRED_ALLOW_MAINNET") != "1":
            sys.exit("refusing: set HARDWIRED_ALLOW_MAINNET=1 (Noé only)")
        steps, gp = plan(c)
        for s in steps:
            print(f"  {s['step']}. {s['tx']}: {(s['value_wei'] + s['gas'] * gp) / 1e18:.5f} OKB")
        if input("Type DEPLOY to send these transactions from " + os.environ["DEPLOYER_ADDRESS"] + ": ") != "DEPLOY":
            sys.exit("aborted")
    s = Sender(c, network)
    name, ema, guard = strategy_hex(strategy)
    (en, el), (gn, gl) = count_gates(ema), count_gates(guard)
    t = c.call(PROCESSOR, "transistors()(address)")
    price, pfee = c.uint(t, "mintPrice()(uint256)"), c.uint(t, "protocolFee()(uint256)")
    tfee = c.uint(PROCESSOR, "TAPEOUT_FEE()(uint256)")
    s.send("mint NAND", t, "mint(uint256,uint256)", "0", str(en + gn), value=price * (en + gn) + pfee)
    s.send("mint LATCH", t, "mint(uint256,uint256)", "1", str(el + gl), value=price * (el + gl) + pfee)
    ema_id = tapedout_id(s.send("tapeout EMA", PROCESSOR, "tapeout(bytes,uint32,uint32)", ema, "14", "1", value=tfee))
    guard_id = tapedout_id(s.send("tapeout guard", PROCESSOR, "tapeout(bytes,uint32,uint32)", guard, str(2 * 14 + 2 * 12 + 1), "1", value=tfee))
    anchor = twap_tick(c)
    v = VAULT_DEFAULTS
    args = (f"({PROCESSOR},{ema_id},{guard_id},{POOL},{USDT0},{v['priceBits']},{v['qtyBits']},{anchor},"
            f"{v['twapWindow']},{v['minInterval']},{v['unitSize']},{v['paperCapital']},{v['authorFeeBps']})")
    enc = subprocess.run(["cast", "abi-encode", f"f({PARAMS_TYPE})", args], capture_output=True, text=True, check=True).stdout.strip()
    subprocess.run(["forge", "build", "--root", os.path.join(ROOT, "contracts")], capture_output=True, check=True)
    art = json.load(open(os.path.join(ROOT, "contracts", "out", "StrategyVault.sol", "StrategyVault.json")))
    rc = s.send("deploy StrategyVault", "--create", art["bytecode"]["object"] + enc[2:])
    vault = rc["contractAddress"]
    res = {"network": network, "strategy": name, "date_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
           "block": int(rc["blockNumber"], 16), "deployer": s.addr, "processor": PROCESSOR, "processorNumber": 272,
           "emaId": ema_id, "guardId": guard_id, "vault": vault, "pool": POOL, "asset": USDT0,
           "anchorTick": anchor, "params": v, "ledger": s.ledger,
           "total_okb_at_mainnet_gas_price": sum(x["cost_okb_at_mainnet_gas_price"] for x in s.ledger),
           "dewebName": f"{ema_id}.2.272.tape", "dewebUrl": f"https://{ema_id}-2-272.tapekit.org/"}
    os.makedirs(os.path.join(ROOT, "deployments"), exist_ok=True)
    with open(os.path.join(ROOT, "deployments", f"{network}.json" if not strategy else f"{network}-{name}.json"), "w") as f:
        json.dump(res, f, indent=1)
    print(f"vault {vault}  emaId {ema_id}  guardId {guard_id}  total {res['total_okb_at_mainnet_gas_price']:.5f} OKB")
    return res


def deploy_vault(network: str, rpc: str | None, ema_id: int, guard_id: int, pool: str, asset: str, unit_size: int,
                 paper_capital: int, label: str) -> dict:
    """A new StrategyVault on circuits that are ALREADY taped out (no transistor, no tape-out): one circuit, many vaults.
    Mainnet: same guards as deploy() (HARDWIRED_ALLOW_MAINNET=1, Noé's key, type DEPLOY)."""
    c = Cast(rpc or (MAINNET_RPC if network == "mainnet" else None))
    if network == "fork":
        assert c.is_fork(), "refusing: --network fork but RPC is not an anvil fork"
    else:
        assert not c.is_fork(), "mainnet RPC expected"
        if os.environ.get("HARDWIRED_ALLOW_MAINNET") != "1":
            sys.exit("refusing: set HARDWIRED_ALLOW_MAINNET=1 (Noé only)")
        print(f"  deploy StrategyVault '{label}' on circuits #{ema_id}/#{guard_id}, pool {pool}: ~2.1M gas, no value")
        if input("Type DEPLOY to send this transaction from " + os.environ["DEPLOYER_ADDRESS"] + ": ") != "DEPLOY":
            sys.exit("aborted")
    s = Sender(c, network)
    anchor = twap_tick(c, pool=pool)
    v = dict(VAULT_DEFAULTS, unitSize=unit_size, paperCapital=paper_capital)
    args = (f"({PROCESSOR},{ema_id},{guard_id},{pool},{asset},{v['priceBits']},{v['qtyBits']},{anchor},"
            f"{v['twapWindow']},{v['minInterval']},{v['unitSize']},{v['paperCapital']},{v['authorFeeBps']})")
    enc = subprocess.run(["cast", "abi-encode", f"f({PARAMS_TYPE})", args], capture_output=True, text=True, check=True).stdout.strip()
    subprocess.run(["forge", "build", "--root", os.path.join(ROOT, "contracts")], capture_output=True, check=True)
    art = json.load(open(os.path.join(ROOT, "contracts", "out", "StrategyVault.sol", "StrategyVault.json")))
    rc = s.send(f"deploy StrategyVault ({label})", "--create", art["bytecode"]["object"] + enc[2:])
    slug = "".join(ch for ch in label.lower().replace(" ", "-") if ch.isalnum() or ch == "-")
    res = {"network": network, "label": label, "date_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
           "block": int(rc["blockNumber"], 16), "deployer": s.addr, "processor": PROCESSOR, "emaId": ema_id,
           "guardId": guard_id, "vault": rc["contractAddress"], "pool": pool, "asset": asset, "anchorTick": anchor,
           "params": v, "ledger": s.ledger}
    with open(os.path.join(ROOT, "deployments", f"{network}-vault-{slug}.json"), "w") as f:
        json.dump(res, f, indent=1)
    print(f"vault {res['vault']}  ({label})  anchor {anchor}")
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--network", choices=["fork", "mainnet"], required=True)
    ap.add_argument("--rpc")
    ap.add_argument("--plan", action="store_true", help="print the transactions and expected costs only")
    ap.add_argument("--strategy", help="fork only: compile and deploy this .hw strategy instead of the committed circuits")
    ap.add_argument("--vault-only", action="store_true", help="only a new vault on existing circuits (--ema-id, --guard-id, --pool, --asset)")
    ap.add_argument("--ema-id", type=int); ap.add_argument("--guard-id", type=int); ap.add_argument("--pool"); ap.add_argument("--asset")
    ap.add_argument("--unit-size", type=int); ap.add_argument("--paper-capital", type=int); ap.add_argument("--label")
    a = ap.parse_args()
    if a.vault_only and a.plan:
        c = Cast(a.rpc or MAINNET_RPC)
        gp = int(c("gas-price"))
        print(f"1. deploy StrategyVault '{a.label}' on circuits #{a.ema_id}/#{a.guard_id}, pool {a.pool}, "
              f"asset {a.asset}: ~2.1M gas -> {2_100_000 * gp / 1e18:.5f} OKB (gas price {gp / 1e9:.3f} gwei, read now)")
        print(f"   anchor = live TWAP tick {twap_tick(c, pool=a.pool)} (read now; re-read at deployment)")
        return
    if a.vault_only:
        deploy_vault(a.network, a.rpc, a.ema_id, a.guard_id, a.pool, a.asset, a.unit_size, a.paper_capital, a.label)
        return
    if a.plan:
        c = Cast(a.rpc or MAINNET_RPC)
        steps, gp = plan(c)
        total = 0
        for st in steps:
            cost = (st["value_wei"] + st["gas"] * gp) / 1e18
            total += cost
            print(f"{st['step']}. {st['tx']:45s} value {st['value_wei'] / 1e18:.5f} + gas ~{st['gas']:,} -> {cost:.5f} OKB")
        print(f"total ~{total:.5f} OKB (gas price {gp / 1e9:.3f} gwei, read now)")
        return
    deploy(a.network, a.rpc, a.strategy)


if __name__ == "__main__":
    main()
