\echo == what the server keeps for each connection ==
SHOW max_connections;

SELECT backend_type, count(*) AS sessions
FROM pg_stat_activity
WHERE datname = current_database()
GROUP BY backend_type
ORDER BY backend_type;

\echo == a prepared statement: parsed once, values bound later ==
PREPARE find_customer (text) AS
    SELECT id, name, email FROM customer WHERE email = $1;

EXECUTE find_customer('an@example.com');

\echo == the same statement given an injection string ==
EXECUTE find_customer('x'' OR ''1''=''1');

\echo == what the server remembers about it ==
SELECT name, parameter_types FROM pg_prepared_statements ORDER BY name;

\echo == after eight executions: which plans were used ==
\o /dev/null
EXECUTE find_customer('binh@example.com');
EXECUTE find_customer('chi@example.com');
EXECUTE find_customer('dung@example.com');
EXECUTE find_customer('em@example.com');
EXECUTE find_customer('an@example.com');
EXECUTE find_customer('binh@example.com');
\o
SELECT name, custom_plans, generic_plans FROM pg_prepared_statements ORDER BY name;

\echo == a stored function: one fee rule inside the database ==
CREATE FUNCTION brokerage_fee(qty integer, price numeric) RETURNS numeric
LANGUAGE sql IMMUTABLE
RETURN round(qty * price * 0.0015, 2);

SELECT id, qty, price, brokerage_fee(qty, price) AS fee
FROM orders
WHERE id <= 4
ORDER BY id;

\echo == a stored procedure that enforces a rule ==
CREATE PROCEDURE deposit(acct integer, amount numeric)
LANGUAGE plpgsql AS $$
BEGIN
    IF amount <= 0 THEN
        RAISE EXCEPTION 'deposit must be positive, got %', amount;
    END IF;
    UPDATE account SET cash_balance = cash_balance + amount WHERE id = acct;
END;
$$;

\echo == a trigger: an audit row for every balance change ==
CREATE TABLE account_audit (
    id          serial PRIMARY KEY,
    account_id  integer NOT NULL,
    old_balance numeric(14,2) NOT NULL,
    new_balance numeric(14,2) NOT NULL,
    changed_at  timestamp NOT NULL DEFAULT now()
);

CREATE FUNCTION audit_balance() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO account_audit (account_id, old_balance, new_balance)
    VALUES (OLD.id, OLD.cash_balance, NEW.cash_balance);
    RETURN NEW;
END;
$$;

CREATE TRIGGER account_balance_audit
AFTER UPDATE OF cash_balance ON account
FOR EACH ROW
WHEN (OLD.cash_balance IS DISTINCT FROM NEW.cash_balance)
EXECUTE FUNCTION audit_balance();

CALL deposit(101, 2500.00);

UPDATE account SET cash_balance = cash_balance - 1000.00 WHERE id = 104;

SELECT account_id, old_balance, new_balance FROM account_audit ORDER BY id;

\echo == the procedure refuses a bad amount ==
\set ON_ERROR_STOP 0
CALL deposit(101, -50.00);
\set ON_ERROR_STOP 1

\echo == the trigger is listed with the table ==
\d account
