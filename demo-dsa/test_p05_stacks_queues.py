import unittest
from collections import deque

from p05_stacks_queues import (
    ListQueue,
    Queue,
    Stack,
    check_brackets,
    deque_dequeue_steps,
    list_dequeue_steps,
    print_jobs,
    push_steps,
    pop_steps,
)


class StackTest(unittest.TestCase):
    def test_last_in_first_out(self):
        stack = Stack()
        for value in [5, 3, 0]:
            stack.push(value)
        self.assertEqual(stack.peek(), 0)
        self.assertEqual([stack.pop(), stack.pop(), stack.pop()], [0, 3, 5])
        self.assertTrue(stack.is_empty())

    def test_pop_on_empty_raises(self):
        with self.assertRaises(IndexError):
            Stack().pop()


class BracketTest(unittest.TestCase):
    def test_valid_and_the_three_errors(self):
        self.assertEqual(check_brackets("f(a[0], {k: (1, 2)})"), "ok")
        self.assertEqual(check_brackets("f(a[0)]"), "wrong closer ) at 5")
        self.assertEqual(check_brackets("total = (a + b))"), "extra ) at 15")
        self.assertEqual(check_brackets("print((1 + 2)"), "opener never closed")


class QueueTest(unittest.TestCase):
    def test_first_in_first_out_on_both_storages(self):
        for make in (ListQueue, Queue):
            queue = make()
            for value in [5, 9, 100]:
                queue.enqueue(value)
            self.assertEqual(queue.peek(), 5)
            self.assertEqual([queue.dequeue(), queue.dequeue()], [5, 9])
            self.assertEqual(queue.peek(), 100)

    def test_print_jobs_keep_arrival_order(self):
        docs = ["a", "b", "c"]
        self.assertEqual(print_jobs(ListQueue(), docs), docs)
        self.assertEqual(print_jobs(Queue(), docs), docs)

    def test_step_counts(self):
        self.assertEqual(push_steps([1, 2, 3]), 1)
        self.assertEqual(pop_steps([1, 2, 3]), 1)
        self.assertEqual(list_dequeue_steps(list(range(100))), 100)
        self.assertEqual(deque_dequeue_steps(deque(range(100))), 1)


if __name__ == "__main__":
    unittest.main()
