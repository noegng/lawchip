"""Publish the replay page on DeWEB (TapeKit) under the EMA circuit's own container.

    python3 deweb/publish.py --network fork    --file web/dist/fork/index.html
    LAWCHIP_ALLOW_MAINNET=1 python3 deweb/publish.py --network mainnet --file web/dist/mainnet/index.html   # Noé only
The site lives in the container of the LAW circuit (deployments/<network>.json: processor, ids.law).

Steps: open the container (ERC-6551 account of the circuit NFT) via the opener if needed
(FEE() = 0.08 OKB, read on chain), then SiteRegistry.putFile + appendChunk (24,000-byte chunks),
then read the file back and compare its SHA-256. Result: https://<lawId>-2-<processor number>.tapekit.org/
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "circuits"))
sys.path.insert(0, os.path.join(ROOT, "deploy"))
from lawchip.chain import MAINNET_RPC, Cast  # noqa: E402

OPENER = "0x536adD8F30f03b69f6fbF29d425A816A0dC50106"
SITE_REGISTRY = "0xd6EFb7adCc9c83dC4924Ad56f6a8E4e969b9ADB6"
DOMAIN_BINDING = "0x68809Fd2fb343aA57D0aeB7f33Defe477c9666f9"
CHUNK = 24_000


def publish(network: str, path: str, rpc: str | None = None) -> dict:
    import deploy
    c = Cast(rpc or (MAINNET_RPC if network == "mainnet" else None))
    if network == "fork":
        assert c.is_fork(), "refusing: not an anvil fork"
    elif os.environ.get("LAWCHIP_ALLOW_MAINNET") != "1":
        sys.exit("refusing: set LAWCHIP_ALLOW_MAINNET=1 (Noé only)")
    dep = json.load(open(os.path.join(ROOT, "deployments", f"{network}.json")))
    PROCESSOR, ema_id, number = dep["processor"], dep["ids"]["law"], dep["processorNumber"]
    s = deploy.Sender(c, network)
    data = open(path, "rb").read()
    digest = hashlib.sha256(data).hexdigest()
    container = c.call(OPENER, "accountOf(address,uint256)(address)", PROCESSOR, str(ema_id))
    if c.call(SITE_REGISTRY, "isOpenedContainer(address)(bool)", container) != "true":
        fee = c.uint(OPENER, "FEE()(uint256)")
        if network == "mainnet" and input(f"Open container {container} for {fee / 1e18} OKB? type OPEN: ") != "OPEN":
            sys.exit("aborted")
        s.send("open container", OPENER, "open(address,uint256)", PROCESSOR, str(ema_id), value=fee)
    chunks = [data[i:i + CHUNK] for i in range(0, len(data), CHUNK)]
    s.send(f"putFile index.html (chunk 0, {len(chunks[0])} B)", SITE_REGISTRY,
           "putFile(address,string,string,bytes32,bytes)", container, "index.html", "text/html; charset=utf-8",
           "0x" + digest, "0x" + chunks[0].hex())
    for k, ch in enumerate(chunks[1:], 1):
        s.send(f"appendChunk {k} ({len(ch)} B)", SITE_REGISTRY, "appendChunk(address,string,uint256,bytes)",
               container, "index.html", str(k), "0x" + ch.hex())
    name = f"{ema_id}.2.{number}.tape"
    fee = c.uint(DOMAIN_BINDING, "monthlyFee()(uint256)")
    if c.call(DOMAIN_BINDING, "isContainerLive(address)(bool)", container) != "true":
        months = 1 if fee else 120  # free on X Layer (monthlyFee = 0, read on chain): take the 10-year maximum
        s.send(f"bind {name} ({months} months)", DOMAIN_BINDING, "bind(string,address,uint256)", name, container,
               str(months), value=fee * months)
    back = bytes.fromhex(c.call(SITE_REGISTRY, "read(address,string)(bytes)", container, "index.html")[2:])
    info = c.call(SITE_REGISTRY, "fileInfo(address,string)(uint32,string,bytes32,uint40,uint256)", container, "index.html").split("\n")
    assert back == data, "read-back differs"
    assert info[2].strip().lower() == "0x" + digest, info
    live = c.call(DOMAIN_BINDING, "isContainerLive(address)(bool)", container) == "true"
    res = {"network": network, "nameLive": live, "circuitId": ema_id, "processor": PROCESSOR, "container": container, "bytes": len(data), "sha256": digest,
           "chunks": len(chunks), "name": name, "url": f"https://{ema_id}-2-{number}.tapekit.org/",
           "ledger": s.ledger, "total_okb_at_mainnet_gas_price": sum(x["okb_at_mainnet_gas_price"] for x in s.ledger)}
    print(json.dumps({k: v for k, v in res.items() if k != "ledger"}, indent=1))
    return res


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--network", choices=["fork", "mainnet"], required=True)
    ap.add_argument("--file", required=True)
    ap.add_argument("--rpc")
    a = ap.parse_args()
    out = publish(a.network, a.file, a.rpc)
    with open(os.path.join(ROOT, "deployments", f"deweb-{a.network}.json"), "w") as f:
        json.dump(out, f, indent=1)
