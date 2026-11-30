"""Compile every circuit and write build/circuits.json (netlists, layouts, sizes, test vectors).
The web app and the deploy script read this file. Usage: python3 circuits/build.py"""
from __future__ import annotations

import hashlib
import json
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from lawchip import law as L, minwage as MW, rideco as R, sim  # noqa: E402

OUT = os.path.join(os.path.dirname(HERE), "build", "circuits.json")


def entry(key, nl, layout, extra=None):
    hx = nl.hex()
    return {"key": key, "nIn": nl.n_in, "nOut": nl.n_out, "nLatch": nl.n_latch, "nNand": nl.n_nand,
            "gates": nl.gates, "netlist": hx, "keccakHint": None,
            "sha256": hashlib.sha256(bytes.fromhex(hx[2:])).hexdigest(), "layout": layout, **(extra or {})}


def main():
    law_text = open(os.path.join(HERE, "laws", "id-2w-cut-v1.law")).read()
    law = L.parse(law_text)
    law_nl = L.build(law)
    rnd = random.Random(42)
    law_vec = []
    for _ in range(64):
        x = (rnd.randrange(1 << 12), 0, rnd.randrange(1 << 12), rnd.randrange(512), rnd.randrange(4))
        law_vec.append({"in": dict(zip(L.ORDER, x)), "out": L.reference(law, *x)})
    law_vec.append({"in": dict(zip(L.ORDER, (320, 320, 256, 120, 2))), "out": L.reference(law, 320, 320, 256, 120, 2)})
    circuits = {
        "law": entry("ID-2W-CUT", law_nl,
                     {"inputs": [[k, L.BITS[k]] for k in L.ORDER], "outputs": L.OUTPUTS,
                      "units": {"T": "Rp 100", "P": "Rp 100", "G": "Rp 100", "D": "0.1 km", "Z": "zone 0-3"}},
                     {"version": law.version, "jurisdiction": law.jurisdiction, "effective": law.effective,
                      "title": law.title, "source": law.source, "lawText": law_text,
                      "coefficients": L.coefficients(law), "zones": {str(z): v for z, v in law.zones.items()},
                      "vectors": law_vec}),
    }
    for v in (1, 2):
        nl = R.build(v)
        vec = []
        for _ in range(32):
            x = tuple(rnd.randrange(1 << R.BITS[k]) for k in R.ORDER)
            vec.append({"in": dict(zip(R.ORDER, x)), "out": dict(zip("TPG", R.reference(v, *x)))})
        circuits[f"rideco{v}"] = entry(f"RIDECO-V{v}", nl,
                                       {"inputs": [[k, R.BITS[k]] for k in R.ORDER], "outputs": [["T", 14], ["P", 14], ["G", 14]]},
                                       {"label": f"RideCo v{v} (fictional platform)", "vectors": vec,
                                        "tables": {"K": R.K, "KMAX": R.KMAX, "MIN_LOW": R.MIN_LOW, "FEE": R.FEE}})
    mw = MW.build()
    trips = [(rnd.randrange(50, 900), rnd.randrange(5, 90), 0) for _ in range(9)] + [(400, 45, 1)]
    circuits["minwage"] = entry("MINWAGE-DEMO", mw,
                                {"inputs": [["G", MW.NG], ["m", MW.NMIN], ["close", 1]], "outputs": ["ok", "closed"],
                                 "state": [["SG", MW.SGB], ["SM", MW.SMB]]},
                                {"wagePerMin": MW.WAGE_PER_MIN, "note": "example wage, not a sourced legal value",
                                 "trips": trips, "expected": MW.reference_run(trips)})
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(circuits, open(OUT, "w"), indent=1)
    for k, c in circuits.items():
        print(f"{k:8} {c['key']:13} nIn={c['nIn']:3} nOut={c['nOut']:3} gates={c['gates']:5} latch={c['nLatch']:3} bytes={len(c['netlist'])//2 - 1}")


if __name__ == "__main__":
    main()
