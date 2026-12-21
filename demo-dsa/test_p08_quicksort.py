import random
import unittest

from p08_quicksort import (
    Steps,
    has_duplicate_nested,
    has_duplicate_sorted,
    make_input,
    partition,
    quickselect,
    quicksort,
    quicksort_median,
)


class QuicksortTest(unittest.TestCase):
    def test_partition_puts_pivot_in_final_place(self):
        items = [6, 2, 8, 1, 7, 3, 5, 4]
        index = partition(items, 0, 7, Steps())
        self.assertEqual(items[index], 4)
        self.assertTrue(all(value <= 4 for value in items[:index]))
        self.assertTrue(all(value >= 4 for value in items[index + 1:]))

    def test_partition_with_repeated_values(self):
        rng = random.Random(1)
        for _ in range(200):
            items = [rng.randrange(5) for _ in range(rng.randrange(1, 12))]
            index = partition(items, 0, len(items) - 1, Steps())
            pivot = items[index]
            self.assertTrue(all(value <= pivot for value in items[:index]))
            self.assertTrue(all(value >= pivot for value in items[index + 1:]))

    def test_both_quicksorts_sort(self):
        rng = random.Random(2)
        for sort in (quicksort, quicksort_median):
            for _ in range(100):
                items = [rng.randrange(20) for _ in range(rng.randrange(0, 40))]
                expected = sorted(items)
                sort(items, 0, len(items) - 1, Steps())
                self.assertEqual(items, expected)

    def test_sorted_input_is_the_worst_case(self):
        steps = Steps()
        quicksort(make_input("sorted", 100), 0, 99, steps)
        self.assertGreater(steps.comparisons, 100 * 99 // 2)

    def test_median_of_three_fixes_sorted_input(self):
        steps = Steps()
        quicksort_median(make_input("sorted", 400), 0, 399, steps)
        self.assertLess(steps.comparisons, 5_000)

    def test_quickselect_matches_sorted(self):
        rng = random.Random(3)
        for _ in range(100):
            items = [rng.randrange(30) for _ in range(rng.randrange(1, 40))]
            k = rng.randrange(len(items))
            expected = sorted(items)[k]
            self.assertEqual(quickselect(list(items), k, 0, len(items) - 1, Steps()), expected)

    def test_duplicate_checks_agree(self):
        self.assertTrue(has_duplicate_sorted([3, 1, 4, 1, 5])[0])
        self.assertFalse(has_duplicate_sorted([3, 1, 4, 2, 5])[0])
        self.assertTrue(has_duplicate_nested([3, 1, 4, 1, 5])[0])


if __name__ == "__main__":
    unittest.main()
