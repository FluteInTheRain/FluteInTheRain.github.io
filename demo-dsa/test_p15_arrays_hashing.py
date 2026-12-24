import random
import unittest

from p15_arrays_hashing import pair_unsorted, pair_with_sum, pair_with_sum_slow


class PairTest(unittest.TestCase):
    def test_pair_at_both_ends(self):
        self.assertEqual(pair_with_sum([1, 3, 4, 6, 9], 10), (0, 4))

    def test_equal_values_are_two_items(self):
        self.assertEqual(pair_with_sum([5, 5], 10), (0, 1))

    def test_one_item_is_not_used_twice(self):
        self.assertIsNone(pair_with_sum([5], 10))
        self.assertIsNone(pair_with_sum([], 10))

    def test_agrees_with_slow_version(self):
        rng = random.Random(15)
        for _ in range(200):
            numbers = sorted(rng.randint(-9, 9) for _ in range(rng.randint(0, 8)))
            target = rng.randint(-12, 12)
            found = pair_with_sum(numbers, target)
            self.assertEqual(found is None, pair_with_sum_slow(numbers, target) is None)
            if found:
                left, right = found
                self.assertLess(left, right)
                self.assertEqual(numbers[left] + numbers[right], target)


class UnsortedPairTest(unittest.TestCase):
    def test_returns_positions_in_the_original_order(self):
        self.assertEqual(pair_unsorted([9, 4, 1, 6], 10), (0, 2))

    def test_one_item_is_not_used_twice(self):
        self.assertIsNone(pair_unsorted([5, 1], 10))
        self.assertEqual(pair_unsorted([5, 1, 5], 10), (0, 2))

    def test_agrees_with_slow_version(self):
        rng = random.Random(16)
        for _ in range(200):
            numbers = [rng.randint(-9, 9) for _ in range(rng.randint(0, 8))]
            target = rng.randint(-12, 12)
            found = pair_unsorted(numbers, target)
            self.assertEqual(found is None, pair_with_sum_slow(numbers, target) is None)
            if found:
                left, right = found
                self.assertLess(left, right)
                self.assertEqual(numbers[left] + numbers[right], target)


if __name__ == "__main__":
    unittest.main()
