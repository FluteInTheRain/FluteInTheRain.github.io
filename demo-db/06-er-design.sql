\echo == one customer, several accounts ==
SELECT c.id, c.name, count(a.id) AS accounts
FROM customer c JOIN account a ON a.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

\echo == 1-1: the profile reuses the customer key ==
CREATE TABLE customer_profile (
    customer_id integer PRIMARY KEY REFERENCES customer (id),
    birth_date  date NOT NULL,
    address     text NOT NULL
);
INSERT INTO customer_profile (customer_id, birth_date, address)
VALUES (1, '1990-04-12', '12 Le Loi, Hanoi');
\set ON_ERROR_STOP 0
INSERT INTO customer_profile (customer_id, birth_date, address)
VALUES (1, '1991-05-01', '3 Tran Phu, Hanoi');
\set ON_ERROR_STOP 1

\echo == N-M: the watchlist junction table ==
CREATE TABLE watchlist (
    customer_id integer NOT NULL REFERENCES customer (id),
    symbol      text NOT NULL REFERENCES instrument (symbol),
    added_on    date NOT NULL,
    PRIMARY KEY (customer_id, symbol)
);
INSERT INTO watchlist (customer_id, symbol, added_on) VALUES
    (1, 'FPT', '2026-03-01'), (1, 'VCB', '2026-03-01'), (1, 'SHB', '2026-03-04'),
    (2, 'FPT', '2026-03-02'), (2, 'HPG', '2026-03-02'),
    (3, 'VNM', '2026-03-03'),
    (4, 'FPT', '2026-03-03'), (4, 'PVS', '2026-03-05');
\d watchlist
\set ON_ERROR_STOP 0
INSERT INTO watchlist (customer_id, symbol, added_on) VALUES (1, 'FPT', '2026-03-09');
\set ON_ERROR_STOP 1
SELECT c.name
FROM watchlist w JOIN customer c ON c.id = w.customer_id
WHERE w.symbol = 'FPT'
ORDER BY c.name;
SELECT i.symbol, count(w.customer_id) AS watchers
FROM instrument i LEFT JOIN watchlist w ON w.symbol = i.symbol
GROUP BY i.symbol
ORDER BY i.symbol;

\echo == weak entity: the fills of an order ==
CREATE TABLE order_fill (
    order_id integer NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    fill_no  integer NOT NULL,
    qty      integer NOT NULL CHECK (qty > 0),
    price    numeric(10,2) NOT NULL,
    PRIMARY KEY (order_id, fill_no)
);
INSERT INTO orders (id, account_id, symbol, side, qty, price, status, created_at)
VALUES (31, 101, 'FPT', 'buy', 100, 121.00, 'filled', '2026-03-09 09:00:00');
INSERT INTO order_fill (order_id, fill_no, qty, price) VALUES
    (1, 1, 100, 120.50),
    (31, 1, 60, 121.00),
    (31, 2, 40, 121.00);
SELECT order_id, fill_no, qty, price FROM order_fill ORDER BY order_id, fill_no;
\set ON_ERROR_STOP 0
INSERT INTO order_fill (order_id, fill_no, qty, price) VALUES (31, 2, 10, 121.00);
INSERT INTO order_fill (order_id, fill_no, qty, price) VALUES (99, 1, 10, 121.00);
\set ON_ERROR_STOP 1
DELETE FROM orders WHERE id = 31;
SELECT order_id, fill_no, qty, price FROM order_fill ORDER BY order_id, fill_no;

\echo == watched but never traded ==
SELECT c.name, w.symbol
FROM watchlist w JOIN customer c ON c.id = w.customer_id
WHERE NOT EXISTS (
    SELECT 1
    FROM orders o JOIN account a ON a.id = o.account_id
    WHERE a.customer_id = w.customer_id AND o.symbol = w.symbol)
ORDER BY c.name, w.symbol;
