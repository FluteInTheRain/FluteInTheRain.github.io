-- needs: bulk
-- Interview round 17 (db-interview-incidents): the order history page got slow and nobody deployed code.
-- Parallel scans and JIT are off, ANALYZE reads every row and autovacuum is off, so every plan repeats on every run.
SET max_parallel_workers_per_gather = 0;
SET jit = off;
SET default_statistics_target = 10000;
ALTER TABLE orders SET (autovacuum_enabled = off);
ALTER TABLE trade SET (autovacuum_enabled = off);
CREATE INDEX orders_account_idx ON orders (account_id);
CREATE INDEX trade_order_idx ON trade (order_id);
ANALYZE orders;

-- Saturday's job: 80,000 old orders of one customer, copied from the previous system into account 101
INSERT INTO orders (id, account_id, symbol, side, qty, price, status, created_at)
SELECT 2000000 + g, 101, 'FPT', 'buy', 100, 100.00, 'filled', timestamp '2025-01-01 09:00' + g * interval '5 minutes'
FROM generate_series(1, 80000) AS g;
INSERT INTO trade (id, order_id, qty, price, executed_at)
SELECT 2000000 + g, 2000000 + g, 100, 100.00, timestamp '2025-01-01 09:01' + g * interval '5 minutes'
FROM generate_series(1, 80000) AS g;
ANALYZE trade;

\echo == before ==
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;

\echo == changed ==
SHOW autovacuum_analyze_threshold;
SHOW autovacuum_analyze_scale_factor;
\o /dev/null
SELECT pg_stat_force_next_flush();
\o
SELECT n_mod_since_analyze, n_live_tup FROM pg_stat_user_tables WHERE relname = 'orders';

\echo == analyzed ==
ANALYZE orders;
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;

\echo == wrong order ==
BEGIN;
DROP INDEX orders_account_idx;
CREATE INDEX orders_time_account_idx ON orders (created_at, account_id, id);
CHECKPOINT;
\o /dev/null
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;
\o
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;
ROLLBACK;

\echo == the index ==
BEGIN;
CREATE INDEX orders_history_idx ON orders (account_id, created_at, id);
ROLLBACK;

\echo == build in a transaction ==
\set ON_ERROR_STOP 0
BEGIN;
CREATE INDEX CONCURRENTLY orders_history_idx ON orders (account_id, created_at, id);
ROLLBACK;
\set ON_ERROR_STOP 1

\echo == build ==
CREATE INDEX CONCURRENTLY orders_history_idx ON orders (account_id, created_at, id);

\echo == valid ==
SELECT indexrelid::regclass AS index_name, indisvalid
FROM pg_index
WHERE indrelid = 'orders'::regclass
ORDER BY 1;

\echo == after ==
\o /dev/null
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;
\o
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20;

\echo == day with a function ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, qty, price, created_at
FROM orders
WHERE account_id = 101 AND date(created_at) = '2025-03-01'
ORDER BY created_at DESC, id DESC
LIMIT 20;

\echo == day as a range ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, qty, price, created_at
FROM orders
WHERE account_id = 101 AND created_at >= '2025-03-01' AND created_at < '2025-03-02'
ORDER BY created_at DESC, id DESC
LIMIT 20;

\echo == offset ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 20 OFFSET 20000;

\echo == last row of page 1000 ==
SELECT created_at, id FROM orders WHERE account_id = 101 ORDER BY created_at DESC, id DESC LIMIT 1 OFFSET 19999;

\echo == keyset ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol, side, qty, price, status, created_at
FROM orders
WHERE account_id = 101
  AND (created_at, id) < ('2025-07-28 17:35:00', 2060007)
ORDER BY created_at DESC, id DESC
LIMIT 20;

\echo == one per row ==
SELECT format('SELECT order_id, qty, price FROM trade WHERE order_id = %s;', id)
FROM orders
WHERE account_id = 101
ORDER BY created_at DESC, id DESC
LIMIT 3
\gexec

\echo == one query ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT o.id, o.symbol, o.created_at, t.qty, t.price
FROM (
  SELECT id, symbol, created_at
  FROM orders
  WHERE account_id = 101
  ORDER BY created_at DESC, id DESC
  LIMIT 20
) AS o
LEFT JOIN trade t ON t.order_id = o.id
ORDER BY o.created_at DESC, o.id DESC;

\echo == connections ==
SHOW max_connections;
\o /dev/null
SELECT pid, now() - query_start AS running_for, wait_event_type, query
FROM pg_stat_activity
WHERE state = 'active' AND pid <> pg_backend_pid()
ORDER BY query_start;
\o
