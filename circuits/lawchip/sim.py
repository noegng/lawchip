"""Reference simulator for our netlists (TAP-02 §4 semantics) and TAP-02 bit packing (§5).

`step` evaluates one beat on single bits. `step_wide` evaluates the same beat on W parallel
lanes at once (each signal is a W-bit Python int), used for large randomised tests.
"""
from __future__ import annotations

from .netlist import Netlist


def step(nl: Netlist, state: list[int], inputs: list[int]) -> tuple[list[int], list[int]]:
    assert len(inputs) == nl.n_in, (len(inputs), nl.n_in)
    assert len(state) == nl.n_latch, (len(state), nl.n_latch)
    s = [0, 1] + list(inputs)
    li = 0
    latches = []
    for e in nl.elements:
        if e[0] == "N":
            s.append(1 - (s[e[1]] & s[e[2]]))
        else:
            s.append(state[li])
            latches.append(e[1])
            li += 1
    new_state = [s[d] for d in latches]
    return new_state, s[len(s) - nl.n_out:]


def step_wide(nl: Netlist, state: list[int], inputs: list[int], width: int):
    """Bit-parallel beat: every value is an int whose bit j is lane j."""
    mask = (1 << width) - 1
    s = [0, mask] + list(inputs)
    li = 0
    latches = []
    for e in nl.elements:
        if e[0] == "N":
            s.append(mask ^ (s[e[1]] & s[e[2]]))
        else:
            s.append(state[li])
            latches.append(e[1])
            li += 1
    return [s[d] for d in latches], s[len(s) - nl.n_out:]


def bits(x: int, n: int) -> list[int]:
    assert 0 <= x < (1 << n), (x, n)
    return [(x >> i) & 1 for i in range(n)]


def val(bs: list[int]) -> int:
    return sum(b << i for i, b in enumerate(bs))


def pack(bs: list[int]) -> bytes:
    out = bytearray((len(bs) + 7) // 8)
    for i, v in enumerate(bs):
        if v:
            out[i >> 3] |= 1 << (i & 7)
    return bytes(out)


def unpack(data: bytes, n: int) -> list[int]:
    return [((data[i >> 3] >> (i & 7)) & 1) if (i >> 3) < len(data) else 0 for i in range(n)]
