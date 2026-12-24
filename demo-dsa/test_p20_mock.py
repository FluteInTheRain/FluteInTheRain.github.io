import random
import unittest

from p20_mock import days_needed, smallest_capacity, smallest_capacity_slow


class CapacityTest(unittest.TestCase):
    def test_known_answer(self):
        self.assertEqual(smallest_capacity(list(range(1, 11)), 5), 15)

    def test_never_below_the_heaviest_parcel(self):
        self.assertEqual(smallest_capacity([7], 3), 7)
        self.assertEqual(smallest_capacity([1, 1, 9], 3), 9)

    def test_answer_fits_and_one_less_does_not(self):
        weights = [3, 2, 2, 4, 1, 4]
        self.assertEqual(smallest_capacity(weights, 3), 6)
        self.assertEqual(days_needed(weights, 6), 3)
        self.assertGreater(days_needed(weights, 5), 3)

    def test_agrees_with_slow_version(self):
        rng = random.Random(18)
        for _ in range(200):
            weights = [rng.randint(1, 9) for _ in range(rng.randint(1, 8))]
            days = rng.randint(1, 8)
            self.assertEqual(smallest_capacity(weights, days), smallest_capacity_slow(weights, days))


if __name__ == "__main__":
    unittest.main()
