import math
import random
from bisect import bisect_left, insort
from itertools import cycle
from time import perf_counter
from timeit import timeit


class TreeNode:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right


class BinarySearchTree:
    def __init__(self):
        self.root = None
        self.steps = 0

    def search(self, value):
        node = self.root
        self.steps = 0
        while node is not None:
            self.steps += 1
            if value == node.value:
                return node
            node = node.left if value < node.value else node.right
        return None

    def insert(self, value):
        self.steps = 0
        if self.root is None:
            self.root = TreeNode(value)
            self.steps = 1
            return True
        node = self.root
        while True:
            self.steps += 1
            if value == node.value:
                return False
            if value < node.value:
                if node.left is None:
                    node.left = TreeNode(value)
                    break
                node = node.left
            else:
                if node.right is None:
                    node.right = TreeNode(value)
                    break
                node = node.right
        self.steps += 1
        return True

    def delete(self, value):
        self.steps = 0
        self.root = self._delete(self.root, value)

    def _delete(self, node, value):
        if node is None:
            return None
        self.steps += 1
        if value < node.value:
            node.left = self._delete(node.left, value)
            return node
        if value > node.value:
            node.right = self._delete(node.right, value)
            return node
        if node.left is None:
            return node.right
        if node.right is None:
            return node.left
        node.right, node.value = self._remove_smallest(node.right)
        return node

    def _remove_smallest(self, node):
        self.steps += 1
        if node.left is None:
            return node.right, node.value
        node.left, smallest = self._remove_smallest(node.left)
        return node, smallest

    def in_order(self):
        self.steps = 0
        result = []
        self._visit(self.root, result)
        return result

    def _visit(self, node, result):
        if node is None:
            return
        self._visit(node.left, result)
        self.steps += 1
        result.append(node.value)
        self._visit(node.right, result)

    def levels(self):
        row = [self.root] if self.root else []
        count = 0
        while row:
            count += 1
            row = [child for node in row for child in (node.left, node.right) if child]
        return count


def shape(node):
    if node is None:
        return "-"
    if node.left is None and node.right is None:
        return str(node.value)
    return f"{node.value}({shape(node.left)} {shape(node.right)})"


def tree_from(values):
    tree = BinarySearchTree()
    for value in values:
        tree.insert(value)
    return tree


def ordered_array_insert_steps(items, value):
    place = 0
    steps = 0
    while place < len(items):
        steps += 1
        if items[place] > value:
            break
        place += 1
    steps += len(items) - place
    items.insert(place, value)
    return steps + 1


def average_search_steps(tree, keys, tries, rng):
    picked = rng.sample(keys, min(tries, len(keys)))
    total = 0
    for key in picked:
        tree.search(key)
        total += tree.steps
    return total / len(picked)


def micros(action, repeats):
    return timeit(action, number=repeats) / repeats * 1_000_000


def tree_cost_rows():
    sizes = (100, 10_000, 1_000_000)
    rng = random.Random(10)
    rows = {"levels": [], "bst": [], "binary": [], "array": [], "bst_insert": []}
    for n in sizes:
        keys = rng.sample(range(10 * n), n)
        tree = tree_from(keys)
        rows["levels"].append(tree.levels())
        rows["bst"].append(average_search_steps(tree, keys, 1000, rng))
        rows["binary"].append(math.ceil(math.log2(n + 1)))
        ordered = sorted(keys)
        rows["array"].append(ordered_array_insert_steps(ordered, ordered[n // 2] + 0.5))
        fresh = [rng.random() * 10 * n for _ in range(200)]
        total = 0
        for value in fresh:
            tree.insert(value)
            total += tree.steps
        rows["bst_insert"].append(total / len(fresh))
    return sizes, rows


def sorted_vs_shuffled_rows():
    sizes = (100, 1_000, 5_000)
    rng = random.Random(10)
    rows = []
    for n in sizes:
        keys = list(range(n))
        shuffled = keys[:]
        rng.shuffle(shuffled)
        row = []
        for order in (keys, shuffled):
            started = perf_counter()
            tree = tree_from(order)
            built = (perf_counter() - started) * 1000
            row.append((tree.levels(), average_search_steps(tree, keys, 100, rng), built))
        rows.append((n, row))
    return rows


def insert_delete_micros():
    sizes = (100, 10_000, 1_000_000)
    rng = random.Random(10)
    rows = {"array": [], "bst": []}
    for n in sizes:
        keys = rng.sample(range(10 * n), n)
        ordered = sorted(keys)
        tree = tree_from(keys)
        fresh = cycle([rng.random() * 10 * n for _ in range(200)])
        repeats = 2000 if n < 1_000_000 else 200

        def array_pair():
            value = next(fresh)
            insort(ordered, value)
            del ordered[bisect_left(ordered, value)]

        def tree_pair():
            value = next(fresh)
            tree.insert(value)
            tree.delete(value)

        rows["array"].append(micros(array_pair, repeats))
        rows["bst"].append(micros(tree_pair, repeats))
    return sizes, rows


def show_delete_cases():
    keys = [50, 25, 75, 10, 35, 60, 90, 30, 40, 65, 32]
    print("start       ", shape(tree_from(keys).root))
    for label, value in (("leaf", 10), ("one child", 60), ("two children", 25)):
        tree = tree_from(keys)
        tree.delete(value)
        print(f"delete {value:<3} {label:<13} steps {tree.steps}  {shape(tree.root)}")
        print("            in order", tree.in_order())


def show_titles():
    titles = ["Heat", "Alien", "Dune", "Casablanca", "Fargo", "Brazil", "Gattaca", "Alien"]
    tree = BinarySearchTree()
    accepted = [title for title in titles if tree.insert(title)]
    print("typed order ", accepted)
    print("in order    ", tree.in_order(), "steps", tree.steps)


if __name__ == "__main__":
    show_delete_cases()
    show_titles()

    sizes, rows = tree_cost_rows()
    print()
    print(f"{'steps for N =':<38}" + "".join(f"{n:>12,}" for n in sizes))
    print(f"{'BST levels (random keys)':<38}" + "".join(f"{v:>12,}" for v in rows["levels"]))
    print(f"{'BST search, average':<38}" + "".join(f"{v:>12.1f}" for v in rows["bst"]))
    print(f"{'ordered array: binary search, max':<38}" + "".join(f"{v:>12,}" for v in rows["binary"]))
    print(f"{'BST insert, average':<38}" + "".join(f"{v:>12.1f}" for v in rows["bst_insert"]))
    print(f"{'ordered array: insert in the middle':<38}" + "".join(f"{v:>12,}" for v in rows["array"]))

    print()
    print(f"{'N keys, inserted in this order':<32}{'levels':>8}{'search avg':>12}{'build ms':>10}")
    for n, row in sorted_vs_shuffled_rows():
        for name, (levels, found, built) in zip(("sorted", "shuffled"), row):
            print(f"{f'{n:,} {name}':<32}{levels:>8,}{found:>12.1f}{built:>10.1f}")

    sizes, rows = insert_delete_micros()
    print()
    print(f"{'microseconds per insert + delete':<38}" + "".join(f"{n:>12,}" for n in sizes))
    print(f"{'ordered array (insort + remove)':<38}" + "".join(f"{v:>12.2f}" for v in rows["array"]))
    print(f"{'binary search tree':<38}" + "".join(f"{v:>12.2f}" for v in rows["bst"]))
