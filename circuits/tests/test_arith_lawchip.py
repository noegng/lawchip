import random
import unittest

from lawchip import sim
from lawchip.arith import ge_words, mul_const, mux_word
from lawchip.netlist import Builder


def run(nl, ins):
    return sim.step(nl, [], ins)[1]


class TestMulConst(unittest.TestCase):
    def test_exhaustive_small(self):
        for k in (0, 1, 5, 13, 23, 25, 37, 54, 100, 1000):
            b = Builder(9)
            out = mul_const(b, b.word_in(0, 9), k, 20)
            nl = b.finish(out)
            for x in range(512):
                self.assertEqual(sim.val(run(nl, sim.bits(x, 9))), x * k, (k, x))


class TestMux(unittest.TestCase):
    def test_table(self):
        b = Builder(2)
        table = [0, 37, 52, 42]
        out = mux_word(b, b.word_in(0, 2), [[(v >> i) & 1 for i in range(6)] for v in table])
        nl = b.finish(out)
        for z in range(4):
            self.assertEqual(sim.val(run(nl, sim.bits(z, 2))), table[z])


class TestGeWords(unittest.TestCase):
    def test_random(self):
        b = Builder(14 + 9)
        out = ge_words(b, b.word_in(0, 14), b.word_in(14, 9))
        nl = b.finish([out])
        rnd = random.Random(1)
        for _ in range(3000):
            x, y = rnd.randrange(1 << 14), rnd.randrange(1 << 9)
            self.assertEqual(run(nl, sim.bits(x, 14) + sim.bits(y, 9))[0], int(x >= y))


if __name__ == "__main__":
    unittest.main()
