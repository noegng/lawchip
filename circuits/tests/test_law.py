"""The law circuit must equal the Python reference: every boundary, then 200k random inputs (bit-parallel)."""
import os
import random
import unittest

from lawchip import law as L
from lawchip import sim

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAW = L.parse(open(os.path.join(HERE, "laws", "id-2w-cut-v1.law")).read())
NL = L.build(LAW)
C = L.coefficients(LAW)


def circuit(T, P, G, D, Z):
    out = sim.step(NL, [], L.pack_inputs(T, P, G, D, Z))[1]
    return dict(zip(L.OUTPUTS, out))


class TestLaw(unittest.TestCase):
    def test_coefficients(self):
        self.assertEqual(C["cut"], {"g": 25, "t": 23})
        self.assertEqual(C["km"]["t"], 20)
        self.assertEqual(C["min"]["low"], {1: 93, 2: 130, 3: 105})  # 9 250 Rp -> T >= 92.5 -> 93

    def test_demo_trip(self):
        # Zone II, 12 km, fare Rp 32 000, payout Rp 25 600: fare legal, cut 20 % > 8 %
        r = circuit(320, 320, 256, 120, 2)
        self.assertEqual(r, {"ok": 0, "r1_cut": 0, "r2_floor": 1, "r3_ceiling": 1, "r4_zone": 1})
        # payout at exactly 92 %: 0.92 * 32 000 = 29 440 -> G = 294.4 -> 295 passes, 294 fails
        self.assertEqual(circuit(320, 320, 295, 120, 2)["ok"], 1)
        self.assertEqual(circuit(320, 320, 294, 120, 2)["r1_cut"], 0)

    def test_boundaries(self):
        cases = []
        for Z in range(4):
            for T in (0, 1, 92, 93, 115, 116, 129, 130, 135, 136, 1000, 16383):
                for D in (0, 1, 50, 120, 234, 511):
                    for G in {0, T, max(T - 1, 0), (23 * T) // 25, (23 * T + 24) // 25, min((23 * T + 24) // 25 + 1, 16383)}:
                        cases.append((T, 0, G, D, Z))
                # exact per-km frontiers: T*20 == D*k (+-1)
                if Z:
                    for k in (C["km"]["rmin"][Z], C["km"]["rmax"][Z]):
                        for D in range(0, 512, 7):
                            t0 = (D * k) // 20
                            for T in (t0 - 1, t0, t0 + 1):
                                if 0 <= T < 16384:
                                    cases.append((T, 0, T, D, Z))
        for c in cases:
            self.assertEqual(circuit(*c), L.reference(LAW, *c), c)

    def test_random_wide(self):
        rnd = random.Random(2026)
        W = 4096
        for _ in range(50):  # 50 x 4096 = 204 800 random inputs
            samples = [(rnd.randrange(1 << 14), rnd.randrange(1 << 14), rnd.randrange(1 << 14), rnd.randrange(512), rnd.randrange(4)) for _ in range(W)]
            lanes = [L.pack_inputs(*s) for s in samples]
            ins = [sum(lanes[j][i] << j for j in range(W)) for i in range(L.N_IN)]
            _, outs = sim.step_wide(NL, [], ins, W)
            for j, s in enumerate(samples):
                got = {k: (outs[i] >> j) & 1 for i, k in enumerate(L.OUTPUTS)}
                self.assertEqual(got, L.reference(LAW, *s), s)


if __name__ == "__main__":
    unittest.main()
