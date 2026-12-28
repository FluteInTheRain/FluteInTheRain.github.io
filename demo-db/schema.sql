-- Demo brokerage schema (PostgreSQL 17). Loaded fresh before every post file.

CREATE TABLE customer (
    id    integer PRIMARY KEY,
    name  text NOT NULL,
    email text NOT NULL UNIQUE
);

CREATE TABLE account (
    id           integer PRIMARY KEY,
    customer_id  integer NOT NULL REFERENCES customer (id),
    cash_balance numeric(14,2) NOT NULL CHECK (cash_balance >= 0)
);

CREATE TABLE instrument (
    symbol   text PRIMARY KEY,
    name     text NOT NULL,
    exchange text NOT NULL
);

CREATE TABLE orders (
    id         integer PRIMARY KEY,
    account_id integer NOT NULL REFERENCES account (id),
    symbol     text NOT NULL REFERENCES instrument (symbol),
    side       text NOT NULL CHECK (side IN ('buy', 'sell')),
    qty        integer NOT NULL CHECK (qty > 0),
    price      numeric(10,2) NOT NULL,
    status     text NOT NULL,
    created_at timestamp NOT NULL
);

CREATE TABLE trade (
    id          integer PRIMARY KEY,
    order_id    integer NOT NULL REFERENCES orders (id),
    qty         integer NOT NULL CHECK (qty > 0),
    price       numeric(10,2) NOT NULL,
    executed_at timestamp NOT NULL
);

INSERT INTO customer (id, name, email) VALUES
    (1, 'An Nguyen',  'an@example.com'),
    (2, 'Binh Tran',  'binh@example.com'),
    (3, 'Chi Le',     'chi@example.com'),
    (4, 'Dung Pham',  'dung@example.com'),
    (5, 'Em Vo',      'em@example.com');

INSERT INTO account (id, customer_id, cash_balance) VALUES
    (101, 1, 50000.00),
    (102, 2, 12000.00),
    (103, 3, 80000.00),
    (104, 4,  5000.00),
    (105, 5, 20000.00),
    (106, 1,  7500.00);

INSERT INTO instrument (symbol, name, exchange) VALUES
    ('FPT', 'FPT Corporation',        'HOSE'),
    ('VCB', 'Vietcombank',            'HOSE'),
    ('VNM', 'Vinamilk',               'HOSE'),
    ('HPG', 'Hoa Phat Group',         'HOSE'),
    ('SHB', 'SHB Bank',               'HNX'),
    ('PVS', 'PetroVietnam Technical', 'HNX');

INSERT INTO orders (id, account_id, symbol, side, qty, price, status, created_at) VALUES
    ( 1, 101, 'FPT', 'buy',  100, 120.50, 'filled',    '2026-03-02 09:15:00'),
    ( 2, 101, 'VCB', 'buy',  200,  95.20, 'filled',    '2026-03-02 09:20:00'),
    ( 3, 102, 'HPG', 'buy',  500,  27.10, 'filled',    '2026-03-02 09:31:00'),
    ( 4, 103, 'VNM', 'buy',  300,  68.00, 'filled',    '2026-03-02 10:02:00'),
    ( 5, 104, 'SHB', 'buy', 1000,  11.40, 'filled',    '2026-03-02 10:45:00'),
    ( 6, 105, 'PVS', 'buy',  200,  35.80, 'cancelled', '2026-03-02 11:05:00'),
    ( 7, 101, 'FPT', 'sell',  50, 123.00, 'filled',    '2026-03-03 09:16:00'),
    ( 8, 102, 'HPG', 'sell', 200,  27.60, 'filled',    '2026-03-03 09:40:00'),
    ( 9, 103, 'VCB', 'buy',  100,  95.90, 'filled',    '2026-03-03 10:10:00'),
    (10, 104, 'SHB', 'sell', 400,  11.70, 'filled',    '2026-03-03 13:05:00'),
    (11, 105, 'FPT', 'buy',   80, 122.40, 'filled',    '2026-03-03 13:30:00'),
    (12, 106, 'VNM', 'buy',  100,  67.50, 'filled',    '2026-03-03 14:00:00'),
    (13, 101, 'PVS', 'buy',  300,  35.20, 'filled',    '2026-03-04 09:18:00'),
    (14, 102, 'VCB', 'buy',   50,  96.40, 'open',      '2026-03-04 09:25:00'),
    (15, 103, 'FPT', 'sell',  60, 124.10, 'filled',    '2026-03-04 09:50:00'),
    (16, 104, 'HPG', 'buy',  300,  27.30, 'filled',    '2026-03-04 10:20:00'),
    (17, 105, 'SHB', 'buy',  600,  11.55, 'filled',    '2026-03-04 10:55:00'),
    (18, 106, 'FPT', 'buy',   40, 124.80, 'open',      '2026-03-04 11:10:00'),
    (19, 101, 'VNM', 'sell',  80,  68.40, 'filled',    '2026-03-05 09:17:00'),
    (20, 102, 'PVS', 'sell', 100,  35.90, 'cancelled', '2026-03-05 09:35:00'),
    (21, 103, 'HPG', 'buy',  400,  27.00, 'filled',    '2026-03-05 10:00:00'),
    (22, 104, 'VCB', 'buy',   60,  96.00, 'filled',    '2026-03-05 10:30:00'),
    (23, 105, 'VNM', 'sell', 100,  68.80, 'filled',    '2026-03-05 13:15:00'),
    (24, 106, 'SHB', 'buy',  500,  11.60, 'filled',    '2026-03-05 13:45:00'),
    (25, 101, 'HPG', 'buy',  250,  27.20, 'filled',    '2026-03-06 09:21:00'),
    (26, 102, 'FPT', 'buy',   30, 125.00, 'open',      '2026-03-06 09:33:00'),
    (27, 103, 'PVS', 'buy',  150,  35.50, 'filled',    '2026-03-06 10:05:00'),
    (28, 104, 'FPT', 'buy',   20, 125.60, 'filled',    '2026-03-06 10:40:00'),
    (29, 105, 'VCB', 'sell',  50,  96.80, 'filled',    '2026-03-06 11:00:00'),
    (30, 106, 'HPG', 'sell', 100,  27.50, 'filled',    '2026-03-06 13:20:00');

-- one trade per filled order, executed one minute after the order, at the order price
INSERT INTO trade (id, order_id, qty, price, executed_at)
SELECT row_number() OVER (ORDER BY id), id, qty, price, created_at + interval '1 minute'
FROM orders
WHERE status = 'filled'
ORDER BY id;
