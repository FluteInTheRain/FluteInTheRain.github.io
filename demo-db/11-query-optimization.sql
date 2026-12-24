-- needs: bulk
-- Post 11 (db-query-optimization): how the planner chooses, what it knows, and why it sometimes ignores an index.
-- Parallel scans are off and ANALYZE reads every row, so every number below repeats on every run.
SET max_parallel_workers_per_gather = 0;
SET default_statistics_target = 10000;
ALTER TABLE orders SET (autovacuum_enabled = false);
ANALYZE orders;

\echo == p1 ==
EXPLAIN SELECT * FROM orders WHERE account_id = 10042;

\echo == p2 ==
CREATE INDEX orders_account_idx ON orders (account_id);
EXPLAIN SELECT * FROM orders WHERE account_id = 10042;

\echo == p3 ==
SET enable_bitmapscan = off;
EXPLAIN SELECT * FROM orders WHERE account_id = 10042;
RESET enable_bitmapscan;

\echo == s1 ==
SELECT attname, n_distinct, most_common_vals, most_common_freqs
FROM pg_stats
WHERE tablename = 'orders' AND attname IN ('status', 'symbol')
ORDER BY attname;

\echo == s2 ==
SELECT attname, n_distinct, array_length(histogram_bounds::text::text[], 1) AS bounds
FROM pg_stats
WHERE tablename = 'orders' AND attname = 'price';

\echo == s3 ==
SELECT reltuples::bigint AS reltuples, relpages FROM pg_class WHERE relname = 'orders';

\echo == e1 ==
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF) SELECT * FROM orders WHERE status = 'open';

\echo == e2 ==
SELECT count(*) AS cancelled_buys FROM orders WHERE status = 'cancelled' AND side = 'buy';
EXPLAIN SELECT * FROM orders WHERE status = 'cancelled' AND side = 'buy';

\echo == e3 ==
SELECT count(*) AS under_20 FROM orders WHERE price < 20;
EXPLAIN SELECT * FROM orders WHERE price < 20;

\echo == c1 ==
CREATE TABLE order_venue AS
SELECT o.id, o.symbol, i.exchange FROM orders o JOIN instrument i USING (symbol);
ANALYZE order_venue;
SELECT count(*) AS shb_on_hnx FROM order_venue WHERE symbol = 'SHB' AND exchange = 'HNX';
EXPLAIN SELECT * FROM order_venue WHERE symbol = 'SHB' AND exchange = 'HNX';

\echo == c2 ==
CREATE STATISTICS venue_dep (dependencies) ON symbol, exchange FROM order_venue;
ANALYZE order_venue;
EXPLAIN SELECT * FROM order_venue WHERE symbol = 'SHB' AND exchange = 'HNX';

\echo == j1 ==
CREATE INDEX account_customer_idx ON account (customer_id);
ANALYZE account;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT o.id, o.symbol, o.price
FROM orders o
JOIN account a ON a.id = o.account_id
JOIN customer c ON c.id = a.customer_id
WHERE c.email = 'c42@example.com';

\echo == j2 ==
SET join_collapse_limit = 1;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT o.id, o.symbol, o.price
FROM orders o
JOIN account a ON a.id = o.account_id
JOIN customer c ON c.id = a.customer_id
WHERE c.email = 'c42@example.com';
RESET join_collapse_limit;

\echo == j3 ==
EXPLAIN SELECT o.id FROM orders o JOIN account a ON a.id = o.account_id JOIN customer c ON c.id = a.customer_id WHERE c.email = 'c42@example.com';
SET join_collapse_limit = 1;
EXPLAIN SELECT o.id FROM orders o JOIN account a ON a.id = o.account_id JOIN customer c ON c.id = a.customer_id WHERE c.email = 'c42@example.com';
RESET join_collapse_limit;

\echo == i1 ==
CREATE INDEX orders_status_idx ON orders (status);
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE status = 'filled';
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE status = 'open';

\echo == i2 ==
CREATE INDEX orders_created_idx ON orders (created_at);
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE date(created_at) = '2026-03-01';
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE created_at >= '2026-03-01' AND created_at < '2026-03-02';

\echo == i3 ==
CREATE INDEX orders_day_idx ON orders (date(created_at));
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE date(created_at) = '2026-03-01';

\echo == i4 ==
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE account_id = 10042.0;
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE account_id = 10042;

\echo == i5 ==
EXPLAIN (COSTS OFF) SELECT * FROM instrument WHERE symbol = 'FPT';
EXPLAIN (COSTS OFF) SELECT * FROM customer WHERE lower(email) = 'c42@example.com';
CREATE INDEX customer_lower_idx ON customer (lower(email));
EXPLAIN (COSTS OFF) SELECT * FROM customer WHERE lower(email) = 'c42@example.com';

\echo == n1 ==
SELECT id FROM account WHERE id > 10000 ORDER BY id LIMIT 5;
SELECT format('SELECT %s AS account_id, count(*) AS orders FROM orders WHERE account_id = %s;', id, id)
FROM (SELECT id FROM account WHERE id > 10000 ORDER BY id LIMIT 5) AS a
\gexec

\echo == n2 ==
SELECT account_id, count(*) AS orders
FROM orders
WHERE account_id = ANY (ARRAY[10001, 10002, 10003, 10004, 10005])
GROUP BY account_id
ORDER BY account_id;

\echo == n3 ==
SELECT a.id, c.name, count(o.id) AS orders
FROM account a
JOIN customer c ON c.id = a.customer_id
LEFT JOIN orders o ON o.account_id = a.id
WHERE a.id IN (10001, 10002, 10003, 10004, 10005)
GROUP BY a.id, c.name
ORDER BY a.id;

\echo == k1 ==
DROP INDEX orders_created_idx;
CREATE INDEX orders_page_idx ON orders (created_at, id);
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT * FROM orders ORDER BY created_at, id OFFSET 900000 LIMIT 20;

\echo == k2 ==
SELECT created_at, id FROM orders ORDER BY created_at, id OFFSET 899999 LIMIT 1;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT * FROM orders
WHERE (created_at, id) > ('2026-05-17 18:53:30', 900970)
ORDER BY created_at, id LIMIT 20;

\echo == z1 ==
BEGIN;
INSERT INTO orders (id, account_id, symbol, side, qty, price, status, created_at)
SELECT 2000000 + g, 10001 + (g % 1000), 'FPT', 'buy', 100, 100.00, 'pending', timestamp '2026-06-01' + g * interval '1 second'
FROM generate_series(1, 500000) AS g;
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF)
SELECT a.id, o.id FROM orders o JOIN account a ON a.id = o.account_id WHERE o.status = 'pending';
ANALYZE orders;
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF)
SELECT a.id, o.id FROM orders o JOIN account a ON a.id = o.account_id WHERE o.status = 'pending';
ROLLBACK;
