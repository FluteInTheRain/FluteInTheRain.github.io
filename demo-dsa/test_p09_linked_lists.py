import unittest

from p09_linked_lists import (
    DoublyLinkedList,
    LinkedList,
    LinkedQueue,
    array_delete_front_steps,
    array_insert_front_steps,
)


class LinkedListTest(unittest.TestCase):
    def setUp(self):
        self.linked = LinkedList.from_values(["ant", "bee", "cat", "dog"])

    def test_read_walks_from_the_head(self):
        self.assertEqual(self.linked.read(2), "cat")
        self.assertEqual(self.linked.steps, 3)

    def test_read_past_the_end_raises(self):
        with self.assertRaises(IndexError):
            self.linked.read(4)

    def test_index_of_found_and_missing(self):
        self.assertEqual(self.linked.index_of("dog"), 3)
        self.assertEqual(self.linked.steps, 4)
        self.assertIsNone(self.linked.index_of("emu"))
        self.assertEqual(self.linked.steps, 4)

    def test_insert_at_front_is_one_step(self):
        self.linked.insert_at_index(0, "eel")
        self.assertEqual(self.linked.to_list(), ["eel", "ant", "bee", "cat", "dog"])
        self.assertEqual(self.linked.steps, 1)

    def test_insert_in_the_middle_and_at_the_end(self):
        self.linked.insert_at_index(2, "eel")
        self.assertEqual(self.linked.to_list(), ["ant", "bee", "eel", "cat", "dog"])
        self.assertEqual(self.linked.steps, 3)
        self.linked.insert_at_index(5, "fox")
        self.assertEqual(self.linked.to_list()[-1], "fox")
        self.assertEqual(self.linked.steps, 6)

    def test_delete_front_and_middle(self):
        self.linked.delete_at_index(0)
        self.assertEqual(self.linked.to_list(), ["bee", "cat", "dog"])
        self.assertEqual(self.linked.steps, 1)
        self.linked.delete_at_index(1)
        self.assertEqual(self.linked.to_list(), ["bee", "dog"])
        self.assertEqual(self.linked.steps, 2)


class ArrayStepsTest(unittest.TestCase):
    def test_front_operations_cost_n(self):
        self.assertEqual(array_insert_front_steps(list(range(100))), 101)
        self.assertEqual(array_delete_front_steps(list(range(100))), 100)


class DoublyLinkedListTest(unittest.TestCase):
    def test_insert_at_end_keeps_both_links(self):
        doubly = DoublyLinkedList()
        for value in [1, 2, 3]:
            doubly.insert_at_end(value)
            self.assertEqual(doubly.steps, 1)
        self.assertEqual(doubly.to_list(), [1, 2, 3])
        self.assertIs(doubly.last_node.previous_node.next_node, doubly.last_node)

    def test_remove_from_front_until_empty(self):
        doubly = DoublyLinkedList()
        for value in [1, 2]:
            doubly.insert_at_end(value)
        self.assertEqual(doubly.remove_from_front(), 1)
        self.assertIsNone(doubly.first_node.previous_node)
        self.assertEqual(doubly.remove_from_front(), 2)
        self.assertTrue(doubly.is_empty())
        self.assertIsNone(doubly.last_node)

    def test_reusable_after_emptying(self):
        doubly = DoublyLinkedList()
        doubly.insert_at_end(1)
        doubly.remove_from_front()
        doubly.insert_at_end(2)
        self.assertEqual(doubly.to_list(), [2])


class LinkedQueueTest(unittest.TestCase):
    def test_first_in_first_out(self):
        queue = LinkedQueue()
        for value in ["a", "b", "c"]:
            queue.enqueue(value)
        self.assertEqual([queue.dequeue() for _ in range(3)], ["a", "b", "c"])
        self.assertTrue(queue.is_empty())


if __name__ == "__main__":
    unittest.main()
