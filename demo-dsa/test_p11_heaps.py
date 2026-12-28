import heapq
import random
import unittest

from p11_heaps import (array_delete_top, array_insert, heap_delete_top, heap_insert, left, parent, right,
                       triage_order)


def is_max_heap(heap):
    return all(heap[parent(i)] >= heap[i] for i in range(1, len(heap)))


class HeapTest(unittest.TestCase):
    def test_index_math(self):
        self.assertEqual((left(4), right(4), parent(4)), (9, 10, 1))
        self.assertEqual((parent(9), parent(10)), (4, 4))

    def test_insert_trickles_up(self):
        heap = [9, 7, 6, 3, 5, 2, 4]
        heap_insert(heap, 8)
        self.assertEqual(heap, [9, 8, 6, 7, 5, 2, 4, 3])

    def test_delete_trickles_down(self):
        heap = [9, 8, 6, 7, 5, 2, 4, 3]
        self.assertEqual(heap_delete_top(heap)[0], 9)
        self.assertEqual(heap, [8, 7, 6, 3, 5, 2, 4])

    def test_delete_from_a_one_item_heap(self):
        heap = [5]
        self.assertEqual(heap_delete_top(heap), (5, 1))
        self.assertEqual(heap, [])

    def test_random_inserts_and_deletes_keep_the_condition(self):
        rng = random.Random(7)
        heap, kept = [], []
        for _ in range(500):
            value = rng.randint(0, 1000)
            heap_insert(heap, value)
            kept.append(value)
            self.assertTrue(is_max_heap(heap))
        for expected in sorted(kept, reverse=True):
            top, _ = heap_delete_top(heap)
            self.assertEqual(top, expected)
            self.assertTrue(is_max_heap(heap))

    def test_new_top_priority_costs_one_write_plus_two_per_level(self):
        heap = list(range(100, 0, -1))
        self.assertEqual(heap_insert(heap, 101), 1 + 2 * 6)

    def test_ordered_array_insert_scans_everything_for_a_new_top(self):
        items = list(range(1, 101))
        self.assertEqual(array_insert(items, 101), 101)
        self.assertEqual(array_delete_top(items), (101, 1))

    def test_triage_serves_the_most_severe_first(self):
        order = triage_order([("a", 3), ("b", 9), ("c", 5)])
        self.assertEqual(order, [("b", 9), ("c", 5), ("a", 3)])

    def test_heapq_is_a_min_heap(self):
        heap = []
        for value in (5, 2, 8):
            heapq.heappush(heap, value)
        self.assertEqual(heap[0], 2)


if __name__ == "__main__":
    unittest.main()
