import random
import unittest

from p19_fewest_notes import fewest_notes, fewest_notes_slow, largest_first, notes_used


class FewestNotesTest(unittest.TestCase):
    def test_largest_first_can_be_wrong(self):
        self.assertEqual(largest_first([1, 3, 4], 6), 3)
        self.assertEqual(fewest_notes([1, 3, 4], 6), 2)

    def test_edges(self):
        self.assertEqual(fewest_notes([2, 5], 0), 0)
        self.assertIsNone(fewest_notes([2], 3))
        self.assertIsNone(fewest_notes([], 1))

    def test_agrees_with_slow_version(self):
        rng = random.Random(19)
        for _ in range(200):
            notes = rng.sample(range(1, 8), rng.randint(1, 3))
            amount = rng.randint(0, 12)
            self.assertEqual(fewest_notes(notes, amount), fewest_notes_slow(notes, amount))


class NotesUsedTest(unittest.TestCase):
    def test_known_answer(self):
        self.assertEqual(notes_used([1, 3, 4], 6), [3, 3])
        self.assertEqual(notes_used([2], 0), [])
        self.assertIsNone(notes_used([2], 3))

    def test_notes_add_up_and_are_fewest(self):
        rng = random.Random(20)
        for _ in range(200):
            notes = rng.sample(range(1, 8), rng.randint(1, 3))
            amount = rng.randint(0, 12)
            used = notes_used(notes, amount)
            if used is None:
                self.assertIsNone(fewest_notes(notes, amount))
            else:
                self.assertEqual(sum(used), amount)
                self.assertEqual(len(used), fewest_notes(notes, amount))


if __name__ == "__main__":
    unittest.main()
