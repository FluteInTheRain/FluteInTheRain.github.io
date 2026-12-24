import random
import unittest

from p15_arrays_strings import (
    count_ranges,
    count_ranges_slow,
    days_needed,
    longest_unique,
    longest_unique_slow,
    longest_with_kinds,
    pair_unsorted,
    pair_with_sum,
    pair_with_sum_slow,
    smallest_capacity,
    smallest_capacity_slow,
)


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


class WindowTest(unittest.TestCase):
    def test_known_texts(self):
        self.assertEqual(longest_unique(""), 0)
        self.assertEqual(longest_unique("abcabcbb"), 3)

    def test_left_edge_never_moves_back(self):
        self.assertEqual(longest_unique("abba"), 2)

    def test_agrees_with_slow_version(self):
        rng = random.Random(16)
        for _ in range(200):
            text = "".join(rng.choice("abcde") for _ in range(rng.randint(0, 10)))
            self.assertEqual(longest_unique(text), longest_unique_slow(text))


class KindsTest(unittest.TestCase):
    def test_known_texts(self):
        self.assertEqual(longest_with_kinds("", 2), 0)
        self.assertEqual(longest_with_kinds("aabbbc", 2), 5)
        self.assertEqual(longest_with_kinds("abcabc", 2), 2)

    def test_agrees_with_trying_every_range(self):
        rng = random.Random(19)
        for _ in range(200):
            text = "".join(rng.choice("abcd") for _ in range(rng.randint(0, 9)))
            sizes = [end - start for start in range(len(text)) for end in range(start + 1, len(text) + 1)
                     if len(set(text[start:end])) <= 2]
            self.assertEqual(longest_with_kinds(text, 2), max(sizes, default=0))


class PrefixTest(unittest.TestCase):
    def test_overlapping_ranges(self):
        self.assertEqual(count_ranges([1, 1, 1], 2), 2)

    def test_negatives_and_zero(self):
        self.assertEqual(count_ranges([1, -1, 0], 0), 3)

    def test_agrees_with_slow_version(self):
        rng = random.Random(17)
        for _ in range(200):
            numbers = [rng.randint(-4, 4) for _ in range(rng.randint(0, 9))]
            total = rng.randint(-5, 5)
            self.assertEqual(count_ranges(numbers, total), count_ranges_slow(numbers, total))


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
