"""Our encoder/simulator against the official TAP-02 reference implementation and vectors."""
import json
import os
import random
import unittest

from lawchip import arith as A
from lawchip import sim
from lawchip.netlist import Builder
from vendor.tap02 import reference as ref

VEC = os.path.join(os.path.dirname(__file__), "..", "vendor", "tap02", "vectors.json")


def to_ref(nl):
    return ref.load(nl.encode(), nl.n_in, nl.n_out)


class OfficialVectors(unittest.TestCase):
    def test_reference_passes_official_vectors(self):
        """Sanity: the vendored reference reproduces the official valid vectors."""
        v = json.load(open(VEC))
        for case in v["valid"]:
            if case["refs"]:
                continue
            c = ref.load(bytes.fromhex(case["netlist"][2:]), case["nIn"], case["nOut"])
            if "truthTable" in case:
                for row in case["truthTable"]:
                    ins = ref.unpack(bytes.fromhex(row["inputs"]), c.n_in)
                    _, outs = ref.beat(c, [0] * c.n_state, ins)
                    self.assertEqual(ref.pack(outs).hex(), row["outputs"], case["name"])
        for case in v["illFormed"]:
            with self.assertRaises(ref.IllFormed, msg=case["name"]):
                resolve = (lambda cpu, cid: None)
                ref.load(bytes.fromhex(case["netlist"][2:]), case["nIn"], case["nOut"], resolve)

    def test_our_pack_matches_reference(self):
        rnd = random.Random(1)
        for n in (1, 7, 8, 9, 33):
            bs = [rnd.getrandbits(1) for _ in range(n)]
            self.assertEqual(sim.pack(bs), ref.pack(bs))
            self.assertEqual(sim.unpack(sim.pack(bs), n), bs)


class BuilderOptimisations(unittest.TestCase):
    def test_constant_propagation_and_double_negation(self):
        b = Builder(2)
        x = b.inp(0)
        self.assertEqual(b.nand(0, x), 1)
        self.assertEqual(b.nand(1, x), b.NOT(x))
        self.assertEqual(b.NOT(b.NOT(x)), x)
        self.assertEqual(b.nand(x, b.NOT(x)), 1)
        self.assertEqual(b.AND(x, b.inp(1)), b.AND(b.inp(1), x))  # structural hashing

    def test_dead_code_removed(self):
        b = Builder(4)
        xs, ys = b.word_in(0, 2), b.word_in(2, 2)
        A.add(b, xs, ys)  # unused
        o = b.AND(xs[0], ys[0])
        nl = b.finish([o])
        self.assertEqual(nl.n_nand, 2)

    def test_output_placed_last_and_wellformed(self):
        b = Builder(2)
        o1 = b.nand(b.inp(0), b.inp(1))
        o2 = b.NOT(o1)  # o1 also read by o2 -> needs a copy
        nl = b.finish([o1, o2])
        c = to_ref(nl)
        for a in (0, 1):
            for bb in (0, 1):
                _, outs = ref.beat(c, [], [a, bb])
                self.assertEqual(outs, [1 - (a & bb), a & bb])


class Comparators(unittest.TestCase):
    def check(self, n, build, model, trials=4000):
        b = Builder(2 * n)
        o = build(b, b.word_in(0, n), b.word_in(n, n))
        nl = b.finish([o])
        to_ref(nl)  # well-formed per TAP-02
        rnd = random.Random(n)
        W = 64
        for _ in range(trials // W):
            xs = [rnd.getrandbits(n) for _ in range(W)]
            ys = [rnd.getrandbits(n) if rnd.random() < .8 else xs[j] for j in range(W)]
            ins = []
            for v in (xs, ys):
                for i in range(n):
                    ins.append(sum(((v[j] >> i) & 1) << j for j in range(W)))
            _, (out,) = sim.step_wide(nl, [], ins, W)
            for j in range(W):
                self.assertEqual((out >> j) & 1, int(model(xs[j], ys[j])), (xs[j], ys[j]))
        return nl

    def test_geq(self):
        nl = self.check(16, lambda b, x, y: A.geq(b, x, y), lambda x, y: x >= y)
        self.assertLessEqual(nl.n_nand, 5 * 16)  # spike builder: 160

    def test_const_compare(self):
        for k in (0, 1, 127, 128, 1000, 65535):
            b = Builder(16)
            x = b.word_in(0, 16)
            nl = b.finish([A.leq_const(b, x, k), A.geq_const(b, x, k)])
            c = to_ref(nl)
            rnd = random.Random(k)
            for v in [0, 1, k, max(k - 1, 0), min(k + 1, 65535), 65535] + [rnd.getrandbits(16) for _ in range(200)]:
                _, outs = sim.step(nl, [], sim.bits(v, 16))
                self.assertEqual(outs, [int(v <= k), int(v >= k)], (v, k))
                self.assertEqual(ref.beat(c, [], sim.bits(v, 16))[1], outs)
            self.assertLessEqual(nl.n_nand, 5 * 16)  # pair of chains: <= 2 NAND/bit each + 1 shared NOT


if __name__ == "__main__":
    unittest.main()
