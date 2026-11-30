"""Optimising NAND/LATCH netlist builder and TAP-02 encoder.

Signals are plain ints while building:
  0 = constant 0, 1 = constant 1, 2..2+n_in-1 = inputs, then one id per node.

Optimisations applied on the fly (every `nand` call):
  * constant propagation: nand(0, x) = 1, nand(1, x) = NOT x, nand(1, 1) = 0;
  * double negation: NOT(NOT x) = x;
  * contradiction: nand(x, NOT x) = 1;
  * structural hashing: two identical gates are one gate (sub-circuit sharing).
Then `finish()` removes every gate that no output and no latch depends on (dead code),
orders the elements so that the outputs are the last signals (TAP-02 rule) and encodes.
"""
from __future__ import annotations

from dataclasses import dataclass

NAND_OP, LATCH_OP = 0x00, 0x01


class Builder:
    def __init__(self, n_in: int):
        self.n_in = n_in
        self.base = 2 + n_in
        self.nodes: list[list] = []  # ["N", a, b] | ["L", d or None, name]
        self.cache: dict[tuple[int, int], int] = {}
        self.not_of: dict[int, int] = {}  # node id -> x when node == NOT x

    # ---- primitives -------------------------------------------------
    def inp(self, i: int) -> int:
        assert 0 <= i < self.n_in
        return 2 + i

    def word_in(self, start: int, n: int) -> list[int]:
        return [self.inp(start + i) for i in range(n)]

    def _node(self, sid: int):
        return self.nodes[sid - self.base] if sid >= self.base else None

    def nand(self, a: int, b: int) -> int:
        if a > b:
            a, b = b, a
        if a == 0:
            return 1
        if a == 1:
            if b == 1:
                return 0
            a = b  # nand(1, b) = NOT b
        if a == b:
            if a in self.not_of:  # NOT(NOT x) = x
                return self.not_of[a]
        else:
            if self.not_of.get(a) == b or self.not_of.get(b) == a:
                return 1  # nand(x, NOT x)
        key = (a, b)
        hit = self.cache.get(key)
        if hit is not None:
            return hit
        sid = self.base + len(self.nodes)
        self.nodes.append(["N", a, b])
        self.cache[key] = sid
        if a == b:
            self.not_of[sid] = a
        return sid

    def latch(self, name: str = "") -> int:
        sid = self.base + len(self.nodes)
        self.nodes.append(["L", None, name])
        return sid

    def set_latch(self, q: int, d: int) -> None:
        node = self._node(q)
        assert node is not None and node[0] == "L" and node[1] is None, "latch already driven"
        node[1] = d

    # ---- derived gates ----------------------------------------------
    def NOT(self, a: int) -> int:
        return self.nand(a, a)

    def AND(self, a: int, b: int) -> int:
        return self.NOT(self.nand(a, b))

    def OR(self, a: int, b: int) -> int:
        return self.nand(self.NOT(a), self.NOT(b))

    def XOR(self, a: int, b: int) -> int:
        t = self.nand(a, b)
        return self.nand(self.nand(a, t), self.nand(b, t))

    def MUX(self, s: int, a: int, b: int) -> int:
        """s ? a : b"""
        return self.nand(self.nand(s, a), self.nand(self.NOT(s), b))

    def AND_all(self, xs: list[int]) -> int:
        acc = 1
        for x in xs:
            acc = self.AND(acc, x)
        return acc

    # ---- finish -----------------------------------------------------
    def finish(self, outputs: list[int], keep_latches: bool = True) -> "Netlist":
        return _finish(self, outputs, keep_latches)


@dataclass
class Netlist:
    n_in: int
    n_out: int
    elements: list[tuple]  # ("N", a, b) | ("L", d) with final TAP-02 signal indices
    latch_names: list[str]

    @property
    def n_nand(self) -> int:
        return sum(1 for e in self.elements if e[0] == "N")

    @property
    def n_latch(self) -> int:
        return sum(1 for e in self.elements if e[0] == "L")

    @property
    def gates(self) -> int:
        return len(self.elements)

    def encode(self) -> bytes:
        out = bytearray()
        for e in self.elements:
            if e[0] == "N":
                out += bytes([NAND_OP]) + e[1].to_bytes(3, "big") + e[2].to_bytes(3, "big")
            else:
                out += bytes([LATCH_OP]) + e[1].to_bytes(3, "big")
        return bytes(out)

    def hex(self) -> str:
        return "0x" + self.encode().hex()


