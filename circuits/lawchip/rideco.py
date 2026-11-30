"""RideCo: a FICTIONAL ride-hailing platform pay formula, as a circuit (demo only, no real company).

Inputs (19 bits, LSB first): D[9] (0.1 km) | Z[2] (zone) | S[3] (surge x(8+S)/8) | H[2] (0 morning, 1 day,
2 evening, 3 night) | M[1] (cash / app) | Q[2] (promo code, paid by the platform).
Outputs: T[14] | P[14] | G[14]  (fare, passenger total, driver payout, all in Rp 100).

  base  = ceil(D * k(Z) / 32)            k: Rp/km * 32 / 1000 -> Zone I 64 (2 000), II 85 (2 656), III 74 (2 312)
  surge = (base * (8 + S)) >> 3
  T     = max(min(surge, (D * kmax(Z)) >> 5), min_low(Z))     kmax: I 73, II 86, III 83 (under the legal ceiling)
  P     = T + fee(Z)                     passenger app fee (Rp 2 000 / 2 500 / 2 000)
  G v2  = T - (5 T >> 6)                 cut 7.8 % (always <= 8 %)
  G v1  = same, minus (7 T >> 8) when D > 20 km and H == evening   <- the hidden cut LawChip finds
"""
from __future__ import annotations

from . import arith as A
from .netlist import Builder, Netlist

BITS = {"D": 9, "Z": 2, "S": 3, "H": 2, "M": 1, "Q": 2}
ORDER = ["D", "Z", "S", "H", "M", "Q"]
N_IN = sum(BITS.values())  # 19
K = {0: 0, 1: 64, 2: 85, 3: 74}
KMAX = {0: 0, 1: 73, 2: 86, 3: 83}
MIN_LOW = {0: 0, 1: 93, 2: 130, 3: 105}
FEE = {0: 0, 1: 20, 2: 25, 3: 20}
N = 14


def reference(version: int, D, Z, S, H, M, Q) -> tuple[int, int, int]:
    base = (D * K[Z] + 31) // 32
    surge = (base * (8 + S)) >> 3
    T = max(min(surge, (D * KMAX[Z]) >> 5), MIN_LOW[Z])
    P = T + FEE[Z]
    G = T - ((5 * T) >> 6)
    if version == 1 and D > 200 and H == 2:
        G -= (7 * T) >> 8
    return T, P, G


def build(version: int) -> Netlist:
    assert version in (1, 2)
    b = Builder(N_IN)
    pos, w = 0, {}
    for k in ORDER:
        w[k] = b.word_in(pos, BITS[k])
        pos += BITS[k]
    D, Z, S, H = w["D"], w["Z"], w["S"], w["H"]
    W = 18
    words = lambda tbl: [A.fit([(tbl[z] >> i) & 1 for i in range(8)], 8) for z in range(4)]
    # base = ceil(D*k/32): per-zone products, selected by Z
    prods = [A.add_n(b, A.mul_const(b, D, K[z], W), A.fit([1, 1, 1, 1, 1], W), W) for z in range(4)]
    base = A.mux_word(b, Z, [p[5:] + [0] * 5 for p in prods])[:13]
    # surge = (base * (8 + S)) >> 3 = base + (base * S) >> 3
    bs = A.fit(base, W)
    prodS = [0] * W
    for i, s in enumerate(S):
        prodS = A.add_n(b, prodS, [b.AND(s, x) for x in A.shl(bs, i, W)], W)
    surge = A.add_n(b, bs, prodS[3:] + [0] * 3, W)
    # cap = (D*kmax(Z)) >> 5
    caps = [A.mul_const(b, D, KMAX[z], W)[5:] + [0] * 5 for z in range(4)]
    cap = A.mux_word(b, Z, caps)
    lt = A.ge_words(b, cap, surge)  # surge <= cap
    t1 = [b.MUX(lt, s, c) for s, c in zip(surge, cap)]
    mlow = A.mux_word(b, Z, [A.fit([(MIN_LOW[z] >> i) & 1 for i in range(8)], W) for z in range(4)])
    ge = A.ge_words(b, t1, mlow)
    T = [b.MUX(ge, x, m) for x, m in zip(t1, mlow)][:N]
    fee = A.mux_word(b, Z, [A.fit([(FEE[z] >> i) & 1 for i in range(8)], N) for z in range(4)])
    P = A.add_n(b, T, fee, N)
    cut = A.mul_const(b, T, 5, N + 3)[6:] + [0] * 6
    G, _ = A.sub(b, A.fit(T, N), A.fit(cut, N))
    if version == 1:
        long_trip = b.NOT(A.ge_words(b, A.fit([0, 0, 0, 1, 0, 0, 1, 1], 9), D))  # D > 200  <=>  NOT(200 >= D)
        evening = b.AND(H[1], b.NOT(H[0]))  # H == 2
        on = b.AND(long_trip, evening)
        extra = A.mul_const(b, T, 7, N + 3)[8:] + [0] * 8
        extra = [b.AND(on, x) for x in A.fit(extra, N)]
        G, _ = A.sub(b, G, extra)
    return b.finish(T + P + G)


def pack_inputs(D, Z, S, H, M, Q) -> list[int]:
    vals = {"D": D, "Z": Z, "S": S, "H": H, "M": M, "Q": Q}
    out = []
    for k in ORDER:
        out += [(vals[k] >> i) & 1 for i in range(BITS[k])]
    return out


def unpack_inputs(x: int) -> tuple:
    vals, pos = [], 0
    for k in ORDER:
        vals.append((x >> pos) & ((1 << BITS[k]) - 1))
        pos += BITS[k]
    return tuple(vals)
