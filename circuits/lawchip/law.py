"""LawChip rule files (.law) -> reference function and NAND netlist.

Inputs (LSB first, TAP-02 packing): T[14] | P[14] | G[14] | D[9] | Z[2]  (53 bits)
  T = trip fare, P = total paid by the passenger, G = driver net payout (all in Rp 100),
  D = distance in 0.1 km, Z = zone (0 invalid, 1..3).
Outputs: ok, r1_cut, r2_floor, r3_ceiling, r4_zone  (5 bits; R5 = passenger fee is a later version)

Rules (integers only):
  R1  G*100 >= T*(100 - cut)                      (8 % -> 25 G >= 23 T after gcd)
  R2  T*1000 >= D*rmin(Z)  and  T*100 >= min_low(Z)
  R3  T*1000 <= D*rmax(Z)  or   T*100 <= min_high(Z)      (= T <= max(per-km ceiling, minimum fare))
  R4  Z != 0
  R5  passenger fee rule: not in v1 (contested interpretation, see SPEC)
The per-km terms are divided by g = gcd(1000, all rates) so the constants stay small.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field

from . import arith as A
from .netlist import Builder, Netlist

BITS = {"T": 14, "P": 14, "G": 14, "D": 9, "Z": 2}
ORDER = ["T", "P", "G", "D", "Z"]
OUTPUTS = ["ok", "r1_cut", "r2_floor", "r3_ceiling", "r4_zone"]  # R5 (passenger fee) arrives in a later version
N_IN = sum(BITS.values())


@dataclass
class Law:
    key: str
    version: int
    jurisdiction: str
    effective: str
    title: str
    source: str
    cut_max_pct: int
    zones: dict = field(default_factory=dict)  # z -> (rmin, rmax, min_low, min_high) in Rp
    passenger_fee: str = "off"


def parse(text: str) -> Law:
    kv, zones = {}, {}
    for raw in text.splitlines():
        line = raw.split("#", 1)[0].strip()
        if not line:
            continue
        head, _, rest = line.partition(" ")
        rest = rest.strip()
        if head == "zone":
            z, rmin, rmax, lo, hi = (int(x) for x in rest.split())
            assert z in (1, 2, 3) and z not in zones, f"bad zone {z}"
            assert 0 < rmin <= rmax and 0 < lo <= hi, raw
            zones[z] = (rmin, rmax, lo, hi)
        else:
            kv[head] = rest
    law = Law(key=kv["law"], version=int(kv["version"]), jurisdiction=kv["jurisdiction"],
              effective=kv["effective"], title=kv.get("title", ""), source=kv.get("source", ""),
              cut_max_pct=int(kv["cut_max_pct"]), zones=zones, passenger_fee=kv.get("passenger_fee", "off"))
    assert 0 < law.cut_max_pct < 100 and sorted(zones) == [1, 2, 3]
    assert law.passenger_fee == "off", "R5 not implemented in v1"
    return law


def coefficients(law: Law) -> dict:
    """Reduced integer coefficients used by both the reference and the circuit."""
    g1 = math.gcd(100, 100 - law.cut_max_pct)
    cut = {"g": 100 // g1, "t": (100 - law.cut_max_pct) // g1}  # g*G >= t*T
    rates = [v for z in law.zones.values() for v in z[:2]]
    g = math.gcd(1000, *rates)
    km = {"t": 1000 // g, "rmin": {z: v[0] // g for z, v in law.zones.items()},
          "rmax": {z: v[1] // g for z, v in law.zones.items()}}
    # T is in Rp 100: T*100 >= lo  <=>  T >= ceil(lo/100) ;  T*100 <= hi  <=>  T <= floor(hi/100)
    mins = {"low": {z: -(-v[2] // 100) for z, v in law.zones.items()}, "high": {z: v[3] // 100 for z, v in law.zones.items()}}
    return {"cut": cut, "km": km, "min": mins}


def reference(law: Law, T: int, P: int, G: int, D: int, Z: int) -> dict:
    """The rule in plain Python. The circuit must equal this on every input."""
    c = coefficients(law)
    r1 = c["cut"]["g"] * G >= c["cut"]["t"] * T
    if Z == 0:
        r2 = r3 = False
    else:
        r2 = T * c["km"]["t"] >= D * c["km"]["rmin"][Z] and T >= c["min"]["low"][Z]
        r3 = T * c["km"]["t"] <= D * c["km"]["rmax"][Z] or T <= c["min"]["high"][Z]
    r4 = Z != 0
    ok = r1 and r2 and r3 and r4
    return dict(zip(OUTPUTS, (int(x) for x in (ok, r1, r2, r3, r4))))


def build(law: Law) -> Netlist:
    c = coefficients(law)
    b = Builder(N_IN)
    pos, w = 0, {}
    for k in ORDER:
        w[k] = b.word_in(pos, BITS[k])
        pos += BITS[k]
    T, G, D, Z = w["T"], w["G"], w["D"], w["Z"]
    # R1: g*G >= t*T
    n1 = 14 + max(c["cut"]["g"], c["cut"]["t"]).bit_length()
    r1 = A.ge_words(b, A.mul_const(b, G, c["cut"]["g"], n1), A.mul_const(b, T, c["cut"]["t"], n1))
    # R2/R3 per zone, then select by Z (zone 0 -> 0)
    nk = 14 + c["km"]["t"].bit_length()
    nd = 9 + max(max(c["km"]["rmin"].values()), max(c["km"]["rmax"].values())).bit_length()
    nn = max(nk, nd)
    Tk = A.mul_const(b, T, c["km"]["t"], nn)
    r2z, r3z = [0], [0]
    for z in (1, 2, 3):
        floor_km = A.ge_words(b, Tk, A.mul_const(b, D, c["km"]["rmin"][z], nn))
        floor_min = A.geq_const(b, T, c["min"]["low"][z])
        ceil_km = A.ge_words(b, A.mul_const(b, D, c["km"]["rmax"][z], nn), Tk)
        ceil_min = A.leq_const(b, T, c["min"]["high"][z])
        r2z.append(b.AND(floor_km, floor_min))
        r3z.append(b.OR(ceil_km, ceil_min))
    r2 = A.mux_bit(b, Z, r2z)
    r3 = A.mux_bit(b, Z, r3z)
    r4 = b.OR(Z[0], Z[1])
    ok = b.AND_all([r1, r2, r3, r4])
    return b.finish([ok, r1, r2, r3, r4])


def pack_inputs(T: int, P: int, G: int, D: int, Z: int) -> list[int]:
    vals = {"T": T, "P": P, "G": G, "D": D, "Z": Z}
    out = []
    for k in ORDER:
        out += [(vals[k] >> i) & 1 for i in range(BITS[k])]
    return out
