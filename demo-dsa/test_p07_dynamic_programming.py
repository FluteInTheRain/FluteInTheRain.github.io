import unittest

from p07_dynamic_programming import (
    ascending,
    count_calls,
    fib_bottom_up,
    fib_cached,
    fib_memo,
    fib_slow,
    fib_table,
    max_once,
    max_twice,
)


class MaxTest(unittest.TestCase):
    def test_same_answer_both_ways(self):
        for array in ([4], [1, 2, 3, 4], [9, 2, 5], [3, 3, 3]):
            self.assertEqual(max_twice(array), max(array))
            self.assertEqual(max_once(array), max(array))

    def test_call_counts_on_an_ascending_list(self):
        self.assertEqual(count_calls(max_twice, ascending(4)), 15)
        self.assertEqual(count_calls(max_once, ascending(4)), 4)
        self.assertEqual(count_calls(max_twice, ascending(10)), 1_023)


class FibTest(unittest.TestCase):
    def test_known_values(self):
        expected = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55]
        self.assertEqual(fib_table(10), expected)
        for n, value in enumerate(expected):
            self.assertEqual(fib_slow(n), value)
            self.assertEqual(fib_memo(n, {}), value)
            self.assertEqual(fib_bottom_up(n), value)
            self.assertEqual(fib_cached(n), value)

    def test_call_counts(self):
        self.assertEqual(count_calls(fib_slow, 10), 177)
        self.assertEqual(count_calls(fib_memo, 10, {}), 19)
        self.assertEqual(count_calls(fib_slow, 20), 21_891)
        self.assertEqual(count_calls(fib_memo, 20, {}), 39)

    def test_memo_is_filled_by_the_top_call(self):
        memo = {}
        fib_memo(5, memo)
        self.assertEqual(memo, {2: 1, 3: 2, 4: 3, 5: 5})

    def test_deep_input_needs_the_loop(self):
        with self.assertRaises(RecursionError):
            fib_memo(2000, {})
        self.assertEqual(len(str(fib_bottom_up(2000))), 418)


if __name__ == "__main__":
    unittest.main()
