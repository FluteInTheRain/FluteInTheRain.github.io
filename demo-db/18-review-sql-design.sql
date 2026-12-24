-- Interview round 18: a revenue report that doubled. Fan-out, outer joins, NULL, window share, views, parameters, GRANT.
-- Every "\echo == tag ==" marks a block the round quotes.
\pset null NULL
SET client_min_messages = warning;
DROP ROLE IF EXISTS revenue_analyst;

-- setup: two customers without revenue, a repeat order, a broker fee per filled order, orders filled in parts
INSERT INTO customer (id, name, email) VALUES
    (6, 'Giang Do', 'giang@example.com'),
    (7, 'Ha Bui',   'ha@example.com');
INSERT INTO account (id, customer_id, cash_balance) VALUES (107, 6, 3000.00);
INSERT INTO orders (id, account_id, symbol, side, qty, price, status, created_at) VALUES
    (31, 101, 'FPT', 'buy', 100, 120.50, 'filled', '2026-03-06 14:00:00'),
    (32, 107, 'VCB', 'buy',  10,  96.00, 'open',   '2026-03-06 14:05:00');

ALTER TABLE orders ADD COLUMN fee numeric(12,2);
UPDATE orders SET fee = round(qty * price * 0.0015, 2) WHERE status = 'filled';

-- an order is filled in one, two or three trades
DELETE FROM trade;
INSERT INTO trade (id, order_id, qty, price, executed_at)
SELECT row_number() OVER (ORDER BY o.id, n), o.id,
       CASE WHEN n < p.parts THEN o.qty / p.parts ELSE o.qty - (o.qty / p.parts) * (p.parts - 1) END,
       o.price, o.created_at + n * interval '1 minute'
FROM orders o
CROSS JOIN LATERAL (SELECT 1 + o.id % 3 AS parts) p
CROSS JOIN LATERAL generate_series(1, p.parts) AS n
WHERE o.status = 'filled';

\echo == totals ==
SELECT (SELECT sum(fee) FROM orders) AS collected, sum(o.fee) AS report_total
FROM orders o
JOIN trade t ON t.order_id = o.id;
\echo == report-doubled ==
SELECT c.name, sum(o.fee) AS revenue, max(t.executed_at) AS last_trade
FROM customer c
JOIN account a ON a.customer_id = c.id
JOIN orders o ON o.account_id = a.id
JOIN trade t ON t.order_id = o.id
GROUP BY c.id, c.name
ORDER BY c.id;
\echo == one-order ==
SELECT o.id AS order_id, o.fee, t.id AS trade_id, t.qty
FROM orders o
JOIN trade t ON t.order_id = o.id
WHERE o.id IN (1, 2)
ORDER BY o.id, t.id;
\echo == prove ==
SELECT count(*) AS joined_rows, count(DISTINCT o.id) AS orders
FROM orders o
JOIN trade t ON t.order_id = o.id;
\echo == fixed ==
SELECT c.name, sum(o.fee) AS revenue, max(t.last_at) AS last_trade
FROM customer c
JOIN account a ON a.customer_id = c.id
JOIN orders o ON o.account_id = a.id
JOIN (SELECT order_id, max(executed_at) AS last_at FROM trade GROUP BY order_id) t ON t.order_id = o.id
GROUP BY c.id, c.name
ORDER BY c.id;
\echo == distinct ==
SELECT c.name, sum(o.fee) AS joined_sum, sum(DISTINCT o.fee) AS distinct_sum
FROM customer c
JOIN account a ON a.customer_id = c.id
JOIN orders o ON o.account_id = a.id
JOIN trade t ON t.order_id = o.id
GROUP BY c.id, c.name
ORDER BY c.id;
\echo == customers ==
SELECT count(*) AS customers FROM customer;
\echo == left-where ==
SELECT c.name, sum(o.fee) AS revenue, count(*) AS orders
FROM customer c
LEFT JOIN account a ON a.customer_id = c.id
LEFT JOIN orders o ON o.account_id = a.id
WHERE o.status = 'filled'
GROUP BY c.id, c.name
ORDER BY c.id;
\echo == before-where ==
SELECT c.name, o.id AS order_id, o.status
FROM customer c
LEFT JOIN account a ON a.customer_id = c.id
LEFT JOIN orders o ON o.account_id = a.id
WHERE c.id >= 6
ORDER BY c.id;
\echo == left-on ==
SELECT c.name, sum(o.fee) AS revenue, count(*) AS orders
FROM customer c
LEFT JOIN account a ON a.customer_id = c.id
LEFT JOIN orders o ON o.account_id = a.id AND o.status = 'filled'
GROUP BY c.id, c.name
ORDER BY c.id;
\echo == coalesce ==
SELECT c.name, coalesce(sum(o.fee), 0) AS revenue, count(o.id) AS orders
FROM customer c
LEFT JOIN account a ON a.customer_id = c.id
LEFT JOIN orders o ON o.account_id = a.id AND o.status = 'filled'
GROUP BY c.id, c.name
ORDER BY c.id;
\echo == share ==
SELECT c.name, coalesce(sum(o.fee), 0) AS revenue,
       round(100 * coalesce(sum(o.fee), 0) / sum(sum(o.fee)) OVER (), 1) AS share_pct
