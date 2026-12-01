"""Build one self-contained HTML file for DeWEB (no external resource).
  python3 web/build.py                     -> web/dist/offline/index.html (no chain)
  python3 web/build.py --deployment fork   -> reads deployments/fork.json
  python3 web/build.py --deployment mainnet
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEEP = {"key", "nIn", "nOut", "nLatch", "gates", "netlist", "sha256", "layout", "label", "coefficients", "zones",
        "effective", "jurisdiction", "version", "lawText", "title", "source", "trips", "expected", "wagePerMin", "note"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--deployment", default=None)
    ap.add_argument("--rpc", default=None, help="override the RPC URL written into the page")
    a = ap.parse_args()
    src = os.path.join(ROOT, "web", "src")
    html = open(os.path.join(src, "app.html")).read()
    engine = re.sub(r"^export ", "", open(os.path.join(src, "engine.js")).read(), flags=re.M)
    core = open(os.path.join(src, "core.js")).read()
    app = open(os.path.join(src, "ui.js")).read()
    circuits = json.load(open(os.path.join(ROOT, "build", "circuits.json")))
    data = {k: {f: v for f, v in c.items() if f in KEEP} for k, c in circuits.items()}
    config = None
    name = "offline"
    if a.deployment:
        config = json.load(open(os.path.join(ROOT, "deployments", f"{a.deployment}.json")))
        if a.rpc:
            config["rpc"] = a.rpc
        name = a.deployment
    bg = "data:image/png;base64," + base64.b64encode(open(os.path.join(src, "bg.png"), "rb").read()).decode()
    out = (html.replace("__BG__", bg).replace("/*__ENGINE__*/", engine)
               .replace("/*__DATA__*/null", json.dumps(data, separators=(",", ":")))
               .replace("/*__CONFIG__*/null", json.dumps(config, separators=(",", ":")) if config else "null")
               .replace("/*__CORE__*/", core)
               .replace("/*__APP__*/", app))
    assert not re.search(r"(src|href)=\"https?://", out), "external resource found"
    for banned in ("Gojek", "GoTo", "Grab ", "Maxim", "inDrive", "Uber"):
        assert banned not in out, f"real platform name in the page: {banned}"
    d = os.path.join(ROOT, "web", "dist", name)
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, "index.html")
    open(p, "w").write(out)
    print(f"{p}: {len(out.encode())} bytes, sha256 {hashlib.sha256(out.encode()).hexdigest()}")


if __name__ == "__main__":
    main()
