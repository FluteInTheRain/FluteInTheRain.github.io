"""Post 6: recursion, the call stack and top-down thinking."""

import sys


def countdown(number):
    print(number)
    if number == 0:
        return
    countdown(number - 1)


def factorial(number):
    if number == 1:
        return 1
    return number * factorial(number - 1)


def factorial_trace(number, depth=0):
    indent = "  " * depth
    print(f"{indent}call   factorial({number})")
    if number == 1:
        result = 1
    else:
        result = number * factorial_trace(number - 1, depth + 1)
    print(f"{indent}return factorial({number}) = {result}")
    return result


def depth_of(number):
    if number == 0:
        return 0
    return 1 + depth_of(number - 1)


def depth_of_loop(number):
    depth = 0
    for _ in range(number):
        depth += 1
    return depth


def survives(depth):
    try:
        depth_of(depth)
    except RecursionError:
        return False
    return True


def count_files(folder):
    total = 0
    for entry in folder.values():
        if isinstance(entry, dict):
            total += count_files(entry)
        else:
            total += 1
    return total


def nested_folder(levels):
    folder = {"file.txt": 1}
    for _ in range(levels):
        folder = {"file.txt": 1, "inside": folder}
    return folder


def sum_list(array):
    if not array:
        return 0
    return array[0] + sum_list(array[1:])


def reverse(string):
    if string == "":
        return ""
    return reverse(string[1:]) + string[0]


def count_x(string):
    if string == "":
        return 0
    if string[0] == "x":
        return 1 + count_x(string[1:])
    return count_x(string[1:])


def number_of_paths(steps):
    if steps < 0:
        return 0
    if steps == 0 or steps == 1:
        return 1
    return number_of_paths(steps - 1) + number_of_paths(steps - 2) + number_of_paths(steps - 3)


def count_calls(function, *args):
    calls = 0

    def profiler(frame, event, arg):
        nonlocal calls
        if event == "call" and frame.f_code is function.__code__:
            calls += 1

    sys.setprofile(profiler)
    try:
        result = function(*args)
    finally:
        sys.setprofile(None)
    return result, calls


def main():
    print("factorial(3), traced:")
    factorial_trace(3)

    print()
    print(f"Python's limit on pending calls: {sys.getrecursionlimit():,}")
    for depth in [500, 5_000]:
        outcome = "ok" if survives(depth) else "RecursionError"
        print(f"recursive count to {depth:,}: {outcome}")
    print(f"loop count to 1,000,000: {depth_of_loop(1_000_000):,}")

    print()
    folder = {
        "notes.txt": 120,
        "photos": {"cat.jpg": 2048, "trips": {"hanoi.jpg": 3000, "plan.txt": 4}},
        "empty": {},
    }
    print(f"files in the small folder: {count_files(folder)}")
    print(f"files in a folder 400 levels deep: {count_files(nested_folder(400))}")

    sizes = [10, 100, 900]
    print()
    print(f"{'calls made, N =':<20}" + "".join(f"{n:>8,}" for n in sizes))
    problems = {
        "sum_list": lambda n: list(range(n)),
        "reverse": lambda n: "ab" * (n // 2),
        "count_x": lambda n: "xo" * (n // 2),
    }
    functions = {"sum_list": sum_list, "reverse": reverse, "count_x": count_x}
    for name, make in problems.items():
        cells = [count_calls(functions[name], make(n))[1] for n in sizes]
        print(f"{name:<20}" + "".join(f"{c:>8,}" for c in cells))

    print()
    print(f"{'staircase, steps =':<20}" + "".join(f"{n:>12,}" for n in [10, 20, 25]))
    results = [count_calls(number_of_paths, n) for n in [10, 20, 25]]
    print(f"{'paths':<20}" + "".join(f"{paths:>12,}" for paths, _ in results))
    print(f"{'calls made':<20}" + "".join(f"{calls:>12,}" for _, calls in results))

    print()
    print(f"sum_list([1, 2, 3, 4]) = {sum_list([1, 2, 3, 4])}")
    print(f"reverse('stack') = {reverse('stack')}")
    print(f"count_x('xoxxo') = {count_x('xoxxo')}")


if __name__ == "__main__":
    main()
