-- Post 14 (db-recovery). capture-14.sh runs each "-- step:" block in order against its own throwaway
-- container (a crash is part of the demo, so it never touches the shared one). Not run by capture.sh.

-- step: settings
SELECT name, setting, unit
FROM pg_settings
WHERE name IN ('fsync', 'synchronous_commit', 'full_page_writes', 'wal_level', 'checkpoint_timeout', 'max_wal_size')
ORDER BY name;

-- step: wal_insert
SELECT pg_current_wal_lsn() AS before_lsn \gset
INSERT INTO account (id, customer_id, cash_balance) VALUES (107, 1, 1000.00);
SELECT pg_current_wal_lsn() AS after_lsn \gset
SELECT pg_walfile_name(:'after_lsn') AS wal_file,
       pg_wal_lsn_diff(:'after_lsn', :'before_lsn') AS wal_bytes;

-- step: checkpoint
CHECKPOINT;

-- step: committed
INSERT INTO account (id, customer_id, cash_balance) VALUES (108, 2, 2500.00);

-- step: dirty
CREATE EXTENSION pg_buffercache;
SELECT count(*) FILTER (WHERE b.isdirty) AS dirty_pages_of_account
FROM pg_buffercache b
JOIN pg_class c ON b.relfilenode = pg_relation_filenode(c.oid)
WHERE c.relname = 'account';

-- step: uncommitted
BEGIN;
INSERT INTO account (id, customer_id, cash_balance) VALUES (109, 3, 9900.00);

-- step: after_restart
SELECT id, customer_id, cash_balance
FROM account
WHERE id >= 107
ORDER BY id;
