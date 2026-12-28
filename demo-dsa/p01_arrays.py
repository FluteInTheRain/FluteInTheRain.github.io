"""Post 1: arrays, sets and binary search, measured in steps."""


def read(items, index):
    return items[index], 1


def linear_search(items, target):
    steps = 0
    for index, value in enumerate(items):
        steps += 1
        if value == target:
            return index, steps
    return None, steps


def insert_at(items, index, value):
    shifts = len(items) - index
    items.insert(index, value)
    return shifts + 1


def delete_at(items, index):
    shifts = len(items) - index - 1
    del items[index]
    return 1 + shifts


def set_insert(items, value):
    index, steps = linear_search(items, value)
    if index is not None:
        return False, steps
    items.append(value)
    return True, steps + 1


def ordered_insert(items, value):
    steps = 0
    position = len(items)
    for index, current in enumerate(items):
        steps += 1
        if current > value:
            position = index
            break
    shifts = len(items) - position
    items.insert(position, value)
    return position, steps + shifts + 1


def binary_search(items, target):
    steps = 0
    low, high = 0, len(items) - 1
    while low <= high:
        steps += 1
        middle = (low + high) // 2
        if items[middle] == target:
            return middle, steps
        if items[middle] < target:
            low = middle + 1
        else:
            high = middle - 1
    return None, steps


def main():
    sizes = [100, 10_000, 1_000_000]
    rows = {
        "read items[i]": lambda a: read(a, len(a) // 2)[1],
        "linear search (missing)": lambda a: linear_search(a, -1)[1],
        "insert at the start": lambda a: insert_at(a, 0, -1),
        "delete at the start": lambda a: delete_at(a, 0),
        "set insert (new value)": lambda a: set_insert(a, -1)[1],
        "ordered insert (smallest)": lambda a: ordered_insert(a, -1)[1],
        "binary search (missing)": lambda a: binary_search(a, len(a) * 2)[1],
    }
    print(f"{'steps for N =':<27}" + "".join(f"{n:>12,}" for n in sizes))
    for name, run in rows.items():
        counts = [run(list(range(n))) for n in sizes]
        print(f"{name:<27}" + "".join(f"{c:>12,}" for c in counts))


if __name__ == "__main__":
    main()
