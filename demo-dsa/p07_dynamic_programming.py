"""Post 7: dynamic programming, stop repeating recursive calls."""

from functools import lru_cache
from timeit import timeit
from types import SimpleNamespace

tally = SimpleNamespace(calls=0)


def max_twice(array, start=0):
    tally.calls += 1
    if start == len(array) - 1:
        return array[start]
    if array[start] > max_twice(array, start + 1):
        return array[start]
    return max_twice(array, start + 1)


def max_once(array, start=0):
    tally.calls += 1
    if start == len(array) - 1:
        return array[start]
    biggest_after = max_once(array, start + 1)
    return array[start] if array[start] > biggest_after else biggest_after


def fib_slow(n):
    tally.calls += 1
    if n <= 1:
        return n
    return fib_slow(n - 2) + fib_slow(n - 1)


def fib_memo(n, memo):
    tally.calls += 1
    if n <= 1:
        return n
    if n not in memo:
        memo[n] = fib_memo(n - 2, memo) + fib_memo(n - 1, memo)
    return memo[n]


@lru_cache(maxsize=None)
def fib_cached(n):
    tally.calls += 1
    if n <= 1:
        return n
    return fib_cached(n - 2) + fib_cached(n - 1)


def fib_table(n):
    table = [0, 1]
    for i in range(2, n + 1):
        table.append(table[i - 2] + table[i - 1])
    return table


def fib_bottom_up(n):
    return fib_table(n)[n]


def count_calls(run, *args):
    tally.calls = 0
    run(*args)
    return tally.calls


def ascending(n):
    return list(range(n))


def main():
    sizes = [5, 10, 20]
    print(f"{'calls for N =':<28}" + "".join(f"{n:>12,}" for n in sizes))
    print(f"{'max, call written twice':<28}" + "".join(f"{count_calls(max_twice, ascending(n)):>12,}" for n in sizes))
    print(f"{'max, call saved once':<28}" + "".join(f"{count_calls(max_once, ascending(n)):>12,}" for n in sizes))

    print()
    sizes = [10, 20, 30]
    print(f"{'calls for N =':<28}" + "".join(f"{n:>12,}" for n in sizes))
    print(f"{'fib, plain':<28}" + "".join(f"{count_calls(fib_slow, n):>12,}" for n in sizes))
    print(f"{'fib, memo dict':<28}" + "".join(f"{count_calls(fib_memo, n, {}):>12,}" for n in sizes))

    def cached_calls(n):
        fib_cached.cache_clear()
        return count_calls(fib_cached, n)

    print(f"{'fib, lru_cache':<28}" + "".join(f"{cached_calls(n):>12,}" for n in sizes))
    print(f"{'fib, bottom-up additions':<28}" + "".join(f"{len(fib_table(n)) - 2:>12,}" for n in sizes))

    print()
    print(f"{'milliseconds for N =':<28}" + "".join(f"{n:>12,}" for n in sizes))
    timed = {
        "fib, plain": lambda n: fib_slow(n),
        "fib, memo dict": lambda n: fib_memo(n, {}),
        "fib, bottom-up": lambda n: fib_bottom_up(n),
    }
    for name, run in timed.items():
        print(f"{name:<28}" + "".join(f"{timeit(lambda n=n: run(n), number=1) * 1000:>12.3f}" for n in sizes))

    print()
    memo = {}
    fib_memo(5, memo)
    print("memo after fib(5):", memo)
    fib_cached.cache_clear()
    fib_cached(30)
    print("lru_cache after fib(30):", fib_cached.cache_info())

    print()
    try:
        fib_memo(2000, {})
    except RecursionError:
        print("fib_memo(2000): RecursionError (too many nested calls)")
    print("fib_bottom_up(2000): ok,", len(str(fib_bottom_up(2000))), "digits")


if __name__ == "__main__":
    main()
