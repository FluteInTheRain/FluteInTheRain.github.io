\set QUIET off

\echo == DDL: define a new table ==
CREATE TABLE price_alert (
    id           integer PRIMARY KEY,
    account_id   integer NOT NULL REFERENCES account (id),
    symbol       text REFERENCES instrument (symbol),
    target_price numeric(10,2),
    note         text
);

\echo == DDL changed the catalog ==
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'price_alert'
ORDER BY ordinal_position;

\echo == DML: add rows ==
INSERT INTO price_alert (id, account_id, symbol, target_price, note) VALUES
    (1, 101, 'FPT', 130.00, 'take profit'),
    (2, 101, 'VCB', NULL,   'price not decided'),
    (3, 102, 'HPG',  28.00, NULL),
    (4, 103, 'FPT', 118.00, 'buy the dip'),
    (5, 104, 'SHB', NULL,   NULL),
    (6, 105, 'FPT', 130.00, NULL);

\echo == DML: change one row ==
UPDATE price_alert SET note = 'sell above 28' WHERE id = 3;

\echo == SELECT-FROM-WHERE ==
SELECT id, account_id, side, qty, price
FROM orders
WHERE symbol = 'FPT' AND status = 'filled'
ORDER BY id;

\echo == UPDATE without WHERE, rolled back ==
BEGIN;
UPDATE price_alert SET target_price = 0;
SELECT id, target_price FROM price_alert ORDER BY id;
ROLLBACK;
SELECT id, target_price FROM price_alert ORDER BY id;

\echo == an alias does not exist yet in WHERE ==
\set ON_ERROR_STOP 0
SELECT id, qty * price AS value
FROM orders
WHERE value > 20000
ORDER BY id;
\set ON_ERROR_STOP 1

\echo == the same filter, written on the expression ==
SELECT id, qty * price AS value
FROM orders
WHERE qty * price > 20000
ORDER BY value DESC, id;

\echo == DISTINCT ==
SELECT DISTINCT symbol
FROM orders
WHERE status = 'filled'
ORDER BY symbol;

\echo == ORDER BY and LIMIT ==
SELECT id, symbol, qty * price AS value
FROM orders
ORDER BY value DESC, id
LIMIT 3;

\echo == NULL sorts after the numbers ==
SELECT id, symbol, target_price
FROM price_alert
ORDER BY target_price, id;

\echo == = NULL finds nothing ==
SELECT id, symbol
FROM price_alert
WHERE target_price = NULL
ORDER BY id;

\echo == IS NULL finds the rows ==
SELECT id, symbol
FROM price_alert
WHERE target_price IS NULL
ORDER BY id;

\echo == not equal also drops NULL ==
SELECT id, symbol, target_price
FROM price_alert
WHERE target_price <> 130
ORDER BY id;

\echo == NOT IN before any NULL ==
SELECT symbol, name
FROM instrument
WHERE symbol NOT IN (SELECT symbol FROM price_alert)
ORDER BY symbol;

\echo == one alert with no symbol ==
INSERT INTO price_alert (id, account_id, symbol, target_price, note)
VALUES (7, 106, NULL, 150.00, 'any instrument');

\echo == NOT IN after the NULL ==
SELECT symbol, name
FROM instrument
WHERE symbol NOT IN (SELECT symbol FROM price_alert)
ORDER BY symbol;

\echo == NOT IN with NULL filtered out ==
SELECT symbol, name
FROM instrument
WHERE symbol NOT IN (SELECT symbol FROM price_alert WHERE symbol IS NOT NULL)
ORDER BY symbol;
