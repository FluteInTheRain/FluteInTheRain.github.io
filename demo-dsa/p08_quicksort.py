"""Post 8: quicksort and quickselect, measured in comparisons and swaps."""
import math
import random


class Steps:
    def __init__(self):
        self.comparisons = 0
        self.swaps = 0

    def total(self):
        return self.comparisons + self.swaps


def partition(items, low, high, steps):
    pivot = items[high]
    left = low
    right = high - 1
    while True:
        while left < high:
            steps.comparisons += 1
            if items[left] >= pivot:
                break
            left += 1
        while right >= low:
            steps.comparisons += 1
            if items[right] <= pivot:
                break
            right -= 1
        if left >= right:
            break
        items[left], items[right] = items[right], items[left]
        steps.swaps += 1
        left += 1
        right -= 1
    items[left], items[high] = items[high], items[left]
    steps.swaps += 1
    return left


def quicksort(items, low, high, steps):
    if high - low <= 0:
        return
    pivot_index = partition(items, low, high, steps)
    quicksort(items, low, pivot_index - 1, steps)
    quicksort(items, pivot_index + 1, high, steps)


def median_of_three_to_end(items, low, high, steps):
    middle = (low + high) // 2
    trio = sorted([(items[low], low), (items[middle], middle), (items[high], high)])
    steps.comparisons += 3
    chosen = trio[1][1]
    if chosen != high:
        items[chosen], items[high] = items[high], items[chosen]
        steps.swaps += 1


def quicksort_median(items, low, high, steps):
    if high - low <= 0:
        return
    median_of_three_to_end(items, low, high, steps)
    pivot_index = partition(items, low, high, steps)
    quicksort_median(items, low, pivot_index - 1, steps)
    quicksort_median(items, pivot_index + 1, high, steps)


def quickselect(items, k, low, high, steps):
    if high - low <= 0:
        return items[low]
    pivot_index = partition(items, low, high, steps)
    if k < pivot_index:
        return quickselect(items, k, low, pivot_index - 1, steps)
    if k > pivot_index:
        return quickselect(items, k, pivot_index + 1, high, steps)
    return items[pivot_index]


def has_duplicate_nested(items):
    steps = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            steps += 1
            if items[i] == items[j]:
                return True, steps
    return False, steps


def has_duplicate_sorted(items):
    ordered = list(items)
    steps = Steps()
    quicksort(ordered, 0, len(ordered) - 1, steps)
    total = steps.comparisons
    for index in range(len(ordered) - 1):
        total += 1
        if ordered[index] == ordered[index + 1]:
            return True, total
    return False, total


def make_input(shape, n):
    items = list(range(n))
    if shape == "random":
        random.Random(7).shuffle(items)
    return items


def main():
    print("partition [6, 2, 8, 1, 7, 3, 5, 4] around 4")
    sample = [6, 2, 8, 1, 7, 3, 5, 4]
    steps = Steps()
    pivot_index = partition(sample, 0, len(sample) - 1, steps)
    print(f"  result {sample}, pivot now at index {pivot_index}")
    print(f"  {steps.comparisons} comparisons, {steps.swaps} swaps")

    print()
    print("quicksort on random input (comparisons)")
    print(f"{'N =':<22}" + "".join(f"{n:>16,}" for n in [100, 10_000, 1_000_000]))
    counts = []
    for n in [100, 10_000, 1_000_000]:
        steps = Steps()
        items = make_input("random", n)
        quicksort(items, 0, n - 1, steps)
        counts.append(steps.comparisons)
    print(f"{'quicksort':<22}" + "".join(f"{c:>16,}" for c in counts))
    print(f"{'N * log2(N)':<22}" + "".join(f"{round(n * math.log2(n)):>16,}" for n in [100, 10_000, 1_000_000]))
    print(f"{'N * N / 2':<22}" + "".join(f"{n * n // 2:>16,}" for n in [100, 10_000, 1_000_000]))

    print()
    print("already sorted input (comparisons)")
    sizes = [100, 200, 400]
    print(f"{'N =':<22}" + "".join(f"{n:>16,}" for n in sizes))
    for name, sort in [("last item as pivot", quicksort), ("median of three", quicksort_median)]:
        counts = []
        for n in sizes:
            steps = Steps()
            sort(make_input("sorted", n), 0, n - 1, steps)
            counts.append(steps.comparisons)
        print(f"{name:<22}" + "".join(f"{c:>16,}" for c in counts))

    print()
    print("find the median of random input (comparisons)")
    print(f"{'N =':<22}" + "".join(f"{n:>16,}" for n in [100, 10_000, 1_000_000]))
    sort_counts = []
    select_counts = []
    for n in [100, 10_000, 1_000_000]:
        steps = Steps()
        quicksort(make_input("random", n), 0, n - 1, steps)
        sort_counts.append(steps.comparisons)
        steps = Steps()
        quickselect(make_input("random", n), n // 2, 0, n - 1, steps)
        select_counts.append(steps.comparisons)
    print(f"{'sort everything':<22}" + "".join(f"{c:>16,}" for c in sort_counts))
    print(f"{'quickselect':<22}" + "".join(f"{c:>16,}" for c in select_counts))

    print()
    print("duplicate check, no duplicates (steps)")
    print(f"{'N =':<22}" + "".join(f"{n:>16,}" for n in [100, 1_000, 5_000]))
    nested = [has_duplicate_nested(make_input("random", n))[1] for n in [100, 1_000, 5_000]]
    presorted = [has_duplicate_sorted(make_input("random", n))[1] for n in [100, 1_000, 5_000]]
    print(f"{'nested loops':<22}" + "".join(f"{c:>16,}" for c in nested))
    print(f"{'sort, then scan':<22}" + "".join(f"{c:>16,}" for c in presorted))


if __name__ == "__main__":
    main()
