-- needs: bulk
-- Post 10 (db-query-processing): the plan as a tree of operators, EXPLAIN / EXPLAIN ANALYZE, the three join algorithms, sort and aggregation.
-- Parallel scans and JIT are off, ANALYZE reads every row (statistics target 10000) and autovacuum is off for the tables below,
-- so every plan and every cost is the same on every run.
SET max_parallel_workers_per_gather = 0;
SET jit = off;
SET default_statistics_target = 10000;
ALTER TABLE customer SET (autovacuum_enabled = off);
ALTER TABLE account SET (autovacuum_enabled = off);
ALTER TABLE orders SET (autovacuum_enabled = off);
ALTER TABLE trade SET (autovacuum_enabled = off);

\echo == s1 ==
-- the bulk data has no trades: give every filled bulk order one trade, and index the two columns the joins use
INSERT INTO trade (id, order_id, qty, price, executed_at)
SELECT 1000 + row_number() OVER (ORDER BY id), id, qty, price, created_at + interval '1 minute'
FROM orders
WHERE status = 'filled' AND id > 1000
ORDER BY id;
CREATE INDEX orders_account_idx ON orders (account_id);
CREATE INDEX trade_order_idx ON trade (order_id);
VACUUM ANALYZE customer;
VACUUM ANALYZE account;
VACUUM ANALYZE orders;
VACUUM ANALYZE trade;
SELECT (SELECT count(*) FROM orders) AS orders, (SELECT count(*) FROM trade) AS trades;

\echo == p1 ==
EXPLAIN SELECT * FROM orders WHERE qty = 1000;

\echo == p2 ==
SELECT relpages, reltuples::bigint AS reltuples FROM pg_class WHERE relname = 'orders';
SELECT name, setting FROM pg_settings WHERE name IN ('seq_page_cost', 'cpu_tuple_cost', 'cpu_operator_cost') ORDER BY name;

\echo == p3 ==
EXPLAIN (COSTS OFF)
SELECT a.id, o.id, o.symbol
FROM account a
JOIN orders o ON o.account_id = a.id
WHERE a.customer_id = 1500;

\echo == a1 ==
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF) SELECT * FROM orders WHERE qty = 1000;

\echo == a2 ==
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF)
SELECT a.id, o.id, o.symbol
FROM account a
JOIN orders o ON o.account_id = a.id
WHERE a.customer_id = 1;

\echo == j1 ==
BEGIN;
SET LOCAL enable_nestloop = off;
EXPLAIN
SELECT a.id, o.id, o.symbol
FROM account a
JOIN orders o ON o.account_id = a.id
WHERE a.customer_id = 1;
ROLLBACK;

\echo == j2 ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT count(*), sum(o.qty)
FROM orders o
JOIN account a ON a.id = o.account_id
WHERE a.cash_balance > 90000;

\echo == j3 ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT o.id, t.id
FROM orders o
JOIN trade t ON t.order_id = o.id
ORDER BY o.id;

\echo == j4 ==
-- plan_cost() asks the planner for the total cost of a query with some join algorithms switched off
CREATE FUNCTION plan_cost(q text, nl boolean, hj boolean, mj boolean) RETURNS numeric LANGUAGE plpgsql AS $$
DECLARE j json;
BEGIN
  PERFORM set_config('enable_nestloop', CASE WHEN nl THEN 'on' ELSE 'off' END, true);
  PERFORM set_config('enable_hashjoin', CASE WHEN hj THEN 'on' ELSE 'off' END, true);
  PERFORM set_config('enable_mergejoin', CASE WHEN mj THEN 'on' ELSE 'off' END, true);
  EXECUTE 'EXPLAIN (FORMAT JSON) ' || q INTO j;
  RETURN (j->0->'Plan'->>'Total Cost')::numeric;
END $$;

WITH q(name, sql) AS (VALUES
  ('A: one customer, 2 accounts',
   $q$SELECT a.id, o.id, o.symbol FROM account a JOIN orders o ON o.account_id = a.id WHERE a.customer_id = 1$q$),
  ('B: 111 accounts, sum of qty',
   $q$SELECT count(*), sum(o.qty) FROM orders o JOIN account a ON a.id = o.account_id WHERE a.cash_balance > 90000$q$),
  ('C: orders with trades, sorted',
   $q$SELECT o.id, t.id FROM orders o JOIN trade t ON t.order_id = o.id ORDER BY o.id$q$))
SELECT name,
       round(plan_cost(sql, true, false, false)) AS nested_loop,
       round(plan_cost(sql, false, true, false)) AS hash_join,
       round(plan_cost(sql, false, false, true)) AS merge_join,
       round(plan_cost(sql, true, true, true))   AS planner_picks
FROM q
ORDER BY name;

\echo == w1 ==
SHOW work_mem;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, price FROM orders ORDER BY price, id;

\echo == w2 ==
BEGIN;
SET LOCAL work_mem = '256MB';
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, price FROM orders ORDER BY price, id;
ROLLBACK;

\echo == w3 ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, price FROM orders ORDER BY price, id LIMIT 10;

\echo == w4 ==
SHOW hash_mem_multiplier;
BEGIN;
SET LOCAL enable_mergejoin = off;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT o.id, t.id
FROM orders o
JOIN trade t ON t.order_id = o.id
ORDER BY o.id;
ROLLBACK;

\echo == g1 ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT status, count(*) FROM orders GROUP BY status;

\echo == g2 ==
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT account_id, count(*) FROM orders GROUP BY account_id;
