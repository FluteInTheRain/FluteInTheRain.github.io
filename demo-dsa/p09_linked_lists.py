"""Post 9: linked lists, nodes scattered in memory, measured in steps."""

from collections import deque
from timeit import timeit


class Node:
    def __init__(self, data, next_node=None):
        self.data = data
        self.next_node = next_node


class LinkedList:
    def __init__(self, first_node=None):
        self.first_node = first_node
        self.steps = 0

    @classmethod
    def from_values(cls, values):
        first_node = None
        for value in reversed(values):
            first_node = Node(value, first_node)
        return cls(first_node)

    def _walk_to(self, index):
        node = self.first_node
        self.steps = 1
        for _ in range(index):
            if node is None:
                break
            node = node.next_node
            self.steps += 1
        if node is None:
            raise IndexError(index)
        return node

    def read(self, index):
        return self._walk_to(index).data

    def index_of(self, value):
        node = self.first_node
        index = 0
        self.steps = 0
        while node is not None:
            self.steps += 1
            if node.data == value:
                return index
            node = node.next_node
            index += 1
        return None

    def insert_at_index(self, index, value):
        if index == 0:
            self.first_node = Node(value, self.first_node)
            self.steps = 1
            return
        before = self._walk_to(index - 1)
        before.next_node = Node(value, before.next_node)
        self.steps += 1

    def delete_at_index(self, index):
        if index == 0:
            self.first_node = self.first_node.next_node
            self.steps = 1
            return
        before = self._walk_to(index - 1)
        before.next_node = before.next_node.next_node
        self.steps += 1

    def to_list(self):
        values = []
        node = self.first_node
        while node is not None:
            values.append(node.data)
            node = node.next_node
        return values


class DoubleNode:
    def __init__(self, data):
        self.data = data
        self.next_node = None
        self.previous_node = None


class DoublyLinkedList:
    def __init__(self):
        self.first_node = None
        self.last_node = None
        self.steps = 0

    def insert_at_end(self, value):
        node = DoubleNode(value)
        if self.first_node is None:
            self.first_node = node
        else:
            node.previous_node = self.last_node
            self.last_node.next_node = node
        self.last_node = node
        self.steps = 1

    def remove_from_front(self):
        removed = self.first_node
        self.first_node = removed.next_node
        if self.first_node is None:
            self.last_node = None
        else:
            self.first_node.previous_node = None
        self.steps = 1
        return removed.data

    def is_empty(self):
        return self.first_node is None

    def to_list(self):
        values = []
        node = self.first_node
        while node is not None:
            values.append(node.data)
            node = node.next_node
        return values


class LinkedQueue:
    def __init__(self):
        self._items = DoublyLinkedList()

    def enqueue(self, value):
        self._items.insert_at_end(value)

    def dequeue(self):
        return self._items.remove_from_front()

    def is_empty(self):
        return self._items.is_empty()


def array_insert_front_steps(items):
    shifts = len(items)
    items.insert(0, 0)
    return shifts + 1


def array_delete_front_steps(items):
    shifts = len(items) - 1
    del items[0]
    return 1 + shifts


def linked_steps(n, action):
    linked = LinkedList.from_values(list(range(n)))
    action(linked, n)
    return linked.steps


def doubly_steps(n, action):
    doubly = DoublyLinkedList()
    for value in range(n):
        doubly.insert_at_end(value)
    action(doubly)
    return doubly.steps


def micros(action, repeats):
    return timeit(action, number=repeats) / repeats * 1_000_000


def main():
    small = LinkedList.from_values(["ant", "bee", "cat", "dog"])
    small.read(2)
    print(f"read(2) = cat, steps {small.steps}")
    small.index_of("dog")
    print(f"index_of(dog) = 3, steps {small.steps}")
    small.insert_at_index(2, "eel")
    print(f"insert eel at 2 -> {small.to_list()}, steps {small.steps}")
    small.delete_at_index(0)
    print(f"delete at 0 -> {small.to_list()}, steps {small.steps}")

    sizes = [100, 10_000, 1_000_000]
    print()
    print(f"{'steps for N =':<30}" + "".join(f"{n:>12,}" for n in sizes))
    rows = [
        ("array: read last", lambda n: 1),
        ("linked list: read last", lambda n: linked_steps(n, lambda l, n: l.read(n - 1))),
        ("linked list: search missing", lambda n: linked_steps(n, lambda l, n: l.index_of(-1))),
        ("array: insert at front", lambda n: array_insert_front_steps(list(range(n)))),
        ("linked list: insert at front", lambda n: linked_steps(n, lambda l, n: l.insert_at_index(0, -1))),
        ("linked list: insert at end", lambda n: linked_steps(n, lambda l, n: l.insert_at_index(n, -1))),
        ("array: delete at front", lambda n: array_delete_front_steps(list(range(n)))),
        ("linked list: delete at front", lambda n: linked_steps(n, lambda l, n: l.delete_at_index(0))),
        ("doubly: insert at end", lambda n: doubly_steps(n, lambda d: d.insert_at_end(-1))),
        ("doubly: remove from front", lambda n: doubly_steps(n, lambda d: d.remove_from_front())),
    ]
    for name, run in rows:
        print(f"{name:<30}" + "".join(f"{run(n):>12,}" for n in sizes))

    print()
    print(f"{'microseconds per operation':<30}" + "".join(f"{n:>12,}" for n in sizes))
    timed = []
    for n in sizes:
        items = list(range(n))
        linked = LinkedList.from_values(items)
        repeats = max(3, 30_000 // n)

        def array_front():
            items.insert(0, 0)
            del items[0]

        def linked_front():
            linked.insert_at_index(0, 0)
            linked.delete_at_index(0)

        timed.append((
            micros(lambda: items[n - 1], 2_000),
            micros(lambda: linked.read(n - 1), repeats),
            micros(array_front, repeats * 20),
            micros(linked_front, 2_000),
        ))
    labels = ["array: read last", "linked list: read last", "array: insert+delete front", "linked list: insert+delete front"]
    for position, label in enumerate(labels):
        print(f"{label:<30}" + "".join(f"{row[position]:>12.2f}" for row in timed))

    print()
    print(f"{'queue, microseconds per dequeue':<34}" + "".join(f"{n:>12,}" for n in sizes))
    queue_rows = {"list.pop(0)": [], "doubly linked list": [], "deque.popleft()": []}
    for n in sizes:
        as_list = list(range(n))
        as_doubly = LinkedQueue()
        for value in range(n):
            as_doubly.enqueue(value)
        as_deque = deque(range(n))
        queue_rows["list.pop(0)"].append(micros(lambda: as_list.append(as_list.pop(0)), 200))
        queue_rows["doubly linked list"].append(micros(lambda: as_doubly.enqueue(as_doubly.dequeue()), 2_000))
        queue_rows["deque.popleft()"].append(micros(lambda: as_deque.append(as_deque.popleft()), 2_000))
    for label, cells in queue_rows.items():
        print(f"{label:<34}" + "".join(f"{c:>12.2f}" for c in cells))


if __name__ == "__main__":
    main()
