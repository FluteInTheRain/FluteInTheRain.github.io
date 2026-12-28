import unittest

from p02_big_o import halvings, has_duplicate, heavy_pass, one_pass, shared_items, two_passes


class BigOStepsTest(unittest.TestCase):
    def test_one_and_two_passes_differ_by_a_constant(self):
        items = list(range(50))
        self.assertEqual(one_pass(items), 50)
        self.assertEqual(two_passes(items), 100)

    def test_halvings_add_one_per_doubling(self):
        self.assertEqual(halvings(1_000), 9)
        self.assertEqual(halvings(2_000), 10)
        self.assertEqual(halvings(1_000_000), 19)

    def test_heavy_pass_is_a_constant_times_n(self):
        self.assertEqual(heavy_pass(list(range(7))), 700)

    def test_pairs_without_a_duplicate_is_n_times_n_minus_1_over_2(self):
        self.assertEqual(has_duplicate(list(range(6))), (False, 15))
        self.assertEqual(has_duplicate([4, 9, 4, 1]), (True, 2))

    def test_two_inputs_multiply(self):
        shared, steps = shared_items([1, 2, 3, 4, 5], [4, 5, 6])
        self.assertEqual((shared, steps), ([4, 5], 15))
        self.assertEqual(shared_items(list(range(9)), [0])[1], 9)


if __name__ == "__main__":
    unittest.main()
