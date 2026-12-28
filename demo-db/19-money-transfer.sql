-- Post 19 (db-interview-review-engine): the statements a candidate writes in the round, then where a committed
-- change lives and the setting that trades safety for speed. The two-session demos are in 19r-transfer-money.steps.

BEGIN;
UPDATE account SET cash_balance = cash_balance - 2000 WHERE id = 101;
UPDATE account SET cash_balance = cash_balance + 2000 WHERE id = 106;
COMMIT;

BEGIN;
SELECT cash_balance FROM account WHERE id = 105;
-- the application computes 20000 - 2000 and sends the result
UPDATE account SET cash_balance = 18000 WHERE id = 105;
COMMIT;

BEGIN;
UPDATE account SET cash_balance = cash_balance - 2000
WHERE id = 105 AND cash_balance >= 2000
RETURNING cash_balance;
UPDATE account SET cash_balance = cash_balance + 2000 WHERE id = 102;
COMMIT;

BEGIN;
SELECT cash_balance FROM account WHERE id = 103 FOR UPDATE;
-- the application checks its rules on this number, then writes
UPDATE account SET cash_balance = cash_balance - 30000 WHERE id = 103;
COMMIT;

ALTER TABLE account ADD COLUMN version integer NOT NULL DEFAULT 0;

UPDATE account SET cash_balance = 49000, version = version + 1
WHERE id = 103 AND version = 0
RETURNING cash_balance, version;

BEGIN;
SELECT id FROM account WHERE id IN (101, 102) ORDER BY id FOR UPDATE;
UPDATE account SET cash_balance = cash_balance - 200 WHERE id = 102;
UPDATE account SET cash_balance = cash_balance + 200 WHERE id = 101;
COMMIT;

BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SELECT cash_balance FROM account WHERE id = 101;
SELECT cash_balance FROM account WHERE id = 106;
COMMIT;

SHOW checkpoint_timeout;

CREATE EXTENSION pg_buffercache;
CHECKPOINT;

UPDATE account SET cash_balance = cash_balance - 2000 WHERE id = 101;

SELECT count(*) AS dirty_pages
FROM pg_buffercache
WHERE relfilenode = pg_relation_filenode('account')
  AND reldatabase = (SELECT oid FROM pg_database WHERE datname = current_database())
  AND relforknumber = 0 AND isdirty;

CHECKPOINT;

SELECT count(*) AS dirty_pages_after_checkpoint
FROM pg_buffercache
WHERE relfilenode = pg_relation_filenode('account')
  AND reldatabase = (SELECT oid FROM pg_database WHERE datname = current_database())
  AND relforknumber = 0 AND isdirty;

BEGIN;
SET LOCAL synchronous_commit TO off;
UPDATE account SET cash_balance = cash_balance + 1 WHERE id = 101;
SHOW synchronous_commit;
COMMIT;

SHOW synchronous_commit;
