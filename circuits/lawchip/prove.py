"""Exhaustive proof: evaluate LAW(formula(x)) for every x of the formula's input space (bit-parallel).

Returns every input x where the composed law output `ok` is 0. This is the reference for the
browser engine (web/src: same composition, Uint32 lanes)."""
from __future__ import annotations

from . import law as L
from . import rideco as R
from . import sim


def lanes_for(start: int, W: int, n_in: int) -> list[int]:
    """Input words for lanes x = start .. start+W-1 (bit i of x -> input i)."""
    ins = []
    for i in range(n_in):
        v = 0
        for j in range(W):
            if ((start + j) >> i) & 1:
                v |= 1 << j
        ins.append(v)
    return ins


def compose_outputs(law_nl, formula_nl, x_start: int, W: int):
    ins = lanes_for(x_start, W, R.N_IN)
    _, f = sim.step_wide(formula_nl, [], ins, W)  # T[14] P[14] G[14]
    D, Z = ins[0:9], ins[9:11]
    law_in = f[0:14] + f[14:28] + f[28:42] + D + Z
    _, out = sim.step_wide(law_nl, [], law_in, W)
    return out, f


def prove(law_nl, formula_nl, W: int = 8192) -> list[int]:
    bad = []
    total = 1 << R.N_IN
    mask = (1 << W) - 1
    for start in range(0, total, W):
        out, _ = compose_outputs(law_nl, formula_nl, start, W)
        fails = mask ^ out[0]
        while fails:
            j = (fails & -fails).bit_length() - 1
            bad.append(start + j)
            fails &= fails - 1
    return bad
