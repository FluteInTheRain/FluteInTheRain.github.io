-- needs: bulk
\echo == the page size ==
SELECT current_setting('block_size')::int AS page_bytes;

\echo == the first rows of orders and where each one lives (page, slot) ==
SELECT ctid, id, account_id, symbol, qty FROM orders ORDER BY id LIMIT 5;

\echo == how many pages the table fills, and rows per page ==
SELECT pg_relation_size('orders') / current_setting('block_size')::int AS pages,
       count(*) AS orders,
       round(count(*)::numeric / (pg_relation_size('orders') / current_setting('block_size')::int), 1) AS rows_per_page,
       pg_size_pretty(pg_relation_size('orders')) AS heap_size
FROM orders;

\echo == rows on the first three pages ==
SELECT (ctid::text::point)[0]::int AS page, count(*) AS rows_on_page
FROM orders
GROUP BY 1
HAVING (ctid::text::point)[0]::int < 3
ORDER BY 1;

\echo == inside page 0: header, then offset and length of each row ==
CREATE EXTENSION pageinspect;
SELECT lower, upper, special, pagesize FROM page_header(get_raw_page('orders', 0));
SELECT lp AS slot, lp_off AS offset_in_page, lp_len AS row_bytes, t_hoff AS header_bytes
FROM heap_page_items(get_raw_page('orders', 0))
ORDER BY lp
LIMIT 3;

\echo == the width of one column against the whole row ==
SELECT round(avg(pg_column_size(o.*)))::int AS row_bytes,
       round(avg(pg_column_size(o.qty)))::int AS qty_bytes
FROM orders AS o;

\echo == an update writes a new row version elsewhere ==
SELECT ctid, id, status FROM orders WHERE id = 1001;
UPDATE orders SET status = 'cancelled' WHERE id = 1001;
SELECT ctid, id, status FROM orders WHERE id = 1001;

\echo == memory set aside for pages, against the table ==
SHOW shared_buffers;
SELECT pg_size_pretty(pg_relation_size('orders')) AS orders_heap;

\echo == fetch one page by its address: cold, then warm ==
CREATE EXTENSION pg_buffercache;
SELECT count(pg_buffercache_evict(bufferid)) AS evicted
FROM pg_buffercache
WHERE relfilenode = pg_relation_filenode('orders') AND relblocknumber = 5000;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol FROM orders WHERE ctid = '(5000,1)';
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id, symbol FROM orders WHERE ctid = '(5000,1)';
