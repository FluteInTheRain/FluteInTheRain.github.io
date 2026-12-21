"""Post 14: space complexity and optimization techniques, measured in steps and bytes."""

import sys
import tracemalloc
from timeit import timeit


def reversed_copy(items):
    return [items[index] for index in range(len(items) - 1, -1, -1)]


def reverse_in_place(items):
    left, right = 0, len(items) - 1
    while left < right:
        items[left], items[right] = items[right], items[left]
        left += 1
        right -= 1
    return items


def sum_recursive(n, depth=1):
    if n == 0:
        return 0, depth
    total, deepest = sum_recursive(n - 1, depth + 1)
    return total + n, deepest


def sum_loop(n):
    total = 0
    for number in range(1, n + 1):
        total += number
    return total


def has_duplicate_nested(items):
    steps = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            steps += 1
            if items[i] == items[j]:
                return True, steps
    return False, steps


def has_duplicate_set(items):
    seen = set()
    steps = 0
    for item in items:
        steps += 1
        if item in seen:
            return True, steps
        seen.add(item)
    return False, steps


def pair_sum_nested(prices, target):
    steps = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            steps += 1
            if prices[i] + prices[j] == target:
                return True, steps
    return False, steps


def pair_sum_lookup(prices, target):
    seen = set()
    steps = 0
    for price in prices:
        steps += 1
        if target - price in seen:
            return True, steps
        seen.add(price)
    return False, steps


def mover_wins(pile, calls):
    calls[0] += 1
    if pile == 1:
        return False
    return any(not mover_wins(pile - take, calls) for take in (1, 2) if take < pile)


def mover_wins_by_rule(pile):
    return (pile - 1) % 3 != 0


def peak_bytes(action):
    tracemalloc.start()
    action()
    peak = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    return peak


def micros(action, repeats):
    return timeit(action, number=repeats) / repeats * 1_000_000


def main():
    sizes = [100, 1_000, 10_000]

    print("extra memory, peak bytes while reversing a list of N items")
    print(f"{'N =':<24}" + "".join(f"{n:>12,}" for n in sizes))
    copy_peaks, place_peaks = [], []
    for n in sizes:
        items = list(range(n))
        copy_peaks.append(peak_bytes(lambda: reversed_copy(items)))
        place_peaks.append(peak_bytes(lambda: reverse_in_place(items)))
    print(f"{'new list (copy)':<24}" + "".join(f"{b:>12,}" for b in copy_peaks))
    print(f"{'in place':<24}" + "".join(f"{b:>12,}" for b in place_peaks))

    print()
    total, deepest = sum_recursive(100)
    print(f"sum_recursive(100) = {total}, calls waiting at once: {deepest}")
    print(f"sum_loop(100) = {sum_loop(100)}, calls waiting at once: 1")
    print(f"recursion limit {sys.getrecursionlimit()}")
    try:
        sum_recursive(5_000)
    except RecursionError:
        print("sum_recursive(5000): RecursionError, the call stack is full")
    print(f"sum_loop(5000) = {sum_loop(5_000)}")

    print()
    print("has_duplicate on N distinct items")
    print(f"{'N =':<24}" + "".join(f"{n:>12,}" for n in sizes))
    nested_steps, set_steps, nested_peaks, set_peaks = [], [], [], []
    for n in sizes:
        items = list(range(n))
        nested_steps.append(has_duplicate_nested(items)[1])
        set_steps.append(has_duplicate_set(items)[1])
        nested_peaks.append(peak_bytes(lambda: has_duplicate_nested(items)))
        set_peaks.append(peak_bytes(lambda: has_duplicate_set(items)))
    print(f"{'nested loops: steps':<24}" + "".join(f"{s:>12,}" for s in nested_steps))
    print(f"{'set: steps':<24}" + "".join(f"{s:>12,}" for s in set_steps))
    print(f"{'nested loops: peak bytes':<24}" + "".join(f"{b:>12,}" for b in nested_peaks))
    print(f"{'set: peak bytes':<24}" + "".join(f"{b:>12,}" for b in set_peaks))

    print()
    print("two prices that add up to the target (none exists)")
    print(f"{'N =':<24}" + "".join(f"{n:>12,}" for n in sizes))
    pair_nested, pair_lookup = [], []
    for n in sizes:
        prices = list(range(n))
        pair_nested.append(pair_sum_nested(prices, -1)[1])
        pair_lookup.append(pair_sum_lookup(prices, -1)[1])
    print(f"{'nested loops: steps':<24}" + "".join(f"{s:>12,}" for s in pair_nested))
    print(f"{'one pass + set: steps':<24}" + "".join(f"{s:>12,}" for s in pair_lookup))
    timed_nested = [micros(lambda: pair_sum_nested(list(range(n)), -1), 1 if n == 10_000 else 20) for n in sizes]
    timed_lookup = [micros(lambda: pair_sum_lookup(list(range(n)), -1), 20) for n in sizes]
    print(f"{'nested: microseconds':<24}" + "".join(f"{t:>12,.0f}" for t in timed_nested))
    print(f"{'lookup: microseconds':<24}" + "".join(f"{t:>12,.0f}" for t in timed_lookup))

    print()
    print("stone game: take 1 or 2, whoever takes the last stone loses")
    print("pile  " + "".join(f"{pile:>6}" for pile in range(1, 11)))
    print("mover " + "".join(f"{'wins' if mover_wins(pile, [0]) else 'loses':>6}" for pile in range(1, 11)))
    print(f"{'pile':<10}{'brute-force calls':>20}{'rule steps':>14}")
    for pile in [10, 20, 25, 30]:
        calls = [0]
        mover_wins(pile, calls)
        print(f"{pile:<10}{calls[0]:>20,}{1:>14}")


if __name__ == "__main__":
    main()
