import unittest

from p04_hash_tables import (
    HashTable,
    constant_hash,
    count_words,
    is_subset_nested,
    is_subset_with_set,
    letter_sum_hash,
    pair_search,
    spread_hash,
)


class HashTableTest(unittest.TestCase):
    def test_pair_search_scans_every_pair_when_missing(self):
        self.assertEqual(pair_search([("a", 1), ("b", 2), ("c", 3)], "z"), (None, 3))

    def test_hash_is_deterministic_and_in_range(self):
        for fn in (letter_sum_hash, spread_hash, constant_hash):
            self.assertEqual(fn("bad", 10), fn("bad", 10))
            self.assertTrue(0 <= fn("bad", 10) < 10)

    def test_anagrams_collide_with_letter_sum(self):
        self.assertEqual(letter_sum_hash("bad", 10), letter_sum_hash("dab", 10))

    def test_chaining_keeps_both_colliding_keys(self):
        table = HashTable(size=10, hash_fn=letter_sum_hash)
        table.put("bad", "evil")
        table.put("dab", "pat")
        self.assertEqual(table.buckets[5], [("bad", "evil"), ("dab", "pat")])
        self.assertEqual(table.get("bad"), ("evil", 2))
        self.assertEqual(table.get("dab"), ("pat", 3))
        self.assertEqual(table.get("nope"), (None, 1))

    def test_put_overwrites_an_existing_key(self):
        table = HashTable()
        table.put("a", 1)
        table.put("a", 2)
        self.assertEqual(table.count, 1)
        self.assertEqual(table.get("a")[0], 2)

    def test_delete_removes_the_pair(self):
        table = HashTable()
        table.put("a", 1)
        self.assertEqual(table.delete("a")[0], True)
        self.assertEqual(table.delete("a")[0], False)
        self.assertEqual(table.count, 0)

    def test_grows_when_load_factor_passes_limit(self):
        table = HashTable(size=8)
        for number in range(6):
            table.put(f"k{number}", number)
        self.assertEqual(len(table.buckets), 16)
        self.assertEqual(table.resizes, [(6, 8, 16)])
        self.assertTrue(table.load_factor() <= 0.7)
        self.assertEqual(table.get("k3")[0], 3)

    def test_constant_hash_puts_everything_in_one_chain(self):
        table = HashTable(hash_fn=constant_hash)
        for number in range(50):
            table.put(f"k{number}", number)
        self.assertEqual(table.longest_chain(), 50)
        self.assertEqual(table.get("k49")[1], 51)


class SubsetTest(unittest.TestCase):
    def test_both_versions_agree(self):
        large = list(range(20))
        for small in ([3, 5, 19], [3, 5, 99], []):
            self.assertEqual(is_subset_nested(small, large)[0], is_subset_with_set(small, large)[0])

    def test_step_counts(self):
        large = list(range(100))
        small = large[-10:]
        self.assertEqual(is_subset_with_set(small, large), (True, 110))
        self.assertEqual(is_subset_nested(small, large), (True, sum(range(91, 101))))

    def test_count_words(self):
        self.assertEqual(count_words(["a", "b", "a"]), {"a": 2, "b": 1})


if __name__ == "__main__":
    unittest.main()
