import random
import unittest

from p18_islands import count_islands, largest_island


def island_sizes(grid):
    """Slow check: give every land square a label and merge neighbours until nothing changes."""
    label = {(r, c): (r, c) for r, line in enumerate(grid) for c, char in enumerate(line) if char == "#"}
    changed = True
    while changed:
        changed = False
        for r, c in label:
            for near in ((r + 1, c), (r, c + 1)):
                if near in label and label[near] != label[r, c]:
                    label[near] = label[r, c] = min(label[near], label[r, c])
                    changed = True
    names = list(label.values())
    return [names.count(name) for name in set(names)]


class IslandTest(unittest.TestCase):
    def test_known_map(self):
        grid = ["##..", "#..#", "..##"]
        self.assertEqual(count_islands(grid), 2)
        self.assertEqual(largest_island(grid), 3)

    def test_corners_do_not_touch(self):
        self.assertEqual(count_islands(["#.", ".#"]), 2)

    def test_edges(self):
        self.assertEqual(count_islands([]), 0)
        self.assertEqual(count_islands(["..", ".."]), 0)
        self.assertEqual(largest_island(["..", ".."]), 0)

    def test_one_big_island_needs_no_recursion(self):
        self.assertEqual(count_islands(["#" * 200] * 200), 1)

    def test_agrees_with_slow_check(self):
        rng = random.Random(18)
        for _ in range(200):
            width = rng.randint(1, 5)
            grid = ["".join(rng.choice("#.") for _ in range(width)) for _ in range(rng.randint(1, 5))]
            sizes = island_sizes(grid)
            self.assertEqual(count_islands(grid), len(sizes))
            self.assertEqual(largest_island(grid), max(sizes, default=0))


if __name__ == "__main__":
    unittest.main()