FROM customer c
LEFT JOIN account a ON a.customer_id = c.id
LEFT JOIN orders o ON o.account_id = a.id AND o.status = 'filled'
GROUP BY c.id, c.name
ORDER BY revenue DESC, c.id;
\echo == views ==
CREATE VIEW customer_revenue AS
SELECT c.id, c.name, coalesce(sum(o.fee), 0) AS revenue
FROM customer c
LEFT JOIN account a ON a.customer_id = c.id
LEFT JOIN orders o ON o.account_id = a.id AND o.status = 'filled'
GROUP BY c.id, c.name;

CREATE MATERIALIZED VIEW customer_revenue_mv AS
SELECT id, name, revenue FROM customer_revenue;
\echo == new-order ==
INSERT INTO orders (id, account_id, symbol, side, qty, price, status, created_at, fee)
VALUES (33, 105, 'FPT', 'buy', 100, 126.00, 'filled', '2026-03-09 09:30:00', 18.90);
\echo == compare ==
SELECT v.name, v.revenue AS view_now, m.revenue AS stored_copy
FROM customer_revenue v
JOIN customer_revenue_mv m ON m.id = v.id
WHERE v.id = 5;
\echo == refresh ==
REFRESH MATERIALIZED VIEW customer_revenue_mv;
\echo == compare-after ==
SELECT v.name, v.revenue AS view_now, m.revenue AS stored_copy
FROM customer_revenue v
JOIN customer_revenue_mv m ON m.id = v.id
WHERE v.id = 5;
\echo == concurrently-fail ==
\set ON_ERROR_STOP 0
REFRESH MATERIALIZED VIEW CONCURRENTLY customer_revenue_mv;
\set ON_ERROR_STOP 1
\echo == concurrently ==
CREATE UNIQUE INDEX customer_revenue_mv_id ON customer_revenue_mv (id);
REFRESH MATERIALIZED VIEW CONCURRENTLY customer_revenue_mv;
\echo == injected ==
SELECT name, revenue FROM customer_revenue WHERE name = 'x' UNION SELECT id::text, cash_balance FROM account WHERE 'a'='a' ORDER BY name;
\echo == param ==
PREPARE revenue_by_name (text) AS
    SELECT name, revenue FROM customer_revenue WHERE name = $1 ORDER BY name;

EXECUTE revenue_by_name('x'' UNION SELECT id::text, cash_balance FROM account WHERE ''a''=''a');
\echo == sort-param ==
PREPARE revenue_sorted (text) AS
    SELECT name, revenue FROM customer_revenue ORDER BY $1 DESC, name;

EXECUTE revenue_sorted('revenue');
\echo == grant ==
CREATE ROLE revenue_analyst NOLOGIN;
GRANT SELECT ON customer_revenue TO revenue_analyst;
\echo == as-analyst ==
SET ROLE revenue_analyst;
SELECT name, revenue FROM customer_revenue ORDER BY revenue DESC, name;
\echo == denied ==
\set ON_ERROR_STOP 0
SELECT id, cash_balance FROM account ORDER BY id;
\set ON_ERROR_STOP 1
\echo == end ==
RESET ROLE;

DROP OWNED BY revenue_analyst;
DROP ROLE revenue_analyst;
