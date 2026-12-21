# demo-db

PostgreSQL 17 demo database used by the Database blog series. Every post quotes SQL from
`NN-*.sql` here and the output from `out/NN.txt`.

Run (needs Docker):

    bash demo-db/capture.sh 01

This starts the container (host port 127.0.0.1:55432, no volume), resets schema `public`, loads `schema.sql`,
runs `demo-db/01-*.sql` and writes `demo-db/out/01.txt` (stdout + stderr). Safe to repeat;
output is reproducible (fixed timestamps, every SELECT has ORDER BY).

Schema: a small brokerage. `customer(id, name, email UNIQUE)`, `account(id, customer_id FK,
cash_balance CHECK >= 0)`, `instrument(symbol PK, name, exchange)`,
`orders(id, account_id FK, symbol FK, side, qty, price, status, created_at)`,
`trade(id, order_id FK, qty, price, executed_at)`. Seed: 5 customers, 6 accounts,
6 instruments, 30 orders.

Stop: `docker compose -f demo-db/compose.yml down`.
