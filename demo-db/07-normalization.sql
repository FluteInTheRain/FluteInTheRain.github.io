-- Post 7: normalization. A flat report table, its three anomalies, the normal forms, lossless splits, one denormalized copy.
\pset null NULL

\echo == 1. the flat table ==
CREATE TABLE order_report (
    order_id       integer PRIMARY KEY,
    customer_id    integer NOT NULL,
    customer_name  text NOT NULL,
    customer_email text NOT NULL,
    symbol         text NOT NULL,
    qty            integer NOT NULL,
    price          numeric(10,2) NOT NULL
);

INSERT INTO order_report
SELECT o.id, c.id, c.name, c.email, o.symbol, o.qty, o.price
FROM orders o
JOIN account a ON a.id = o.account_id
JOIN customer c ON c.id = a.customer_id
WHERE o.id IN (1, 2, 3, 7, 11);

SELECT * FROM order_report ORDER BY order_id;

\echo == 2. functional dependencies in the data ==
SELECT customer_id,
       count(DISTINCT customer_email) AS emails,
       count(DISTINCT symbol) AS symbols
FROM order_report
GROUP BY customer_id
ORDER BY customer_id;

\echo == 3. split into two tables (taken from the rows above, before any change) ==
CREATE TABLE report_customer (
    id    integer PRIMARY KEY,
    name  text NOT NULL,
    email text NOT NULL UNIQUE
);

CREATE TABLE report_order (
    order_id    integer PRIMARY KEY,
    customer_id integer NOT NULL REFERENCES report_customer (id),
    symbol      text NOT NULL,
    qty         integer NOT NULL,
    price       numeric(10,2) NOT NULL
);

INSERT INTO report_customer
SELECT DISTINCT customer_id, customer_name, customer_email FROM order_report;

INSERT INTO report_order
SELECT order_id, customer_id, symbol, qty, price FROM order_report;

\echo == 4. lossless: join the two back and compare with the original, both directions ==
SELECT o.order_id, o.customer_id, c.name, c.email, o.symbol, o.qty, o.price
FROM report_order o
JOIN report_customer c ON c.id = o.customer_id
EXCEPT
SELECT order_id, customer_id, customer_name, customer_email, symbol, qty, price
FROM order_report;

SELECT order_id, customer_id, customer_name, customer_email, symbol, qty, price
FROM order_report
EXCEPT
SELECT o.order_id, o.customer_id, c.name, c.email, o.symbol, o.qty, o.price
FROM report_order o
JOIN report_customer c ON c.id = o.customer_id;

\echo == 5. a lossy split: the shared column symbol is a key of neither piece ==
SELECT a.customer_id, a.symbol, b.qty
FROM (SELECT DISTINCT customer_id, symbol FROM order_report) a
JOIN (SELECT DISTINCT symbol, qty FROM order_report) b ON b.symbol = a.symbol
EXCEPT
SELECT customer_id, symbol, qty FROM order_report
ORDER BY customer_id, symbol, qty;

\echo == 6. update anomaly on the flat table ==
UPDATE order_report SET customer_email = 'an.new@example.com' WHERE order_id = 1;

SELECT order_id, customer_id, customer_email FROM order_report ORDER BY order_id;

\echo == 7. insert anomaly on the flat table ==
\set ON_ERROR_STOP 0
INSERT INTO order_report (customer_id, customer_name, customer_email)
VALUES (6, 'Giang Do', 'giang@example.com');
\set ON_ERROR_STOP 1

\echo == 8. delete anomaly on the flat table ==
DELETE FROM order_report WHERE order_id = 3;

SELECT DISTINCT customer_id, customer_name FROM order_report ORDER BY customer_id;

\echo == 9. the same three actions on the split tables ==
UPDATE report_customer SET email = 'an.new@example.com' WHERE id = 1;

INSERT INTO report_customer (id, name, email) VALUES (6, 'Giang Do', 'giang@example.com');

DELETE FROM report_order WHERE order_id = 3;

SELECT id, name, email FROM report_customer ORDER BY id;

\echo == 10. 1NF: a comma list in one cell ==
CREATE TABLE watch_flat (
    customer_id integer PRIMARY KEY REFERENCES customer (id),
    symbols     text NOT NULL
);

INSERT INTO watch_flat VALUES (1, 'FPT,VCB,FTP'), (2, 'HPG'), (3, 'VCB,VNM');

