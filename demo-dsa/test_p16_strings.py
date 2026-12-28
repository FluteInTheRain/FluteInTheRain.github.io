import random
import unittest

from p16_strings import longest_unique, longest_unique_slow, longest_with_kinds


class WindowTest(unittest.TestCase):
    def test_known_texts(self):
        self.assertEqual(longest_unique(""), 0)
        self.assertEqual(longest_unique("abcabcbb"), 3)

    def test_left_edge_never_moves_back(self):
        self.assertEqual(longest_unique("abba"), 2)

    def test_agrees_with_slow_version(self):
        rng = random.Random(16)
        for _ in range(200):
            text = "".join(rng.choice("abcde") for _ in range(rng.randint(0, 10)))
            self.assertEqual(longest_unique(text), longest_unique_slow(text))


class KindsTest(unittest.TestCase):
    def test_known_texts(self):
        self.assertEqual(longest_with_kinds("", 2), 0)
        self.assertEqual(longest_with_kinds("aabbbc", 2), 5)
        self.assertEqual(longest_with_kinds("abcabc", 2), 2)

    def test_agrees_with_trying_every_range(self):
        rng = random.Random(19)
        for _ in range(200):
            text = "".join(rng.choice("abcd") for _ in range(rng.randint(0, 9)))
            sizes = [end - start for start in range(len(text)) for end in range(start + 1, len(text) + 1)
                     if len(set(text[start:end])) <= 2]
            self.assertEqual(longest_with_kinds(text, 2), max(sizes, default=0))


if __name__ == "__main__":
    unittest.main()
