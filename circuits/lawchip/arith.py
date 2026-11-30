"""Word-level arithmetic on top of the Builder. Words are lists of signals, LSB first.

Costs (NAND per bit, after constant propagation and dead-code removal):
  full adder 9 (sum only 8, carry only 6), half adder 5;
  dedicated comparator x >= y: 4 when NOT x and NOT y already exist, else 5;
  comparator against a constant: 1 to 2.
"""
from __future__ import annotations

from .netlist import Builder


def const_word(value: int, n: int) -> list[int]:
    assert 0 <= value < (1 << n), (value, n)
    return [(value >> i) & 1 for i in range(n)]


def full_add(b: Builder, x: int, y: int, c: int) -> tuple[int, int]:
    t1 = b.nand(x, y)
    t2 = b.nand(x, t1)
    t3 = b.nand(y, t1)
    s1 = b.nand(t2, t3)  # x xor y
    t4 = b.nand(s1, c)
    t5 = b.nand(s1, t4)
    t6 = b.nand(c, t4)
    s = b.nand(t5, t6)
    cout = b.nand(t1, t4)
    return s, cout


def add(b: Builder, xs: list[int], ys: list[int], cin: int = 0) -> tuple[list[int], int]:
    assert len(xs) == len(ys)
    out, c = [], cin
    for x, y in zip(xs, ys):
        s, c = full_add(b, x, y, c)
        out.append(s)
    return out, c


def sub(b: Builder, xs: list[int], ys: list[int]) -> tuple[list[int], int]:
    """xs - ys modulo 2^n; the carry is 1 iff xs >= ys (unsigned)."""
    return add(b, xs, [b.NOT(y) for y in ys], cin=1)


def _has_not(b: Builder, x: int) -> bool:
    return x in (0, 1) or (x, x) in b.cache or x in b.not_of


def _maj_cmp(b: Builder, x: int, y: int, c: int) -> int:
    """Carry of x + NOT y + c, i.e. one step of the x >= y chain."""
    if c == 1:  # x | ~y
        return b.nand(b.NOT(x), y)
    if c == 0:  # x & ~y
        return b.AND(x, b.NOT(y))
    if x > 1 and y > 1 and _has_not(b, x) and _has_not(b, y):
        t1 = b.nand(x, b.NOT(y))
        t2 = b.nand(b.NOT(x), y)
    else:  # 5-NAND form, no inverter needed
        t = b.nand(x, y)
        t1 = b.nand(x, t)
        t2 = b.nand(y, t)
    return b.nand(t1, b.nand(c, t2))


def geq(b: Builder, xs: list[int], ys: list[int]) -> int:
    """Unsigned xs >= ys. Either side may contain constant signals 0/1."""
    assert len(xs) == len(ys)
    c = 1
    for x, y in zip(xs, ys):
        c = _maj_cmp(b, x, y, c)
    return c


def geq_const(b: Builder, xs: list[int], k: int) -> int:
    return geq(b, xs, const_word(k, len(xs)))


def leq_const(b: Builder, xs: list[int], k: int) -> int:
    return geq(b, const_word(k, len(xs)), xs)


def sar(xs: list[int], k: int) -> list[int]:
    """Arithmetic shift right by k (free: wiring and sign extension)."""
    return xs[k:] + [xs[-1]] * k


def zext(xs: list[int], n: int) -> list[int]:
    return xs + [0] * (n - len(xs))


# ---- LawChip additions (30/11/2026) ---------------------------------------------------------

def fit(xs: list[int], n: int) -> list[int]:
    """Zero-extend or truncate a word to n bits."""
    return (xs + [0] * n)[:n]


def shl(xs: list[int], k: int, n: int) -> list[int]:
    """(xs << k) on n bits (free: wiring)."""
    return fit([0] * k + xs, n)


def add_n(b: Builder, xs: list[int], ys: list[int], n: int) -> list[int]:
    """xs + ys on n bits (the caller sizes n so that nothing overflows)."""
    s, _ = add(b, fit(xs, n), fit(ys, n))
    return s


def mul_const(b: Builder, xs: list[int], k: int, n: int) -> list[int]:
    """xs * k on n bits, by shift-and-add (constant propagation prunes the zero columns)."""
    assert k >= 0
    if k == 0:
        return [0] * n
    acc = None
    for i in range(k.bit_length()):
        if (k >> i) & 1:
            term = shl(xs, i, n)
            acc = term if acc is None else add_n(b, acc, term, n)
    return acc


def mux_word(b: Builder, sel: list[int], words: list[list[int]]) -> list[int]:
    """words[sel] (sel LSB first, len(words) == 2**len(sel), all words of equal width)."""
    assert len(words) == 1 << len(sel)
    level = [list(w) for w in words]
    for s in sel:
        level = [[b.MUX(s, hi, lo) for lo, hi in zip(level[2 * j], level[2 * j + 1])] for j in range(len(level) // 2)]
    return level[0]


def mux_bit(b: Builder, sel: list[int], bits_: list[int]) -> int:
    return mux_word(b, sel, [[x] for x in bits_])[0]


def ge_words(b: Builder, xs: list[int], ys: list[int]) -> int:
    """Unsigned xs >= ys for words of any widths."""
    n = max(len(xs), len(ys))
    return geq(b, fit(xs, n), fit(ys, n))
