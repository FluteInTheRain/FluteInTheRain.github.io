import unittest

from p01_arrays import binary_search, delete_at, insert_at, linear_search, ordered_insert, set_insert


class ArrayStepsTest(unittest.TestCase):
    def test_linear_search_checks_every_cell_when_missing(self):
        self.assertEqual(linear_search([3, 17, 75, 80, 202], 22), (None, 5))

    def test_insert_and_delete_at_start_shift_everything(self):
        items = [1, 2, 3, 4]
        self.assertEqual(insert_at(items, 0, 0), 5)
        self.assertEqual(delete_at(items, 0), 5)
        self.assertEqual(items, [1, 2, 3, 4])

    def test_set_refuses_a_duplicate_after_searching(self):
        items = [1, 2, 3]
        self.assertEqual(set_insert(items, 2), (False, 2))
        self.assertEqual(set_insert(items, 9), (True, 4))

    def test_ordered_insert_keeps_order(self):
        items = [3, 17, 80, 202]
        self.assertEqual(ordered_insert(items, 75), (2, 6))
        self.assertEqual(items, [3, 17, 75, 80, 202])

    def test_binary_search_halves(self):
        items = list(range(100))
        self.assertEqual(binary_search(items, 67)[0], 67)
        self.assertEqual(binary_search(items, 1_000), (None, 7))


if __name__ == "__main__":
    unittest.main()
