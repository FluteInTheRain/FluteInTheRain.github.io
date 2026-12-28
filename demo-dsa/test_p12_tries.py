import unittest

from p12_tries import (
    END,
    Trie,
    build_trie,
    make_words,
    scan_prefix,
    sorted_search_steps,
    sorted_start_steps,
)


class TrieTest(unittest.TestCase):
    def setUp(self):
        self.trie = build_trie(["cat", "car", "cart", "cake", "dog", "door"])

    def test_search_costs_one_step_per_letter(self):
        self.assertIsNotNone(self.trie.search("cart"))
        self.assertEqual(self.trie.steps, 4)

    def test_missing_letter_stops_early(self):
        self.assertIsNone(self.trie.search("cargo"))
        self.assertEqual(self.trie.steps, 4)

    def test_prefix_is_not_a_word_without_the_marker(self):
        self.assertIsNotNone(self.trie.search("ca"))
        self.assertFalse(self.trie.has_word("ca"))
        self.assertTrue(self.trie.has_word("car"))
        self.assertTrue(self.trie.has_word("cart"))

    def test_insert_costs_letters_plus_marker(self):
        self.trie.insert("cab")
        self.assertEqual(self.trie.steps, 4)
        self.assertTrue(self.trie.has_word("cab"))

    def test_insert_shares_the_prefix_nodes(self):
        before = self.trie.count_nodes()
        self.trie.insert("cab")
        self.assertEqual(self.trie.count_nodes(), before + 1)

    def test_word_marker_key(self):
        node = self.trie.search("dog")
        self.assertIn(END, node.children)

    def test_autocomplete(self):
        self.assertEqual(self.trie.autocomplete("ca"), ["cake", "car", "cart", "cat"])
        self.assertEqual(self.trie.autocomplete("do"), ["dog", "door"])
        self.assertEqual(self.trie.autocomplete("x"), [])

    def test_autocomplete_does_not_leak_between_calls(self):
        self.trie.autocomplete("ca")
        self.assertEqual(self.trie.autocomplete("dog"), ["dog"])


class HelpersTest(unittest.TestCase):
    def test_make_words_is_sorted_unique_and_repeatable(self):
        words = make_words(500)
        self.assertEqual(len(words), 500)
        self.assertEqual(words, sorted(set(words)))
        self.assertEqual(words, make_words(500))

    def test_scan_prefix_reads_every_word(self):
        words = make_words(300)
        matches, steps = scan_prefix(words, "ba")
        self.assertEqual(steps, 300)
        self.assertTrue(all(w.startswith("ba") for w in matches))

    def test_sorted_start_finds_first_match(self):
        words = make_words(300)
        start, _ = sorted_start_steps(words, "ba")
        matches, _ = scan_prefix(words, "ba")
        self.assertEqual(words[start], matches[0])

    def test_sorted_search_finds_and_misses(self):
        words = make_words(300)
        self.assertTrue(sorted_search_steps(words, words[40])[0])
        self.assertFalse(sorted_search_steps(words, "zzzzzzzz")[0])


if __name__ == "__main__":
    unittest.main()
