"""Post 4: a tiny hash table on a list of buckets, measured in steps."""
import timeit


def pair_search(pairs, key):
    steps = 0
    for stored_key, value in pairs:
        steps += 1
        if stored_key == key:
            return value, steps
    return None, steps


def letter_sum_hash(key, size):
    return sum(ord(ch) for ch in key) % size


def spread_hash(key, size):
    number = 0
    for ch in key:
        number = number * 31 + ord(ch)
    return number % size


def constant_hash(key, size):
    return 0


class HashTable:
    def __init__(self, size=8, hash_fn=spread_hash, max_load=0.7):
        self.buckets = [[] for _ in range(size)]
        self.count = 0
        self.hash_fn = hash_fn
        self.max_load = max_load
        self.resizes = []

    def load_factor(self):
        return self.count / len(self.buckets)

    def longest_chain(self):
        return max(len(bucket) for bucket in self.buckets)

    def get(self, key):
        bucket = self.buckets[self.hash_fn(key, len(self.buckets))]
        steps = 1
        for stored_key, value in bucket:
            steps += 1
            if stored_key == key:
                return value, steps
        return None, steps

    def put(self, key, value):
        bucket = self.buckets[self.hash_fn(key, len(self.buckets))]
        steps = 1
        for position, (stored_key, _) in enumerate(bucket):
            steps += 1
            if stored_key == key:
                bucket[position] = (key, value)
                return steps
        bucket.append((key, value))
        self.count += 1
        steps += 1
        if self.load_factor() > self.max_load:
            steps += self._grow()
        return steps

    def _grow(self):
        old = self.buckets
        self.resizes.append((self.count, len(old), len(old) * 2))
        self.buckets = [[] for _ in range(len(old) * 2)]
        moved = 0
        for bucket in old:
            for key, value in bucket:
                self.buckets[self.hash_fn(key, len(self.buckets))].append((key, value))
                moved += 1
        return moved

    def delete(self, key):
        bucket = self.buckets[self.hash_fn(key, len(self.buckets))]
        steps = 1
        for position, (stored_key, _) in enumerate(bucket):
            steps += 1
            if stored_key == key:
                del bucket[position]
                self.count -= 1
                return True, steps
        return False, steps


def is_subset_nested(small, large):
    steps = 0
    for item in small:
        found = False
        for other in large:
            steps += 1
            if item == other:
                found = True
                break
        if not found:
            return False, steps
    return True, steps


def is_subset_with_set(small, large):
    seen = set(large)
    steps = len(large)
    for item in small:
        steps += 1
        if item not in seen:
            return False, steps
    return True, steps


def count_words(words):
    counts = {}
    for word in words:
        counts[word] = counts.get(word, 0) + 1
    return counts


def build(count, hash_fn=spread_hash):
    table = HashTable(hash_fn=hash_fn)
    for number in range(count):
        table.put(f"user{number}", number)
    return table


def average_steps(table, keys):
    return sum(table.get(key)[1] for key in keys) / len(keys)


def main():
    tiny = HashTable(size=10, hash_fn=letter_sum_hash)
    for word, synonym in [("bad", "evil"), ("cab", "taxi"), ("ace", "star"), ("dab", "pat")]:
        tiny.put(word, synonym)
    print("tiny table, 10 buckets, hash = sum of letter codes % 10")
    for index, bucket in enumerate(tiny.buckets):
        if bucket:
            print(f"  bucket {index}: {bucket}")
    print(f"  get('dab') -> {tiny.get('dab')}")

    growing = build(100)
    print("\nresizes while adding 100 keys (start: 8 buckets, grow when load factor > 0.7)")
    for count, old, new in growing.resizes:
        print(f"  key #{count}: {old} -> {new} buckets")
    print(f"  final: {growing.count} keys, {len(growing.buckets)} buckets, load factor {growing.load_factor():.2f}")

    sizes = [100, 10_000, 1_000_000]
    print(f"\n{'lookup steps for N =':<38}" + "".join(f"{n:>12,}" for n in sizes))
    pair_row, missing_row, present_row, load_row, chain_row = [], [], [], [], []
    for n in sizes:
        pairs = [(f"user{i}", i) for i in range(n)]
        table = build(n)
        keys = [f"user{i}" for i in range(n)]
        pair_row.append(f"{pair_search(pairs, 'nobody')[1]:,}")
        missing_row.append(f"{average_steps(table, [f'ghost{i}' for i in range(1_000)]):.2f}")
        present_row.append(f"{average_steps(table, keys):.2f}")
        load_row.append(f"{table.load_factor():.2f}")
        chain_row.append(f"{table.longest_chain()}")
    for label, row in [
        ("pair list, key missing", pair_row),
        ("hash table, key missing (avg)", missing_row),
        ("hash table, key present (avg)", present_row),
        ("hash table load factor", load_row),
        ("hash table longest chain", chain_row),
    ]:
        print(f"{label:<38}" + "".join(f"{c:>12}" for c in row))

    print("\nsame 2,000 keys, only the hash function changes")
    print(f"{'hash function':<20}{'longest chain':>15}{'avg steps':>12}")
    keys = [f"user{i}" for i in range(2_000)]
    for name, fn in [("spread", spread_hash), ("letter sum", letter_sum_hash), ("constant", constant_hash)]:
        table = build(2_000, fn)
        print(f"{name:<20}{table.longest_chain():>15,}{average_steps(table, keys):>12.1f}")

    print(f"\n{'subset check, steps, M = N/10':<30}" + "".join(f"{n:>12,}" for n in [100, 1_000, 10_000]))
    nested_row, set_row = [], []
    for n in [100, 1_000, 10_000]:
        large = list(range(n))
        small = large[-n // 10:]
        nested_row.append(f"{is_subset_nested(small, large)[1]:,}")
        set_row.append(f"{is_subset_with_set(small, large)[1]:,}")
    print(f"{'nested loops':<30}" + "".join(f"{c:>12}" for c in nested_row))
    print(f"{'set built once':<30}" + "".join(f"{c:>12}" for c in set_row))

    as_list = list(range(100_000))
    as_set = set(as_list)
    list_ms = timeit.timeit(lambda: -1 in as_list, number=200) * 1000
    set_ms = timeit.timeit(lambda: -1 in as_set, number=200) * 1000
    print(f"\n200 lookups of a missing value among 100,000: list {list_ms:.1f} ms, set {set_ms:.3f} ms")


if __name__ == "__main__":
    main()
