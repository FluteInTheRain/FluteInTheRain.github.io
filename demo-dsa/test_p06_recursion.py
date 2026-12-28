import contextlib
import io
import unittest

from p06_recursion import (
    count_calls,
    count_files,
    count_x,
    countdown,
    depth_of,
    depth_of_loop,
    factorial,
    factorial_trace,
    nested_folder,
    number_of_paths,
    reverse,
    sum_list,
    survives,
)


def captured(function, *args):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        function(*args)
    return out.getvalue().split("\n")


class BasicsTest(unittest.TestCase):
    def test_countdown_prints_down_to_zero(self):
        self.assertEqual(captured(countdown, 3), ["3", "2", "1", "0", ""])

    def test_factorial(self):
        self.assertEqual([factorial(n) for n in [1, 2, 3, 4, 5]], [1, 2, 6, 24, 120])

    def test_trace_returns_in_reverse_order_of_calls(self):
        lines = captured(factorial_trace, 3)
        calls = [line.strip() for line in lines if "call" in line]
        returns = [line.strip() for line in lines if "return" in line]
        self.assertEqual([c.split()[-1] for c in calls], ["factorial(3)", "factorial(2)", "factorial(1)"])
        self.assertEqual([r.split()[1] for r in returns], ["factorial(1)", "factorial(2)", "factorial(3)"])


class CallStackTest(unittest.TestCase):
    def test_depth_of_matches_loop(self):
        self.assertEqual(depth_of(200), depth_of_loop(200))

    def test_too_deep_raises_recursion_error(self):
        self.assertTrue(survives(500))
        self.assertFalse(survives(5_000))

    def test_without_base_case_would_never_stop(self):
        # factorial(n - 2) skips the base case n == 1 for even n and ends in a RecursionError
        def broken(number):
            if number == 1:
                return 1
            return number * broken(number - 2)

        with self.assertRaises(RecursionError):
            broken(10)


class FolderTest(unittest.TestCase):
    def test_counts_files_at_any_depth(self):
        folder = {"a": 1, "b": {"c": 2, "d": {"e": 3}}, "empty": {}}
        self.assertEqual(count_files(folder), 3)
        self.assertEqual(count_files({}), 0)

    def test_deep_folder(self):
        self.assertEqual(count_files(nested_folder(400)), 401)


class TopDownTest(unittest.TestCase):
    def test_sum_reverse_count(self):
        self.assertEqual(sum_list([1, 2, 3, 4]), 10)
        self.assertEqual(sum_list([]), 0)
        self.assertEqual(reverse("stack"), "kcats")
        self.assertEqual(reverse(""), "")
        self.assertEqual(count_x("xoxxo"), 3)
        self.assertEqual(count_x(""), 0)

    def test_staircase_values(self):
        self.assertEqual([number_of_paths(n) for n in [1, 2, 3, 4]], [1, 2, 4, 7])

    def test_linear_problems_make_n_plus_one_calls(self):
        self.assertEqual(count_calls(sum_list, list(range(50)))[1], 51)
        self.assertEqual(count_calls(reverse, "a" * 50)[1], 51)
        self.assertEqual(count_calls(count_x, "x" * 50)[1], 51)

    def test_staircase_repeats_calls(self):
        paths, calls = count_calls(number_of_paths, 10)
        self.assertEqual(paths, 274)
        self.assertEqual(calls, 532)


if __name__ == "__main__":
    unittest.main()
