import random
import unittest

from p17_top_k import top_k, top_k_sorted, top_words


class TopKTest(unittest.TestCase):
    def test_known_answer(self):
        self.assertEqual(top_k([5, 1, 9, 3, 7], 3), [9, 7, 5])

    def test_equal_numbers_each_count(self):
        self.assertEqual(top_k([4, 4, 1], 2), [4, 4])

    def test_edges(self):
        self.assertEqual(top_k([], 3), [])
        self.assertEqual(top_k([2, 1], 5), [2, 1])
        self.assertEqual(top_k([2, 1], 0), [])

    def test_agrees_with_sorting(self):
        rng = random.Random(17)
        for _ in range(200):
            numbers = [rng.randint(-9, 9) for _ in range(rng.randint(0, 12))]
            k = rng.randint(0, 6)
            self.assertEqual(top_k(numbers, k), top_k_sorted(numbers, k))


class TopWordsTest(unittest.TestCase):
    def test_most_frequent_first(self):
        self.assertEqual(top_words(["a", "b", "a", "c", "b", "a"], 2), ["a", "b"])

    def test_fewer_words_than_k(self):
        self.assertEqual(top_words(["a"], 3), ["a"])


if __name__ == "__main__":
    unittest.main()
