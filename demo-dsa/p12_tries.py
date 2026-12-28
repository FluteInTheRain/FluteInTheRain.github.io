"""Post 12: tries, storing words letter by letter for prefix search, measured in steps."""

from random import Random
from timeit import timeit

END = "*"


class TrieNode:
    def __init__(self):
        self.children = {}


class Trie:
    def __init__(self):
        self.root = TrieNode()
        self.steps = 0
        self.visited = 0

    def search(self, text):
        node = self.root
        self.steps = 0
        for char in text:
            self.steps += 1
            if char not in node.children:
                return None
            node = node.children[char]
        return node

    def has_word(self, word):
        node = self.search(word)
        return node is not None and END in node.children

    def insert(self, word):
        node = self.root
        self.steps = 0
        for char in word:
            self.steps += 1
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]
        node.children[END] = None
        self.steps += 1

    def collect_all_words(self, node, prefix, words):
        for key, child in node.children.items():
            self.visited += 1
            if key == END:
                words.append(prefix)
            else:
                self.collect_all_words(child, prefix + key, words)
        return words

    def autocomplete(self, prefix):
        node = self.search(prefix)
        if node is None:
            return []
        self.visited = 0
        return sorted(self.collect_all_words(node, prefix, []))

    def count_nodes(self):
        total = 0
        pending = [self.root]
        while pending:
            node = pending.pop()
            for key, child in node.children.items():
                if key != END:
                    total += 1
                    pending.append(child)
        return total


def make_words(count, seed=7):
    rng = Random(seed)
    syllables = [c + v for c in "bcdfghklmnprstvz" for v in "aeiou"]
    words = set()
    while len(words) < count:
        parts = (rng.choice(syllables) for _ in range(rng.randint(2, 4)))
        words.add("".join(parts))
    return sorted(words)


def build_trie(words):
    trie = Trie()
    for word in words:
        trie.insert(word)
    return trie


def scan_prefix(words, prefix):
    steps = 0
    matches = []
    for word in words:
        steps += 1
        if word.startswith(prefix):
            matches.append(word)
    return matches, steps


def sorted_start_steps(words, prefix):
    low, high, steps = 0, len(words), 0
    while low < high:
        steps += 1
        middle = (low + high) // 2
        if words[middle] < prefix:
            low = middle + 1
        else:
            high = middle
    return low, steps


def sorted_search_steps(words, target):
    start, steps = sorted_start_steps(words, target)
    steps += 1
    return start < len(words) and words[start] == target, steps


def micros(action, repeats):
    return timeit(action, number=repeats) / repeats * 1_000_000


def main():
    small_words = ["cat", "car", "cart", "cake", "dog", "door"]
    small = build_trie(small_words)
    print(f"6 words, {sum(map(len, small_words))} letters -> {small.count_nodes()} nodes")
    small.search("car")
    print(f"search car -> steps {small.steps}, is a word: {small.has_word('car')}")
    print(f"search ca  -> is a word: {small.has_word('ca')}")
    small.search("cargo")
    print(f"search cargo -> steps {small.steps}, found: {small.has_word('cargo')}")
    small.insert("cab")
    print(f"insert cab -> steps {small.steps}")
    print(f"autocomplete(ca) = {small.autocomplete('ca')}, nodes visited {small.visited}")

    sizes = [1_000, 10_000, 100_000]
    data = {}
    for n in sizes:
        words = make_words(n)
        word = next(w for w in words[n // 2:] if len(w) == 6)
        data[n] = (words, word, build_trie(words), set(words))

    print()
    print(f"{'steps for N words =':<34}" + "".join(f"{n:>10,}" for n in sizes))
    rows = []
    rows.append(("exact word: set", lambda n: 1))
    rows.append(("exact word: sorted list", lambda n: sorted_search_steps(data[n][0], data[n][1])[1]))

    def trie_exact(n):
        data[n][2].search(data[n][1])
        return data[n][2].steps

    def trie_prefix(n):
        data[n][2].search("ba")
        return data[n][2].steps

    rows.append(("exact word: trie (6 letters)", trie_exact))
    rows.append(("prefix ba: scan every word", lambda n: scan_prefix(data[n][0], "ba")[1]))
    rows.append(("prefix ba: sorted list start", lambda n: sorted_start_steps(data[n][0], "ba")[1]))
    rows.append(("prefix ba: trie reaches node", trie_prefix))
    for name, run in rows:
        print(f"{name:<34}" + "".join(f"{run(n):>10,}" for n in sizes))

    print()
    print(f"{'words starting with ba':<34}" + "".join(f"{len(scan_prefix(data[n][0], 'ba')[0]):>10,}" for n in sizes))
    visits = []
    for n in sizes:
        data[n][2].autocomplete("ba")
        visits.append(data[n][2].visited)
    print(f"{'trie nodes visited collecting':<34}" + "".join(f"{v:>10,}" for v in visits))
    print(f"{'trie nodes built':<34}" + "".join(f"{data[n][2].count_nodes():>10,}" for n in sizes))
    print(f"{'letters in all words':<34}" + "".join(f"{sum(map(len, data[n][0])):>10,}" for n in sizes))

    print()
    print(f"{'microseconds, find prefix ba':<34}" + "".join(f"{n:>10,}" for n in sizes))
    scans, tries = [], []
    for n in sizes:
        words, _, trie, _ = data[n]
        scans.append(micros(lambda: scan_prefix(words, "ba"), max(3, 3000 // (n // 1000))))
        tries.append(micros(lambda: trie.search("ba"), 20000))
    print(f"{'scan every word':<34}" + "".join(f"{t:>10.2f}" for t in scans))
    print(f"{'trie search':<34}" + "".join(f"{t:>10.2f}" for t in tries))


if __name__ == "__main__":
    main()
