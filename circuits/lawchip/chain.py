"""Thin wrapper over Foundry's `cast` (no extra Python dependency). Fork / read-only use only."""
from __future__ import annotations

import json
import os
import subprocess

PROCESSOR = "0x57F319CF056F72F48cF1dbb670F2A3DB007Aa355"  # OrderGuard, processor #272 on X Layer
TAPEDOUT_SIG = "TapedOut(uint256,address,uint32,uint32)"
MAINNET_RPC = "https://rpc.xlayer.tech"


def _redact(args) -> str:
    """Short, key-free rendering of a cast command line for error messages."""
    out, hide = [], False
    for a in args[:6]:
        out.append("<redacted>" if hide else (a[:66] + ("..." if len(a) > 66 else "")))
        hide = a in ("--private-key", "--password-file", "--keystore")
    return " ".join(out)


class Cast:
    def __init__(self, rpc: str | None = None):
        self.rpc = rpc or os.environ.get("RPC", "http://127.0.0.1:8547")

    def __call__(self, *args: str) -> str:
        cmd = ["cast", args[0], "--rpc-url", self.rpc, *args[1:]]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode:
            raise RuntimeError(f"cast {_redact(args)}: {(r.stderr or r.stdout).strip()[-800:]}")
        return r.stdout.strip()

    def call(self, to: str, sig: str, *args: str) -> str:
        return self("call", to, sig, *args)

    def uint(self, to: str, sig: str, *args: str) -> int:
        return int(self.call(to, sig, *args).split()[0])

    def send_unlocked(self, frm: str, to: str, sig: str, *args: str, value: int = 0) -> dict:
        out = self("send", to, sig, *args, "--from", frm, "--unlocked", "--value", str(value), "--json")
        rc = json.loads(out)
        assert rc["status"] in ("0x1", 1), rc
        return rc

    def is_fork(self) -> bool:
        try:
            self("rpc", "anvil_nodeInfo")
            return True
        except RuntimeError:
            return False


def keccak(text: str) -> str:
    return subprocess.run(["cast", "keccak", text], capture_output=True, text=True, check=True).stdout.strip()


def tapedout_id(receipt: dict, processor: str = PROCESSOR) -> int:
    """Circuit id from the TapedOut event (never from nextId(): another tx may land first)."""
    topic = keccak(TAPEDOUT_SIG)
    ev = [l for l in receipt["logs"] if l["address"].lower() == processor.lower() and l["topics"][0] == topic]
    assert len(ev) == 1, "no TapedOut event"
    return int(ev[0]["topics"][1], 16)
