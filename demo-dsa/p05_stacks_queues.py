"""Post 5: stacks and queues, structures with fewer operations."""

from collections import deque
from timeit import timeit


class Stack:
    def __init__(self):
        self._items = []

    def push(self, value):
        self._items.append(value)

    def pop(self):
        return self._items.pop()

    def peek(self):
        return self._items[-1]

    def is_empty(self):
        return not self._items


OPENERS = "([{"
CLOSER_TO_OPENER = {")": "(", "]": "[", "}": "{"}


def check_brackets(text):
    stack = Stack()
    for position, char in enumerate(text):
        if char in OPENERS:
            stack.push(char)
        elif char in CLOSER_TO_OPENER:
            if stack.is_empty():
                return f"extra {char} at {position}"
            if stack.pop() != CLOSER_TO_OPENER[char]:
                return f"wrong closer {char} at {position}"
    if not stack.is_empty():
        return "opener never closed"
    return "ok"


class ListQueue:
    def __init__(self):
        self._items = []

    def enqueue(self, value):
        self._items.append(value)

    def dequeue(self):
        return self._items.pop(0)

    def peek(self):
        return self._items[0]

    def is_empty(self):
        return not self._items


class Queue:
    def __init__(self):
        self._items = deque()

    def enqueue(self, value):
        self._items.append(value)

    def dequeue(self):
        return self._items.popleft()

    def peek(self):
        return self._items[0]

    def is_empty(self):
        return not self._items


def print_jobs(queue, documents):
    for document in documents:
        queue.enqueue(document)
    printed = []
    while not queue.is_empty():
        printed.append(queue.dequeue())
    return printed


def push_steps(items):
    items.append(0)
    return 1


def pop_steps(items):
    items.pop()
    return 1


def list_dequeue_steps(items):
    shifts = len(items) - 1
    items.pop(0)
    return 1 + shifts


def deque_dequeue_steps(items):
    items.popleft()
    return 1


def micros_per_dequeue(make_items, dequeue, put_back, repeats=200):
    items = make_items()
    seconds = timeit(lambda: put_back(items, dequeue(items)), number=repeats)
    return seconds / repeats * 1_000_000


def main():
    sizes = [100, 10_000, 1_000_000]
    rows = {
        "stack push": lambda n: push_steps(list(range(n))),
        "stack pop": lambda n: pop_steps(list(range(n))),
        "queue on a list: dequeue": lambda n: list_dequeue_steps(list(range(n))),
        "queue on a deque: dequeue": lambda n: deque_dequeue_steps(deque(range(n))),
    }
    print(f"{'steps for N =':<27}" + "".join(f"{n:>12,}" for n in sizes))
    for name, run in rows.items():
        print(f"{name:<27}" + "".join(f"{run(n):>12,}" for n in sizes))

    print()
    print(f"{'microseconds per dequeue':<27}" + "".join(f"{n:>12,}" for n in sizes))
    timed = {
        "list.pop(0)": (lambda n: list(range(n)), lambda items: items.pop(0), lambda items, v: items.append(v)),
        "deque.popleft()": (lambda n: deque(range(n)), lambda items: items.popleft(), lambda items, v: items.append(v)),
    }
    for name, (make, dequeue, put_back) in timed.items():
        cells = [micros_per_dequeue(lambda n=n: make(n), dequeue, put_back) for n in sizes]
        print(f"{name:<27}" + "".join(f"{c:>12.2f}" for c in cells))

    print()
    for text in ["f(a[0], {k: (1, 2)})", "f(a[0)]", "total = (a + b))", "print((1 + 2)"]:
        print(f"{text:<24}{check_brackets(text)}")

    print()
    documents = ["invoice.pdf", "report.pdf", "photo.png"]
    print("print order, list queue :", print_jobs(ListQueue(), documents))
    print("print order, deque queue:", print_jobs(Queue(), documents))


if __name__ == "__main__":
    main()
