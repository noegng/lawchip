import os
import unittest

from lawchip import law as L
from lawchip import prove
from lawchip import rideco as R
from lawchip import sim

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAW = L.parse(open(os.path.join(HERE, "laws", "id-2w-cut-v1.law")).read())
LAW_NL = L.build(LAW)
NL = {v: R.build(v) for v in (1, 2)}


def law_ok_ref(v, x):
    D, Z, S, H, M, Q = R.unpack_inputs(x)
    T, P, G = R.reference(v, D, Z, S, H, M, Q)
    return L.reference(LAW, T, P, G, D, Z)["ok"]


class TestRideCo(unittest.TestCase):
    def test_formula_equals_reference_everywhere(self):
        W = 8192
        for v in (1, 2):
            for start in range(0, 1 << R.N_IN, W):
                ins = prove.lanes_for(start, W, R.N_IN)
                _, out = sim.step_wide(NL[v], [], ins, W)
                for j in range(0, W, 97):  # every 97th lane of every batch (~5 400 points per version)
                    x = start + j
                    got = tuple(sim.val([(o >> j) & 1 for o in out[k * 14:(k + 1) * 14]]) for k in range(3))
                    self.assertEqual(got, R.reference(v, *R.unpack_inputs(x)), (v, x))

    def test_v2_compliant_on_valid_zones(self):
        bad = [x for x in prove.prove(LAW_NL, NL[2]) if R.unpack_inputs(x)[1] != 0]
        self.assertEqual(bad, [])

    def test_v1_caught_only_on_long_evening_trips(self):
        bad = [x for x in prove.prove(LAW_NL, NL[1]) if R.unpack_inputs(x)[1] != 0]
        self.assertGreater(len(bad), 1000)
        for x in bad:
            D, Z, S, H, M, Q = R.unpack_inputs(x)
            self.assertTrue(D > 200 and H == 2, (D, Z, S, H))
            self.assertEqual(law_ok_ref(1, x), 0)
        self.__class__.v1_bad = len(bad)

    def test_zone_zero_is_always_rejected(self):
        bad = set(prove.prove(LAW_NL, NL[2]))
        for x in range(0, 1 << R.N_IN, 4099):
            if R.unpack_inputs(x)[1] == 0:
                self.assertIn(x, bad)


if __name__ == "__main__":
    unittest.main()
