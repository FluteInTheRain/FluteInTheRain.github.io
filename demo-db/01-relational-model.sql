\echo == tables ==
\dt

\echo == columns of customer ==
\d customer

\echo == a few rows ==
SELECT id, name, email FROM customer ORDER BY id;

\echo == lookup by primary key ==
SELECT id, name, email FROM customer WHERE id = 3;

\echo == primary key violation ==
\set ON_ERROR_STOP 0
INSERT INTO customer (id, name, email) VALUES (3, 'Duplicate Id', 'dup@example.com');
\set ON_ERROR_STOP 1

\echo == foreign key violation ==
\set ON_ERROR_STOP 0
INSERT INTO account (id, customer_id, cash_balance) VALUES (107, 99, 1000.00);
\set ON_ERROR_STOP 1

\echo == candidate key (unique email) violation ==
\set ON_ERROR_STOP 0
INSERT INTO customer (id, name, email) VALUES (6, 'Another An', 'an@example.com');
\set ON_ERROR_STOP 1
