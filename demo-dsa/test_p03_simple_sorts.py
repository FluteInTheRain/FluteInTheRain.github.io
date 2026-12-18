import unittest

from p03_simple_sorts import (
    bubble_sort,
    has_duplicate_indexed,
    has_duplicate_nested,
    insertion_sort,
    make_input,
    selection_sort,
)


class SimpleSortsTest(unittest.TestCase):
    def test_all_three_sort(self):
        for sort in (bubble_sort, selection_sort, insertion_sort):
            for shape in ("sorted", "nearly sorted", "random", "reversed"):
                items = make_input(shape, 200)
                sort(items)
                self.assertEqual(items, list(range(200)))

    def test_bubble_sort_on_five_reversed_items(self):
        self.assertEqual(bubble_sort([5, 4, 3, 2, 1]), (10, 10))

    def test_selection_sort_swaps_at_most_n_minus_one(self):
        comparisons, swaps = selection_sort(make_input("reversed", 100))
        self.assertEqual(comparisons, 99 * 100 // 2)
        self.assertLessEqual(swaps, 99)

    def test_insertion_sort_best_case_is_one_comparison_per_pass(self):
        self.assertEqual(insertion_sort(list(range(100))), (99, 0))

    def test_duplicate_checks_agree(self):
        data = [3, 1, 4, 1, 5]
        self.assertEqual(has_duplicate_nested(data)[0], True)
        self.assertEqual(has_duplicate_indexed(data, 6)[0], True)
        self.assertEqual(has_duplicate_indexed([0, 1, 2], 3), (False, 3))
        self.assertEqual(has_duplicate_nested([0, 1, 2]), (False, 3))


if __name__ == "__main__":
    unittest.main()
