"""Post 13: graphs, search and cheapest paths."""

import heapq
import random
import sys
from collections import deque
from timeit import timeit


class Graph:
    def __init__(self):
        self.neighbours = {}
        self.edges = 0
        self.steps = 0

    def add_edge(self, first, second):
        self.neighbours.setdefault(first, [])
        self.neighbours.setdefault(second, [])
        if second not in self.neighbours[first]:
            self.neighbours[first].append(second)
            self.neighbours[second].append(first)
            self.edges += 1

    def dfs(self, vertex, visited, order):
        visited.add(vertex)
        order.append(vertex)
        self.steps += 1
        for neighbour in self.neighbours[vertex]:
            self.steps += 1
            if neighbour not in visited:
                self.dfs(neighbour, visited, order)

    def dfs_path(self, vertex, target, visited):
        visited.add(vertex)
        if vertex == target:
            return [vertex]
        for neighbour in self.neighbours[vertex]:
            if neighbour not in visited:
                rest = self.dfs_path(neighbour, target, visited)
                if rest:
                    return [vertex] + rest
        return None

    def bfs(self, start):
        previous = {start: None}
        queue = deque([start])
        order = []
        while queue:
            vertex = queue.popleft()
            order.append(vertex)
            self.steps += 1
            for neighbour in self.neighbours[vertex]:
                self.steps += 1
                if neighbour not in previous:
                    previous[neighbour] = vertex
                    queue.append(neighbour)
        return order, previous


def path_to(previous, target):
    if target not in previous:
        return None
    path = []
    while target is not None:
        path.append(target)
        target = previous[target]
    return path[::-1]


def cheapest_prices(routes, start):
    prices = {start: 0}
    previous = {start: None}
    heap = [(0, start)]
    steps = 0
    while heap:
        price, city = heapq.heappop(heap)
        steps += 1
        if price > prices[city]:
            continue
        for next_city, fare in routes[city].items():
            steps += 1
            new_price = price + fare
            if next_city not in prices or new_price < prices[next_city]:
                prices[next_city] = new_price
                previous[next_city] = city
                heapq.heappush(heap, (new_price, next_city))
    return prices, previous, steps


def cheapest_prices_scan(routes, start):
    prices = {start: 0}
    unvisited = {start}
    done = set()
    steps = 0
    while unvisited:
        city = min(unvisited, key=prices.get)
        steps += len(unvisited)
        unvisited.remove(city)
        done.add(city)
        for next_city, fare in routes[city].items():
            steps += 1
            new_price = prices[city] + fare
            if next_city not in prices or new_price < prices[next_city]:
                prices[next_city] = new_price
            if next_city not in done:
                unvisited.add(next_city)
    return prices, steps


def friends_graph():
    graph = Graph()
    for first, second in [
        ("Ana", "Ben"), ("Ana", "Cam"), ("Ana", "Dee"), ("Ben", "Eli"),
        ("Cam", "Fay"), ("Dee", "Fay"), ("Eli", "Gus"), ("Fay", "Gus"),
        ("Gus", "Hal"), ("Hal", "Ivy"),
    ]:
        graph.add_edge(first, second)
    return graph


FLIGHTS = {
    "Lyon": {"Nice": 100, "Turin": 160},
    "Nice": {"Paris": 120, "Turin": 180},
    "Turin": {"Paris": 40, "Rome": 140},
    "Paris": {"Rome": 80},
    "Rome": {},
}


def random_graph(vertices, edges, seed=13):
    rng = random.Random(seed)
    graph = Graph()
    for vertex in range(1, vertices):
        graph.add_edge(vertex, rng.randrange(vertex))
    while graph.edges < edges:
        graph.add_edge(rng.randrange(vertices), rng.randrange(vertices))
    return graph


