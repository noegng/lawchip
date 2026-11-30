import random
import unittest

from lawchip import minwage as MW
from lawchip import sim

NL = MW.build()


class TestMinWage(unittest.TestCase):
    def test_random_weeks(self):
        rnd = random.Random(7)
        for week in range(300):
            trips = [(rnd.randrange(50, 900), rnd.randrange(5, 90), 0) for _ in range(rnd.randrange(1, 40))]
            G, m, _ = trips[-1]
            trips[-1] = (G, m, 1)
            state = [0] * NL.n_latch
            got = []
            for G, m, c in trips:
                state, out = sim.step(NL, state, MW.pack_inputs(G, m, c))
                got.append(tuple(out))
            self.assertEqual(got, MW.reference_run(trips), week)
            self.assertEqual(state, [0] * NL.n_latch)  # reset after close

    def test_threshold(self):
        a, b = MW.coeffs()
        # exactly at the minimum: 60 minutes need 60*520 = Rp 31 200 = 312 units
        for G, ok in ((312, 1), (311, 0)):
            _, out = sim.step(NL, [0] * NL.n_latch, MW.pack_inputs(G, 60, 1))
            self.assertEqual(out, [ok, 1])


if __name__ == "__main__":
    unittest.main()
