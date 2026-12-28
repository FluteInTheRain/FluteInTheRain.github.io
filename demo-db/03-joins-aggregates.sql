-- Post 3: joins, aggregates, window functions, subqueries.
\pset null NULL

-- two rows that nothing points at yet: a customer with no account, an instrument with no order
INSERT INTO customer (id, name, email) VALUES (6, 'Giang Do', 'giang@example.com');
INSERT INTO instrument (symbol, name, exchange) VALUES ('MWG', 'Mobile World', 'HOSE');

-- 1. inner join
SELECT a.id AS account, c.name, a.cash_balance
FROM account a
JOIN customer c ON c.id = a.customer_id
ORDER BY a.id;

-- 2. left join keeps the row with no match
SELECT c.name, a.id AS account
FROM customer c
LEFT JOIN account a ON a.customer_id = c.id
ORDER BY c.id, a.id;

SELECT o.id, o.status, t.id AS trade_id
FROM orders o
LEFT JOIN trade t ON t.order_id = o.id
WHERE t.id IS NULL
ORDER BY o.id;

-- a condition on the right table: in WHERE it removes the NULL rows, in ON it does not
SELECT count(*) AS orders_seen
FROM orders o
LEFT JOIN trade t ON t.order_id = o.id
WHERE t.price > 0;

SELECT count(*) AS orders_seen
FROM orders o
LEFT JOIN trade t ON t.order_id = o.id AND t.price > 0;

-- 3. group by, aggregates over NULL, having
SELECT symbol, count(*) AS orders, sum(qty) AS shares
FROM orders
GROUP BY symbol
ORDER BY symbol;

SELECT c.name, count(*) AS count_star, count(a.id) AS count_id, sum(a.cash_balance) AS cash
FROM customer c
LEFT JOIN account a ON a.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

SELECT symbol, count(*) AS filled_orders
FROM orders
WHERE status = 'filled'
GROUP BY symbol
HAVING count(*) >= 5
ORDER BY symbol;

-- 4. fan-out: a one-to-many join repeats the one side
SELECT (SELECT count(*) FROM account) AS accounts, count(*) AS joined_rows
FROM account a
JOIN orders o ON o.account_id = a.id;

SELECT c.name, sum(a.cash_balance) AS cash
FROM customer c
JOIN account a ON a.customer_id = c.id
JOIN orders o ON o.account_id = a.id
GROUP BY c.id, c.name
ORDER BY c.id;

SELECT c.name, sum(a.cash_balance) AS cash
FROM customer c
JOIN account a ON a.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

SELECT c.name, sum(a.cash_balance) AS cash, sum(o.n) AS orders
FROM customer c
JOIN account a ON a.customer_id = c.id
JOIN (SELECT account_id, count(*) AS n FROM orders GROUP BY account_id) o ON o.account_id = a.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- 5. window functions: aggregate without collapsing the rows
SELECT account_id, count(*) AS orders, sum(qty * price) AS traded
FROM orders
WHERE account_id IN (101, 102)
GROUP BY account_id
ORDER BY account_id;

SELECT account_id, id AS order_id, qty * price AS value,
       sum(qty * price) OVER (PARTITION BY account_id ORDER BY created_at) AS running_total
FROM orders
WHERE account_id IN (101, 102)
ORDER BY account_id, created_at;

SELECT symbol, order_id, qty
FROM (
  SELECT symbol, id AS order_id, qty,
         rank() OVER (PARTITION BY symbol ORDER BY qty DESC) AS size_rank
  FROM orders
  WHERE status = 'filled'
) ranked
WHERE size_rank = 1
ORDER BY symbol;

-- 6. subqueries
SELECT id, symbol, qty
FROM orders
WHERE qty > (SELECT avg(qty) FROM orders)
ORDER BY id;

SELECT o.id, o.symbol, o.qty
FROM orders o
WHERE o.qty > (SELECT avg(x.qty) FROM orders x WHERE x.symbol = o.symbol)
ORDER BY o.id;

SELECT c.name, o.id AS order_id
FROM customer c
JOIN account a ON a.customer_id = c.id
JOIN orders o ON o.account_id = a.id
WHERE o.status = 'open'
ORDER BY c.id, o.id;

SELECT c.name
FROM customer c
WHERE EXISTS (
  SELECT 1
  FROM account a
  JOIN orders o ON o.account_id = a.id
  WHERE a.customer_id = c.id AND o.status = 'open'
)
ORDER BY c.id;

SELECT i.symbol
FROM instrument i
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.symbol = i.symbol)
ORDER BY i.symbol;