SELECT customer_id, symbols FROM watch_flat ORDER BY customer_id;

CREATE TABLE watch (
    customer_id integer REFERENCES customer (id),
    symbol      text REFERENCES instrument (symbol),
    PRIMARY KEY (customer_id, symbol)
);

INSERT INTO watch VALUES (1, 'FPT'), (1, 'VCB'), (2, 'HPG'), (3, 'VCB'), (3, 'VNM');

\set ON_ERROR_STOP 0
INSERT INTO watch VALUES (1, 'FTP');
\set ON_ERROR_STOP 1

SELECT customer_id FROM watch WHERE symbol = 'VCB' ORDER BY customer_id;

\echo == 11. 2NF: the name depends on part of the key ==
CREATE TABLE holding_flat (
    account_id      integer,
    symbol          text,
    qty             integer NOT NULL,
    instrument_name text NOT NULL,
    PRIMARY KEY (account_id, symbol)
);

INSERT INTO holding_flat VALUES
    (101, 'FPT',  50, 'FPT Corporation'),
    (101, 'VCB', 200, 'Vietcombank'),
    (102, 'HPG', 300, 'Hoa Phat Group'),
    (103, 'FPT', 100, 'FPT Corporation');

SELECT * FROM holding_flat ORDER BY account_id, symbol;

SELECT symbol, count(DISTINCT instrument_name) AS names
FROM holding_flat
GROUP BY symbol
ORDER BY symbol;

CREATE TABLE holding (
    account_id integer,
    symbol     text REFERENCES instrument (symbol),
    qty        integer NOT NULL,
    PRIMARY KEY (account_id, symbol)
);

INSERT INTO holding SELECT account_id, symbol, qty FROM holding_flat;

SELECT h.account_id, h.symbol, h.qty, i.name
FROM holding h
JOIN instrument i ON i.symbol = h.symbol
ORDER BY h.account_id, h.symbol;

\echo == 12. BCNF: a determinant that is not a candidate key ==
CREATE TABLE coverage_flat (
    account_id integer,
    symbol     text,
    analyst    text NOT NULL,
    PRIMARY KEY (account_id, symbol),
    UNIQUE (account_id, analyst)
);

INSERT INTO coverage_flat VALUES
    (101, 'FPT', 'Ha'),
    (101, 'VCB', 'Minh'),
    (102, 'FPT', 'Ha'),
    (103, 'VCB', 'Minh'),
    (103, 'HPG', 'Lan');

SELECT analyst, count(DISTINCT symbol) AS symbols
FROM coverage_flat
GROUP BY analyst
ORDER BY analyst;

CREATE TABLE analyst_symbol (
    analyst text PRIMARY KEY,
    symbol  text NOT NULL
);

CREATE TABLE account_analyst (
    account_id integer,
    analyst    text REFERENCES analyst_symbol (analyst),
    PRIMARY KEY (account_id, analyst)
);

INSERT INTO analyst_symbol SELECT DISTINCT analyst, symbol FROM coverage_flat;

INSERT INTO account_analyst SELECT account_id, analyst FROM coverage_flat;

INSERT INTO analyst_symbol VALUES ('Quan', 'VNM');

\echo == the price of the BCNF split: no key stops two analysts on one symbol for one account ==
INSERT INTO analyst_symbol VALUES ('Tu', 'FPT');

INSERT INTO account_analyst VALUES (101, 'Tu');

SELECT aa.account_id, s.symbol, aa.analyst
FROM account_analyst aa
JOIN analyst_symbol s ON s.analyst = aa.analyst
WHERE aa.account_id = 101
ORDER BY s.symbol, aa.analyst;

\echo == 13. denormalize on purpose: a copy that must be refreshed ==
CREATE MATERIALIZED VIEW order_report_mv AS
SELECT o.id AS order_id, c.id AS customer_id, c.name AS customer_name, c.email AS customer_email,
       o.symbol, o.qty, o.price
FROM orders o
JOIN account a ON a.id = o.account_id
JOIN customer c ON c.id = a.customer_id
WHERE o.id IN (1, 2, 3, 7, 11);

UPDATE customer SET email = 'an.new@example.com' WHERE id = 1;

SELECT order_id, customer_id, customer_email FROM order_report_mv ORDER BY order_id;

REFRESH MATERIALIZED VIEW order_report_mv;

SELECT order_id, customer_id, customer_email FROM order_report_mv ORDER BY order_id;