def random_routes(vertices, per_vertex, seed=13):
    rng = random.Random(seed)
    routes = {vertex: {} for vertex in range(vertices)}
    for vertex in range(1, vertices):
        routes[rng.randrange(vertex)][vertex] = rng.randint(1, 50)
    for vertex in range(vertices):
        for _ in range(per_vertex):
            routes[vertex][rng.randrange(vertices)] = rng.randint(1, 50)
    return routes


def search_steps(graph, kind):
    graph.steps = 0
    if kind == "dfs":
        graph.dfs(0, set(), [])
    else:
        graph.bfs(0)
    return graph.steps


def main():
    sys.setrecursionlimit(1_000_000)
    friends = friends_graph()
    visited, order = set(), []
    friends.dfs("Ana", visited, order)
    print("DFS from Ana:", " ".join(order))
    order, previous = friends.bfs("Ana")
    print("BFS from Ana:", " ".join(order))
    print("DFS path to Fay:", " > ".join(friends.dfs_path("Ana", "Fay", set())))
    print("BFS path to Fay:", " > ".join(path_to(previous, "Fay")))

    sizes = [100, 10_000, 100_000]
    print()
    print(f"{'V vertices, E = 2V edges':<28}" + "".join(f"{n:>12,}" for n in sizes))
    graphs = [random_graph(n, 2 * n) for n in sizes]
    print(f"{'edges E':<28}" + "".join(f"{g.edges:>12,}" for g in graphs))
    print(f"{'DFS steps':<28}" + "".join(f"{search_steps(g, 'dfs'):>12,}" for g in graphs))
    print(f"{'BFS steps':<28}" + "".join(f"{search_steps(g, 'bfs'):>12,}" for g in graphs))
    print(f"{'V + 2E':<28}" + "".join(f"{n + 2 * g.edges:>12,}" for n, g in zip(sizes, graphs)))

    print()
    print(f"{'V = 10,000, E = ':<28}" + "".join(f"{e:>12,}" for e in [9_999, 20_000, 40_000, 80_000]))
    dense = [random_graph(10_000, e) for e in [9_999, 20_000, 40_000, 80_000]]
    print(f"{'BFS steps':<28}" + "".join(f"{search_steps(g, 'bfs'):>12,}" for g in dense))

    print()
    prices, previous, steps = cheapest_prices(FLIGHTS, "Lyon")
    print("cheapest prices from Lyon:", prices)
    print("cheapest path to Rome:", " > ".join(path_to(previous, "Rome")), f"= {prices['Rome']}")
    graph = Graph()
    for first, others in FLIGHTS.items():
        for other in others:
            graph.add_edge(first, other)
    hops = path_to(graph.bfs("Lyon")[1], "Rome")
    print("fewest hops to Rome:", " > ".join(hops), f"costs {FLIGHTS['Lyon']['Turin'] + FLIGHTS['Turin']['Rome']}")

    print()
    print(f"{'Dijkstra, 4 routes per city':<28}" + "".join(f"{n:>12,}" for n in [100, 1_000, 5_000]))
    heap_steps, scan_steps, heap_ms, scan_ms = [], [], [], []
    for n in [100, 1_000, 5_000]:
        routes = random_routes(n, 4)
        heap_steps.append(cheapest_prices(routes, 0)[2])
        scan_steps.append(cheapest_prices_scan(routes, 0)[1])
        heap_ms.append(timeit(lambda: cheapest_prices(routes, 0), number=3) / 3 * 1000)
        scan_ms.append(timeit(lambda: cheapest_prices_scan(routes, 0), number=3) / 3 * 1000)
    print(f"{'scan version: steps':<28}" + "".join(f"{s:>12,}" for s in scan_steps))
    print(f"{'heap version: steps':<28}" + "".join(f"{s:>12,}" for s in heap_steps))
    print(f"{'scan version: ms':<28}" + "".join(f"{s:>12.2f}" for s in scan_ms))
    print(f"{'heap version: ms':<28}" + "".join(f"{s:>12.2f}" for s in heap_ms))


if __name__ == "__main__":
    main()
