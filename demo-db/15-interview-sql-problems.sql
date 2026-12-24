-- Post 15: the SQL interview round. Small tables made for the problems; schema.sql is unchanged.
\pset null NULL

-- 1. duplicates
CREATE TABLE signup (id integer PRIMARY KEY, email text, source text NOT NULL);
INSERT INTO signup (id, email, source) VALUES
    (1, 'an@example.com',   'web'),
    (2, 'binh@example.com', 'web'),
    (3, 'an@example.com',   'app'),
    (4, NULL,               'app'),
    (5, 'chi@example.com',  'web'),
    (6, 'an@example.com',   'web'),
    (7, NULL,               'web'),
    (8, 'binh@example.com', 'app');

SELECT email, count(*) AS copies
FROM signup
WHERE email IS NOT NULL
GROUP BY email
HAVING count(*) > 1
ORDER BY email;

SELECT id, email, count(*) AS copies
FROM signup
GROUP BY id, email
HAVING count(*) > 1;

DELETE FROM signup
WHERE id IN (
  SELECT id
  FROM (
    SELECT id, row_number() OVER (PARTITION BY email ORDER BY id) AS copy_no
    FROM signup
    WHERE email IS NOT NULL
  ) numbered
  WHERE copy_no > 1
);

SELECT id, email, source FROM signup ORDER BY id;

ALTER TABLE signup ADD CONSTRAINT signup_email_key UNIQUE (email);

\set ON_ERROR_STOP off
INSERT INTO signup (id, email, source) VALUES (9, 'an@example.com', 'app');
\set ON_ERROR_STOP on

-- 2. rows with no match
CREATE TABLE member (id integer PRIMARY KEY, name text NOT NULL, referred_by integer REFERENCES member (id));
INSERT INTO member (id, name, referred_by) VALUES
    (1, 'An',   NULL),
    (2, 'Binh', 1),
    (3, 'Chi',  1),
    (4, 'Dung', 2),
    (5, 'Em',   NULL);

SELECT id, name, referred_by FROM member ORDER BY id;

SELECT id, name
FROM member
WHERE id NOT IN (SELECT referred_by FROM member)
ORDER BY id;

SELECT m.id, m.name
FROM member m
WHERE NOT EXISTS (SELECT 1 FROM member r WHERE r.referred_by = m.id)
ORDER BY m.id;

-- 3. Nth highest
CREATE TABLE broker_fee (broker text PRIMARY KEY, amount integer);
INSERT INTO broker_fee (broker, amount) VALUES
    ('An', 900), ('Binh', 900), ('Chi', 700), ('Dung', 700), ('Em', 500);

SELECT broker, amount FROM broker_fee ORDER BY broker;

SELECT amount
FROM broker_fee
ORDER BY amount DESC
LIMIT 1 OFFSET 1;

SELECT broker, amount
FROM (
  SELECT broker, amount, dense_rank() OVER (ORDER BY amount DESC) AS place
  FROM broker_fee
) ranked
WHERE place = 2
ORDER BY broker;

SELECT broker, amount,
       row_number() OVER (ORDER BY amount DESC, broker) AS row_no,
       rank()       OVER (ORDER BY amount DESC)         AS rnk,
       dense_rank() OVER (ORDER BY amount DESC)         AS dense
FROM broker_fee
ORDER BY amount DESC, broker;

-- 4. top N per group
SELECT symbol, id, qty
FROM (
  SELECT symbol, id, qty,
         row_number() OVER (PARTITION BY symbol ORDER BY qty DESC, id) AS row_no
  FROM orders
  WHERE status = 'filled' AND symbol IN ('SHB', 'VNM')
) ranked
WHERE row_no <= 2
ORDER BY symbol, row_no;

\set ON_ERROR_STOP off
SELECT symbol, id, qty
FROM orders
WHERE row_number() OVER (PARTITION BY symbol ORDER BY qty DESC) <= 2;
\set ON_ERROR_STOP on

SELECT symbol, id, qty,
       row_number() OVER (PARTITION BY symbol ORDER BY qty DESC, id) AS row_no,
       rank()       OVER (PARTITION BY symbol ORDER BY qty DESC)     AS rnk
FROM orders
WHERE status = 'filled' AND symbol IN ('SHB', 'VNM')
ORDER BY symbol, qty DESC, id;

CREATE INDEX orders_filled_size ON orders (symbol, qty DESC, id) WHERE status = 'filled';

-- 5. consecutive days
CREATE TABLE login (account_id integer NOT NULL, day date NOT NULL);
INSERT INTO login (account_id, day) VALUES
    (101, '2026-03-02'), (101, '2026-03-03'), (101, '2026-03-03'), (101, '2026-03-04'), (101, '2026-03-06'),
    (102, '2026-03-02'), (102, '2026-03-04'), (102, '2026-03-05'),
    (103, '2026-03-02'), (103, '2026-03-03'), (103, '2026-03-05'), (103, '2026-03-06');

SELECT day, row_number() OVER (ORDER BY day) AS row_no,
       day - row_number() OVER (ORDER BY day)::int AS island
FROM (SELECT DISTINCT day FROM login WHERE account_id = 101) d
ORDER BY day;

SELECT day, row_number() OVER (ORDER BY day) AS row_no,
       day - row_number() OVER (ORDER BY day)::int AS island
FROM login
WHERE account_id = 101
ORDER BY day, row_no;

WITH days AS (
  SELECT DISTINCT account_id, day FROM login
), marked AS (
  SELECT account_id, day,
         day - row_number() OVER (PARTITION BY account_id ORDER BY day)::int AS island
  FROM days
), streaks AS (
  SELECT account_id, count(*) AS streak
  FROM marked
  GROUP BY account_id, island
)
SELECT account_id, max(streak) AS longest
FROM streaks
GROUP BY account_id
ORDER BY account_id;
