-- Bulk data for posts 8-11 (storage, indexes, query processing, optimization).
-- Loaded by capture.sh after schema.sql when a post file's first line is: -- needs: bulk
-- Deterministic: fixed seed, no now(). Adds 1,000 customers/accounts and 1,000,000 orders.
SELECT setseed(0.42);

INSERT INTO customer (id, name, email)
SELECT 1000 + g, 'Customer ' || g, 'c' || g || '@example.com'
FROM generate_series(1, 1000) AS g;

INSERT INTO account (id, customer_id, cash_balance)
SELECT 10000 + g, 1000 + g, round((random() * 100000)::numeric, 2)
FROM generate_series(1, 1000) AS g;

INSERT INTO orders (id, account_id, symbol, side, qty, price, status, created_at)
SELECT 1000 + g,
       10000 + 1 + floor(random() * 1000)::int,
       (ARRAY['FPT','VCB','VNM','HPG','SHB','PVS'])[1 + floor(random() * 6)::int],
       CASE WHEN random() < 0.5 THEN 'buy' ELSE 'sell' END,
       (1 + floor(random() * 50)::int) * 100,
       round((10 + random() * 140)::numeric, 2),
       CASE WHEN random() < 0.90 THEN 'filled' WHEN random() < 0.7 THEN 'cancelled' ELSE 'open' END,
       timestamp '2026-01-02 09:00' + (g * interval '13 seconds')
FROM generate_series(1, 1000000) AS g;

ANALYZE;
