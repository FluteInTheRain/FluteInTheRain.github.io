import unittest

from p13_graphs import (
    FLIGHTS,
    Graph,
    cheapest_prices,
    cheapest_prices_scan,
    friends_graph,
    path_to,
    random_graph,
    random_routes,
)


class GraphTest(unittest.TestCase):
    def setUp(self):
        self.friends = friends_graph()

    def test_neighbours_are_stored_both_ways(self):
        self.assertIn("Ana", self.friends.neighbours["Ben"])
        self.assertEqual(self.friends.edges, 10)

    def test_duplicate_edge_is_ignored(self):
        self.friends.add_edge("Ben", "Ana")
        self.assertEqual(self.friends.edges, 10)

    def test_dfs_visits_everyone_once_despite_the_cycle(self):
        order = []
        self.friends.dfs("Ana", set(), order)
        self.assertEqual(order, ["Ana", "Ben", "Eli", "Gus", "Fay", "Cam", "Dee", "Hal", "Ivy"])

    def test_bfs_goes_by_distance(self):
        order, _ = self.friends.bfs("Ana")
        self.assertEqual(order, ["Ana", "Ben", "Cam", "Dee", "Eli", "Fay", "Gus", "Hal", "Ivy"])

    def test_bfs_path_has_fewest_hops_and_dfs_path_does_not(self):
        _, previous = self.friends.bfs("Ana")
        self.assertEqual(path_to(previous, "Fay"), ["Ana", "Cam", "Fay"])
        self.assertEqual(
            self.friends.dfs_path("Ana", "Fay", set()), ["Ana", "Ben", "Eli", "Gus", "Fay"]
        )

    def test_unreachable_target_has_no_path(self):
        self.friends.add_edge("Zed", "Yan")
        _, previous = self.friends.bfs("Ana")
        self.assertIsNone(path_to(previous, "Zed"))
        self.assertIsNone(self.friends.dfs_path("Ana", "Zed", set()))

    def test_search_steps_are_vertices_plus_twice_edges(self):
        graph = random_graph(200, 400)
        graph.bfs(0)
        self.assertEqual(graph.steps, 200 + 2 * 400)
        graph.steps = 0
        graph.dfs(0, set(), [])
        self.assertEqual(graph.steps, 200 + 2 * 400)

    def test_random_graph_is_connected(self):
        order, _ = random_graph(300, 300).bfs(0)
        self.assertEqual(len(order), 300)


class DijkstraTest(unittest.TestCase):
    def test_cheapest_is_not_fewest_hops(self):
        prices, previous, _ = cheapest_prices(FLIGHTS, "Lyon")
        self.assertEqual(prices["Rome"], 280)
        self.assertEqual(path_to(previous, "Rome"), ["Lyon", "Turin", "Paris", "Rome"])

    def test_unreachable_city_has_no_price(self):
        routes = {"A": {"B": 1}, "B": {}, "C": {}}
        prices, _, _ = cheapest_prices(routes, "A")
        self.assertNotIn("C", prices)

    def test_scan_and_heap_agree(self):
        routes = random_routes(300, 4)
        self.assertEqual(cheapest_prices(routes, 0)[0], cheapest_prices_scan(routes, 0)[0])

    def test_heap_takes_fewer_steps_on_a_larger_graph(self):
        routes = random_routes(1000, 4)
        self.assertLess(cheapest_prices(routes, 0)[2], cheapest_prices_scan(routes, 0)[1])


if __name__ == "__main__":
    unittest.main()
