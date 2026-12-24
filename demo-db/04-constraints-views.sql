SET client_min_messages = warning;
DROP ROLE IF EXISTS report_reader;

\echo == NOT NULL ==
\set ON_ERROR_STOP 0
INSERT INTO customer (id, name, email) VALUES (6, NULL, 'f@example.com');
\set ON_ERROR_STOP 1

\echo == CHECK on a column that already has one ==
\set ON_ERROR_STOP 0
INSERT INTO account (id, customer_id, cash_balance) VALUES (107, 1, -50.00);
\set ON_ERROR_STOP 1

\echo == a CHECK added later is tested against the rows already there ==
ALTER TABLE orders ADD CONSTRAINT orders_status_known
    CHECK (status IN ('open', 'filled', 'cancelled'));
\set ON_ERROR_STOP 0
ALTER TABLE orders ADD CONSTRAINT orders_price_ceiling CHECK (price < 100);
INSERT INTO orders (id, account_id, symbol, side, qty, price, status, created_at)
VALUES (31, 101, 'FPT', 'buy', 10, 120.00, 'pending', '2026-03-09 09:00:00');
\set ON_ERROR_STOP 1

\echo == UNIQUE allows many NULLs ==
CREATE TABLE promo (id integer PRIMARY KEY, code text UNIQUE);
INSERT INTO promo (id, code) VALUES (1, NULL), (2, NULL);
SELECT id, code FROM promo ORDER BY id;

\echo == ON DELETE RESTRICT ==
ALTER TABLE account DROP CONSTRAINT account_customer_id_fkey;
ALTER TABLE account ADD CONSTRAINT account_customer_id_fkey
    FOREIGN KEY (customer_id) REFERENCES customer (id) ON DELETE RESTRICT;
\set ON_ERROR_STOP 0
DELETE FROM customer WHERE id = 1;
\set ON_ERROR_STOP 1

\echo == what CASCADE down every level would remove for customer 1 ==
SELECT count(DISTINCT a.id) AS accounts, count(DISTINCT o.id) AS orders, count(t.id) AS trades
FROM account a
LEFT JOIN orders o ON o.account_id = a.id
LEFT JOIN trade t ON t.order_id = o.id
WHERE a.customer_id = 1;

\echo == ON DELETE CASCADE ==
CREATE TABLE price_alert (
    id         integer PRIMARY KEY,
    account_id integer NOT NULL REFERENCES account (id) ON DELETE CASCADE,
    symbol     text NOT NULL REFERENCES instrument (symbol),
    target     numeric(10,2) NOT NULL
);
INSERT INTO account (id, customer_id, cash_balance) VALUES (107, 5, 1000.00);
INSERT INTO price_alert (id, account_id, symbol, target) VALUES
    (1, 107, 'FPT', 130.00),
    (2, 107, 'VNM',  70.00),
    (3, 102, 'HPG',  30.00);
SELECT id, account_id, symbol FROM price_alert ORDER BY id;
DELETE FROM account WHERE id = 107;
SELECT id, account_id, symbol FROM price_alert ORDER BY id;

\echo == ON DELETE SET NULL ==
ALTER TABLE customer ADD COLUMN referred_by integer REFERENCES customer (id) ON DELETE SET NULL;
INSERT INTO customer (id, name, email, referred_by) VALUES
    (6, 'Phuc Do', 'phuc@example.com', 1),
    (7, 'Quy Ha',  'quy@example.com',  6);
SELECT id, name, referred_by FROM customer WHERE id >= 6 ORDER BY id;
DELETE FROM customer WHERE id = 6;
SELECT id, name, referred_by FROM customer WHERE id >= 6 ORDER BY id;

\echo == float versus numeric ==
SELECT 0.1::float8 + 0.2::float8 AS float_sum, 0.1::numeric + 0.2::numeric AS numeric_sum;
SELECT 0.1::float8 + 0.2::float8 = 0.3::float8 AS float_equal,
       0.1::numeric + 0.2::numeric = 0.3::numeric AS numeric_equal;
SELECT sum(0.10::float8) AS float_total, sum(0.10::numeric) AS numeric_total
FROM generate_series(1, 1000000);

\echo == numeric rounds, trunc cuts ==
SELECT 124.8765::numeric(10,2) AS stored, trunc(124.8765, 2) AS truncated;

\echo == varchar(n) is only a length check ==
CREATE TABLE type_demo (code varchar(3), note text);
\set ON_ERROR_STOP 0
INSERT INTO type_demo (code, note) VALUES ('ABCD', 'four letters');
\set ON_ERROR_STOP 1

\echo == timestamp versus timestamptz ==
CREATE TABLE clock_demo (ts timestamp, tstz timestamptz);
SET TimeZone = 'UTC';
INSERT INTO clock_demo (ts, tstz) VALUES ('2026-03-02 09:15:00+07', '2026-03-02 09:15:00+07');
SELECT ts, tstz FROM clock_demo;
SET TimeZone = 'Asia/Ho_Chi_Minh';
SELECT ts, tstz FROM clock_demo;
RESET TimeZone;

\echo == a view is a saved query ==
CREATE VIEW customer_cash AS
SELECT c.id, c.name, sum(a.cash_balance) AS total_cash
FROM customer c
JOIN account a ON a.customer_id = c.id
GROUP BY c.id, c.name;
SELECT id, name, total_cash FROM customer_cash ORDER BY id;
SELECT definition FROM pg_views WHERE viewname = 'customer_cash';

\echo == the view follows the base table ==
UPDATE account SET cash_balance = cash_balance + 1000 WHERE id = 104;
SELECT id, name, total_cash FROM customer_cash WHERE id = 4;

\echo == a materialized view is a stored copy ==
CREATE MATERIALIZED VIEW volume_by_symbol AS
SELECT o.symbol, sum(t.qty) AS shares
FROM trade t
JOIN orders o ON o.id = t.order_id
GROUP BY o.symbol;
SELECT symbol, shares FROM volume_by_symbol ORDER BY symbol;
INSERT INTO orders (id, account_id, symbol, side, qty, price, status, created_at)
VALUES (32, 101, 'FPT', 'buy', 1000, 126.00, 'filled', '2026-03-09 09:30:00');
INSERT INTO trade (id, order_id, qty, price, executed_at)
VALUES (100, 32, 1000, 126.00, '2026-03-09 09:31:00');
SELECT symbol, shares FROM volume_by_symbol WHERE symbol = 'FPT';
REFRESH MATERIALIZED VIEW volume_by_symbol;
SELECT symbol, shares FROM volume_by_symbol WHERE symbol = 'FPT';

\echo == a role that can read the view and nothing else ==
CREATE ROLE report_reader NOLOGIN;
GRANT SELECT ON customer_cash TO report_reader;
\dp customer_cash
SET ROLE report_reader;
SELECT id, name, total_cash FROM customer_cash ORDER BY id;
\set ON_ERROR_STOP 0
SELECT id, cash_balance FROM account ORDER BY id;
\set ON_ERROR_STOP 1
RESET ROLE;

\echo == taking the right back ==
REVOKE SELECT ON customer_cash FROM report_reader;
SET ROLE report_reader;
\set ON_ERROR_STOP 0
SELECT id, name, total_cash FROM customer_cash ORDER BY id;
\set ON_ERROR_STOP 1
RESET ROLE;

DROP OWNED BY report_reader;
DROP ROLE report_reader;