def _finish(b: Builder, outputs: list[int], keep_latches: bool) -> Netlist:
    base = b.base
    n_nodes = len(b.nodes)
    for i, nd in enumerate(b.nodes):
        if nd[0] == "L" and nd[1] is None:
            raise ValueError(f"latch {nd[2] or base + i} has no input")

    # 1. live set (reverse reachability from outputs and latches)
    live = [False] * n_nodes
    stack = [o for o in outputs]
    if keep_latches:
        stack += [base + i for i, nd in enumerate(b.nodes) if nd[0] == "L"]
    while stack:
        s = stack.pop()
        if s < base or live[s - base]:
            continue
        live[s - base] = True
        nd = b.nodes[s - base]
        if nd[0] == "N":
            stack += [nd[1], nd[2]]
        else:
            stack.append(nd[1])

    # 2. consumers of each output among live NAND nodes (to know if it can be placed last)
    out_set = {o for o in outputs}
    nand_users: dict[int, int] = {}
    for i, nd in enumerate(b.nodes):
        if live[i] and nd[0] == "N":
            for x in {nd[1], nd[2]}:
                if x in out_set:
                    nand_users[x] = nand_users.get(x, 0) + 1

    # 3. order: latches first (state order = creation order), then NAND nodes in creation
    #    order (creation order is topological), with outputs that nobody else reads deferred
    #    to the end. Outputs that are inputs, constants, latches or read by other gates get a
    #    buffer copy: one extra NAND rebuilding the same gate, or two NOTs otherwise.
    order: list[tuple] = []  # entries reference builder ids or ("buf", ...)
    for i, nd in enumerate(b.nodes):
        if live[i] and nd[0] == "L":
            order.append(("node", base + i))
    for i, nd in enumerate(b.nodes):
        sid = base + i
        if live[i] and nd[0] == "N":
            if sid in out_set and nand_users.get(sid, 0) == 0:
                continue  # placed at the end
            order.append(("node", sid))
    tail: list[tuple] = []
    placed_last: set[int] = set()
    for o in outputs:
        nd = b._node(o)
        if nd is not None and nd[0] == "N" and nand_users.get(o, 0) == 0 and o not in placed_last:
            tail.append(("node", o))
            placed_last.add(o)
        elif nd is not None and nd[0] == "N":
            tail.append(("copy", o))  # same gate again
        else:
            tail.append(("buf2", o))  # NOT NOT

    # 4. assign final indices
    idx: dict[int, int] = {0: 0, 1: 1}
    for i in range(b.n_in):
        idx[2 + i] = 2 + i
    nxt = base
    elements: list[tuple] = []
    latch_names: list[str] = []
    pending_latches: list[tuple[int, int]] = []  # (element position, builder d)
    for kind, sid in order:
        nd = b._node(sid)
        if nd[0] == "L":
            pending_latches.append((len(elements), nd[1]))
            elements.append(("L", None))
            latch_names.append(nd[2])
        else:
            elements.append(("N", idx[nd[1]], idx[nd[2]]))
        idx[sid] = nxt
        nxt += 1
    # buffers made of two NOTs: the first NOT goes before every output, so that the
    # outputs stay the last n_out signals
    pre: dict[int, int] = {}
    for kind, sid in tail:
        if kind == "buf2" and sid not in pre:
            src = idx[sid]
            elements.append(("N", src, src))
            pre[sid] = nxt
            nxt += 1
    for kind, sid in tail:
        if kind == "node":
            nd = b._node(sid)
            elements.append(("N", idx[nd[1]], idx[nd[2]]))
            idx[sid] = nxt
            nxt += 1
        elif kind == "copy":
            nd = b._node(sid)
            elements.append(("N", idx[nd[1]], idx[nd[2]]))
            nxt += 1
        else:
            elements.append(("N", pre[sid], pre[sid]))
            nxt += 1
    for pos, d in pending_latches:
        elements[pos] = ("L", idx[d])
    return Netlist(b.n_in, len(outputs), elements, latch_names)
