import sys
import unittest

from p10_bst import BinarySearchTree, ordered_array_insert_steps, shape, tree_from

KEYS = [50, 25, 75, 10, 35, 60, 90, 30, 40, 65, 32]


class BinarySearchTreeTest(unittest.TestCase):
    def setUp(self):
        self.tree = tree_from(KEYS)

    def test_search_counts_the_nodes_visited(self):
        self.assertIsNotNone(self.tree.search(32))
        self.assertEqual(self.tree.steps, 5)
        self.assertIsNone(self.tree.search(33))
        self.assertEqual(self.tree.steps, 5)

    def test_insert_attaches_a_leaf_and_refuses_duplicates(self):
        self.assertTrue(self.tree.insert(70))
        self.assertEqual(self.tree.steps, 5)
        self.assertFalse(self.tree.insert(70))
        self.assertEqual(self.tree.in_order(), sorted(KEYS + [70]))

    def test_sorted_input_makes_one_long_branch(self):
        self.assertEqual(tree_from(range(50)).levels(), 50)
        self.assertLess(tree_from(KEYS).levels(), 7)

    def test_in_order_on_a_very_long_branch_hits_the_recursion_limit(self):
        long_branch = tree_from(range(sys.getrecursionlimit() + 100))
        with self.assertRaises(RecursionError):
            long_branch.in_order()

    def test_delete_a_leaf(self):
        self.tree.delete(10)
        self.assertEqual(self.tree.steps, 3)
        self.assertEqual(self.tree.in_order(), sorted(set(KEYS) - {10}))

    def test_delete_a_node_with_one_child(self):
        self.tree.delete(60)
        self.assertEqual(self.tree.search(65).value, 65)
        self.assertEqual(self.tree.in_order(), sorted(set(KEYS) - {60}))

    def test_delete_a_node_with_two_children_uses_the_successor(self):
        self.tree.delete(25)
        self.assertEqual(self.tree.root.left.value, 30)
        self.assertEqual(shape(self.tree.root.left), "30(10 35(32 40))")
        self.assertEqual(self.tree.in_order(), sorted(set(KEYS) - {25}))

    def test_delete_missing_value_changes_nothing(self):
        self.tree.delete(99)
        self.assertEqual(self.tree.in_order(), sorted(KEYS))

    def test_in_order_visits_every_node_once(self):
        self.assertEqual(self.tree.in_order(), sorted(KEYS))
        self.assertEqual(self.tree.steps, len(KEYS))

    def test_empty_tree(self):
        empty = BinarySearchTree()
        self.assertIsNone(empty.search(1))
        self.assertEqual(empty.in_order(), [])
        self.assertEqual(empty.levels(), 0)

    def test_ordered_array_insert_in_the_middle_costs_n_plus_two(self):
        items = list(range(0, 20, 2))
        n = len(items)
        self.assertEqual(ordered_array_insert_steps(items, 9), n + 2)
        self.assertEqual(items, [0, 2, 4, 6, 8, 9, 10, 12, 14, 16, 18])


if __name__ == "__main__":
    unittest.main()
