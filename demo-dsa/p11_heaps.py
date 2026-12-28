"""Post 11: heaps and priority queues, measured in steps."""
import heapq


def array_insert(items, value):
    """Ordered array, lowest priority first: the next item to serve sits at the end."""
    steps = 0
    position = len(items)
    for index, current in enumerate(items):
        steps += 1
        if current > value:
            position = index
            break
    shifts = len(items) - position
    items.insert(position, value)
    return steps + shifts + 1


def array_delete_top(items):
    return items.pop(), 1


def parent(i):
    return (i - 1) // 2


def left(i):
    return 2 * i + 1


def right(i):
    return 2 * i + 2


def heap_insert(heap, value):
    heap.append(value)
    steps = 1
    i = len(heap) - 1
    while i > 0:
        steps += 1
        if heap[i] <= heap[parent(i)]:
            break
        heap[i], heap[parent(i)] = heap[parent(i)], heap[i]
        steps += 1
        i = parent(i)
    return steps


def heap_delete_top(heap):
    top = heap[0]
    last = heap.pop()
    steps = 1
    if not heap:
        return top, steps
    heap[0] = last
    i = 0
    while left(i) < len(heap):
        child = left(i)
        if right(i) < len(heap):
            steps += 1
            if heap[right(i)] > heap[child]:
                child = right(i)
        steps += 1
        if heap[child] <= heap[i]:
            break
        heap[i], heap[child] = heap[child], heap[i]
        steps += 1
        i = child
    return top, steps


def triage_order(patients):
    waiting = []
    for name, severity in patients:
        heapq.heappush(waiting, (-severity, name))
    served = []
    while waiting:
        negative, name = heapq.heappop(waiting)
        served.append((name, -negative))
    return served


def main():
    print(f"{'steps for N =':<46}" + "".join(f"{n:>12}" for n in ("100", "10,000", "1,000,000")))
    rows = {"insert a new top priority, ordered array": [],
            "insert a new top priority, heap": [],
            "delete the top, ordered array": [],
            "delete the top, heap (worst)": [],
            "read the top (either)": [],
            "levels in the heap": []}
    for n in (100, 10_000, 1_000_000):
        ordered = list(range(1, n + 1))
        rows["insert a new top priority, ordered array"].append(array_insert(ordered, n + 1))
        rows["delete the top, ordered array"].append(array_delete_top(ordered)[1])
        heap = list(range(n, 0, -1))
        rows["insert a new top priority, heap"].append(heap_insert(heap, n + 1))
        rows["delete the top, heap (worst)"].append(heap_delete_top(heap)[1])
        rows["read the top (either)"].append(1)
        rows["levels in the heap"].append(len(heap).bit_length())
    for label, values in rows.items():
        print(f"{label:<46}" + "".join(f"{v:>12,}" for v in values))

    heap = [9, 7, 6, 3, 5, 2, 4]
    heap_insert(heap, 8)
    print("after inserting 8:", heap)
    top, _ = heap_delete_top(heap)
    print("after deleting", top, ":", heap)

    patients = [("sprained ankle", 3), ("chest pain", 9), ("fever", 5), ("small cut", 2), ("seizure", 8)]
    print("served in order:", [name for name, _ in triage_order(patients)])


if __name__ == "__main__":
    main()
