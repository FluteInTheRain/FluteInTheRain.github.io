-- Post 15: the interview round on duplicate signups. schema.sql is unchanged.
\pset null NULL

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

SELECT indexname FROM pg_indexes WHERE tablename = 'signup' ORDER BY indexname;

INSERT INTO signup (id, email, source) VALUES (10, 'An@example.com', 'app');

DELETE FROM signup WHERE id = 10;

CREATE UNIQUE INDEX signup_email_lower_key ON signup (lower(email));

\set ON_ERROR_STOP off
INSERT INTO signup (id, email, source) VALUES (11, 'An@example.com', 'app');
\set ON_ERROR_STOP on
