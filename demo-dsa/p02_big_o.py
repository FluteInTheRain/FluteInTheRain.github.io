"""Post 2: Big O, measured by counting steps as N grows."""

from p01_arrays import binary_search, linear_search, read


def one_pass(items):
    steps = 0
    for _ in items:
        steps += 1
    return steps


def two_passes(items):
    steps = 0
    for _ in items:
        steps += 1
    for _ in items:
        steps += 1
    return steps


def halvings(n):
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps


def heavy_pass(items):
    steps = 0
    for _ in items:
        for _ in range(100):
            steps += 1
    return steps


def has_duplicate(items):
    steps = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            steps += 1
            if items[i] == items[j]:
                return True, steps
    return False, steps


def shared_items(first, second):
    steps = 0
    shared = []
    for a in first:
        for b in second:
            steps += 1
            if a == b:
                shared.append(a)
    return shared, steps


def print_table(title, sizes, rows):
    print(f"{title:<30}" + "".join(f"{n:>12,}" for n in sizes))
    for name, run in rows.items():
        counts = [run(list(range(n))) for n in sizes]
        print(f"{name:<30}" + "".join(f"{c:>12,}" for c in counts))


def main():
    print_table(
        "steps for N =",
        [100, 10_000, 1_000_000],
        {
            "read items[i]  O(1)": lambda a: read(a, len(a) // 2)[1],
            "binary search  O(log N)": lambda a: binary_search(a, len(a) * 2)[1],
            "halvings       O(log N)": lambda a: halvings(len(a)),
            "linear search  O(N)": lambda a: linear_search(a, -1)[1],
            "one pass       O(N)": one_pass,
            "two passes     O(N)": two_passes,
        },
    )
    print()
    print_table(
        "steps for N =",
        [10, 100, 200, 1_000],
        {
            "100 steps per item  O(N)": heavy_pass,
            "every pair once     O(N²)": lambda a: has_duplicate(a)[1],
            "two inputs, M = 10  O(N·M)": lambda a: shared_items(a, range(10))[1],
        },
    )


if __name__ == "__main__":
    main()
