-- needs: bulk
-- Post 9 (db-indexes): what an index is, how a B+tree is built, what it costs.
-- Parallel scans are switched off so every plan below is the same on every run.
SET max_parallel_workers_per_gather = 0;
CREATE EXTENSION pageinspect;

\echo == m1 ==
SELECT count(*) AS orders FROM orders;

\echo == m2 ==
SELECT relpages AS table_pages FROM pg_class WHERE relname = 'orders';

\echo == m3 ==
SELECT count(*) AS matching_rows,
       count(DISTINCT (ctid::text::point)[0]) AS pages_holding_them
FROM orders
WHERE account_id = 10042;

\echo == m4 ==
SELECT indexname FROM pg_indexes WHERE tablename = 'orders' ORDER BY indexname;

\echo == m5 ==
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE account_id = 10042;

\echo == m6 ==
CREATE INDEX orders_account_idx ON orders (account_id);

\echo == m7 ==
SELECT pg_relation_size('orders') / 8192 AS table_pages,
       pg_relation_size('orders_account_idx') / 8192 AS index_pages;

\echo == m8 ==
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE account_id = 10042;

\echo == m9 ==
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE id = 5000;

\o /dev/null
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT * FROM orders WHERE account_id = 10042;
\o
\echo == m10 ==
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT * FROM orders WHERE account_id = 10042;

\echo == t1 ==
SELECT ctid, id, account_id FROM orders WHERE account_id = 10042 ORDER BY id LIMIT 4;

\echo == t2 ==
SELECT s.btpo_level AS level, s.type, count(*) AS pages
FROM generate_series(1, pg_relation_size('orders_pkey') / 8192 - 1) AS b,
     LATERAL bt_page_stats('orders_pkey', b::int) AS s
GROUP BY s.btpo_level, s.type
ORDER BY s.btpo_level DESC;

\echo == t3 ==
SELECT level AS root_level FROM bt_metap('orders_pkey');

\echo == r1 ==
EXPLAIN (COSTS OFF) SELECT id FROM orders WHERE id BETWEEN 5000 AND 5300;

\echo == h1 ==
DROP INDEX orders_account_idx;
CREATE INDEX orders_account_hash ON orders USING hash (account_id);
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE account_id = 10042;

\echo == h2 ==
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE account_id BETWEEN 10042 AND 10044;

\echo == h3 ==
DROP INDEX orders_account_hash;
CREATE INDEX orders_account_idx ON orders (account_id);
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE account_id BETWEEN 10042 AND 10044;

\echo == c1 ==
DROP INDEX orders_account_idx;
CREATE INDEX orders_account_created_idx ON orders (account_id, created_at);
EXPLAIN (COSTS OFF)
SELECT * FROM orders WHERE account_id = 10042 AND created_at > '2026-04-01';

\echo == c2 ==
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE account_id = 10042;

\echo == c3 ==
EXPLAIN (COSTS OFF)
SELECT * FROM orders
WHERE created_at >= '2026-04-01 00:00' AND created_at < '2026-04-01 00:10';

\echo == c4 ==
EXPLAIN (COSTS OFF)
SELECT * FROM orders WHERE account_id = 10042 ORDER BY created_at DESC LIMIT 5;

\echo == v1 ==
VACUUM orders;
\o /dev/null
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT created_at, price FROM orders WHERE account_id = 10042;
\o
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT created_at, price FROM orders WHERE account_id = 10042;

\echo == v2 ==
CREATE INDEX orders_account_cover_idx ON orders (account_id, created_at) INCLUDE (price);
SELECT pg_size_pretty(pg_relation_size('orders_account_created_idx')) AS without_include,
       pg_size_pretty(pg_relation_size('orders_account_cover_idx')) AS with_include;

\echo == v3 ==
DROP INDEX orders_account_created_idx;
\o /dev/null
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT created_at, price FROM orders WHERE account_id = 10042;
\o
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF) SELECT created_at, price FROM orders WHERE account_id = 10042;

\echo == s1 ==
SELECT status, count(*) AS orders,
       round(100.0 * count(*) / sum(count(*)) OVER (), 1) AS pct
FROM orders
GROUP BY status
ORDER BY status;

\echo == s2 ==
CREATE INDEX orders_status_idx ON orders (status);
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE status = 'filled';

\echo == s3 ==
EXPLAIN (COSTS OFF) SELECT * FROM orders WHERE status = 'open';

\echo == w1 ==
CREATE TABLE w_noidx (LIKE orders);
CREATE TABLE w_4idx (LIKE orders);
CREATE INDEX w_4idx_account ON w_4idx (account_id);
CREATE INDEX w_4idx_symbol ON w_4idx (symbol);
CREATE INDEX w_4idx_created ON w_4idx (created_at);
CREATE INDEX w_4idx_status ON w_4idx (status);
INSERT INTO w_noidx SELECT * FROM orders WHERE id <= 200000;
INSERT INTO w_4idx SELECT * FROM orders WHERE id <= 200000;

\echo == w2 ==
SELECT relname, pg_size_pretty(pg_relation_size(oid)) AS size
FROM pg_class
WHERE relname LIKE 'w\_%'
ORDER BY relname;

\echo == u1 ==
SELECT pg_stat_force_next_flush();
SELECT indexrelname, idx_scan
FROM pg_stat_user_indexes
WHERE indexrelname LIKE 'orders\_%\_idx'
ORDER BY indexrelname;
