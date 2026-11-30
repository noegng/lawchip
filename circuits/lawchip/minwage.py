"""MINWAGE: a stateful rule (LATCH memory). Over a period, a worker's earnings must reach the minimum wage
for the minutes worked. Demo parameter: Rp 520 per active minute (an EXAMPLE, not a sourced wage).

Per beat (one trip): inputs G[14] (payout, Rp 100) | m[8] (active minutes) | close[1] (last trip of the period)
State (latches): SG[20] (sum of payouts), SM[14] (sum of minutes)
On close: ok = (SG + G) * 100 >= (SM + m) * wage_per_min, then the state resets to 0.
Outputs: ok, closed
"""
from __future__ import annotations

import math

from . import arith as A
from .netlist import Builder, Netlist

WAGE_PER_MIN = 520  # Rp, example only
NG, NMIN, SGB, SMB = 14, 8, 20, 14
N_IN = NG + NMIN + 1


def coeffs(wage: int = WAGE_PER_MIN) -> tuple[int, int]:
    g = math.gcd(100, wage)
    return 100 // g, wage // g  # a*SG >= b*SM


def reference_run(trips: list[tuple[int, int, int]], wage: int = WAGE_PER_MIN):
    a, bb = coeffs(wage)
    sg = sm = 0
    outs = []
    for G, m, close in trips:
        tg, tm = sg + G, sm + m
        if close:
            outs.append((int(a * tg >= bb * tm), 1))
            sg = sm = 0
        else:
            outs.append((0, 0))
            sg, sm = tg % (1 << SGB), tm % (1 << SMB)
    return outs


def build(wage: int = WAGE_PER_MIN) -> Netlist:
    a, bb = coeffs(wage)
    b = Builder(N_IN)
    G = b.word_in(0, NG)
    m = b.word_in(NG, NMIN)
    close = b.inp(NG + NMIN)
    sg = [b.latch(f"sg{i}") for i in range(SGB)]
    sm = [b.latch(f"sm{i}") for i in range(SMB)]
    tg = A.add_n(b, sg, G, SGB)
    tm = A.add_n(b, sm, m, SMB)
    n = SGB + max(a, bb).bit_length()
    ok = A.ge_words(b, A.mul_const(b, tg, a, n), A.mul_const(b, tm, bb, n))
    keep = b.NOT(close)
    for q, d in zip(sg, tg):
        b.set_latch(q, b.AND(keep, d))
    for q, d in zip(sm, tm):
        b.set_latch(q, b.AND(keep, d))
    return b.finish([b.AND(ok, close), b.AND(close, b.OR(close, ok))])


def pack_inputs(G: int, m: int, close: int) -> list[int]:
    return [(G >> i) & 1 for i in range(NG)] + [(m >> i) & 1 for i in range(NMIN)] + [close & 1]
