"""Post 3: bubble, selection and insertion sort, measured in comparisons and swaps."""
import random


def bubble_sort(items):
    comparisons = swaps = 0
    unsorted_until = len(items) - 1
    swapped = True
    while swapped:
        swapped = False
        for index in range(unsorted_until):
            comparisons += 1
            if items[index] > items[index + 1]:
                items[index], items[index + 1] = items[index + 1], items[index]
                swaps += 1
                swapped = True
        unsorted_until -= 1
    return comparisons, swaps


def has_duplicate_nested(items):
    steps = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            steps += 1
            if items[i] == items[j]:
                return True, steps
    return False, steps


def has_duplicate_indexed(items, limit):
    seen = [False] * limit
    steps = 0
    for value in items:
        steps += 1
        if seen[value]:
            return True, steps
        seen[value] = True
    return False, steps


def selection_sort(items):
    comparisons = swaps = 0
    for start in range(len(items) - 1):
        lowest = start
        for index in range(start + 1, len(items)):
            comparisons += 1
            if items[index] < items[lowest]:
                lowest = index
        if lowest != start:
            items[start], items[lowest] = items[lowest], items[start]
            swaps += 1
    return comparisons, swaps


def insertion_sort(items):
    comparisons = shifts = 0
    for index in range(1, len(items)):
        held = items[index]
        position = index - 1
        while position >= 0:
            comparisons += 1
            if items[position] > held:
                items[position + 1] = items[position]
                shifts += 1
                position -= 1
            else:
                break
        items[position + 1] = held
    return comparisons, shifts


def make_input(shape, n):
    items = list(range(n))
    rng = random.Random(7)
    if shape == "reversed":
        items.reverse()
    elif shape == "random":
        rng.shuffle(items)
    elif shape == "nearly sorted":
        for _ in range(n // 100):
            i, j = rng.randrange(n), rng.randrange(n)
            items[i], items[j] = items[j], items[i]
    return items


def main():
    print("duplicate check, no duplicates (steps)")
    print(f"{'N =':<22}" + "".join(f"{n:>12,}" for n in [100, 1_000, 5_000]))
    for name, run in [
        ("nested loops", lambda a: has_duplicate_nested(a)[1]),
        ("one pass, index trick", lambda a: has_duplicate_indexed(a, len(a))[1]),
    ]:
        counts = [run(list(range(n))) for n in [100, 1_000, 5_000]]
        print(f"{name:<22}" + "".join(f"{c:>12,}" for c in counts))

    print()
    print("reversed input: comparisons + swaps (shifts for insertion)")
    print(f"{'N =':<22}" + "".join(f"{n:>12,}" for n in [10, 100, 1_000]))
    for name, sort in [("bubble sort", bubble_sort), ("selection sort", selection_sort), ("insertion sort", insertion_sort)]:
        totals = [sum(sort(make_input("reversed", n))) for n in [10, 100, 1_000]]
        print(f"{name:<22}" + "".join(f"{c:>12,}" for c in totals))

    print()
    shapes = ["sorted", "nearly sorted", "random", "reversed"]
    print("total steps for N = 1,000")
    print(f"{'':<22}" + "".join(f"{s:>15}" for s in shapes))
    for name, sort in [("bubble sort", bubble_sort), ("selection sort", selection_sort), ("insertion sort", insertion_sort)]:
        totals = [sum(sort(make_input(s, 1_000))) for s in shapes]
        print(f"{name:<22}" + "".join(f"{c:>15,}" for c in totals))


if __name__ == "__main__":
    main()
