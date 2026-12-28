import unittest

from p14_space_optimization import (
    has_duplicate_nested,
    has_duplicate_set,
    mover_wins,
    mover_wins_by_rule,
    pair_sum_lookup,
    pair_sum_nested,
    peak_bytes,
    reverse_in_place,
    reversed_copy,
    sum_loop,
    sum_recursive,
)


class SpaceTest(unittest.TestCase):
    def test_copy_and_in_place_give_the_same_answer(self):
        self.assertEqual(reversed_copy([1, 2, 3, 4]), [4, 3, 2, 1])
        self.assertEqual(reverse_in_place([1, 2, 3, 4]), [4, 3, 2, 1])

    def test_in_place_does_not_build_a_new_list(self):
        items = list(range(1_000))
        self.assertLess(peak_bytes(lambda: reverse_in_place(items)), 1_000)
        self.assertGreater(peak_bytes(lambda: reversed_copy(items)), 8_000)

    def test_recursion_keeps_one_call_per_level_waiting(self):
        self.assertEqual(sum_recursive(100), (5050, 101))
        self.assertEqual(sum_recursive(0), (0, 1))

    def test_loop_matches_recursion(self):
        self.assertEqual(sum_loop(100), 5050)

    def test_deep_recursion_overflows_but_the_loop_does_not(self):
        with self.assertRaises(RecursionError):
            sum_recursive(100_000)
        self.assertEqual(sum_loop(100_000), 5_000_050_000)


class DuplicateTest(unittest.TestCase):
    def test_both_find_a_duplicate(self):
        self.assertEqual(has_duplicate_nested([4, 7, 9, 7])[0], True)
        self.assertEqual(has_duplicate_set([4, 7, 9, 7])[0], True)

    def test_both_report_none(self):
        self.assertEqual(has_duplicate_nested([1, 2, 3])[0], False)
        self.assertEqual(has_duplicate_set([1, 2, 3])[0], False)

    def test_step_counts_when_there_is_no_duplicate(self):
        items = list(range(100))
        self.assertEqual(has_duplicate_nested(items)[1], 4_950)
        self.assertEqual(has_duplicate_set(items)[1], 100)

    def test_set_holds_every_item_nested_holds_none(self):
        items = list(range(2_000))
        self.assertGreater(peak_bytes(lambda: has_duplicate_set(items)), 40_000)
        self.assertLess(peak_bytes(lambda: has_duplicate_nested(items)), 1_000)


class PairSumTest(unittest.TestCase):
    def test_both_find_the_same_answer(self):
        prices = [12, 5, 30, 8, 21]
        for target in [13, 26, 51, 100]:
            self.assertEqual(
                pair_sum_nested(prices, target)[0], pair_sum_lookup(prices, target)[0]
            )

    def test_a_value_cannot_pair_with_itself(self):
        self.assertEqual(pair_sum_lookup([5], 10)[0], False)
        self.assertEqual(pair_sum_lookup([5, 5], 10)[0], True)

    def test_steps_when_no_pair_exists(self):
        prices = list(range(100))
        self.assertEqual(pair_sum_nested(prices, -1)[1], 4_950)
        self.assertEqual(pair_sum_lookup(prices, -1)[1], 100)


class StoneGameTest(unittest.TestCase):
    def test_small_piles(self):
        results = [mover_wins(pile, [0]) for pile in range(1, 8)]
        self.assertEqual(results, [False, True, True, False, True, True, False])

    def test_rule_matches_brute_force(self):
        for pile in range(1, 25):
            self.assertEqual(mover_wins(pile, [0]), mover_wins_by_rule(pile))

    def test_call_counts(self):
        calls = [0]
        mover_wins(10, calls)
        self.assertEqual(calls[0], 79)


if __name__ == "__main__":
    unittest.main()
