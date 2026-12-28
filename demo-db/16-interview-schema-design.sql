-- Interview round 16: the tables of a cinema booking app. Its own schema, so it does not touch the brokerage tables.
CREATE SCHEMA cinema;
SET search_path = cinema;

CREATE TABLE movie (
    id      integer PRIMARY KEY,
    title   text NOT NULL,
    minutes integer NOT NULL CHECK (minutes > 0)
);
CREATE TABLE hall (
    id   integer PRIMARY KEY,
    name text NOT NULL UNIQUE
);
CREATE TABLE seat (
    id        integer PRIMARY KEY,
    hall_id   integer NOT NULL REFERENCES hall (id),
    row_label text NOT NULL,
    seat_no   integer NOT NULL,
    UNIQUE (hall_id, row_label, seat_no)
);
CREATE TABLE screening (
    id        integer PRIMARY KEY,
    movie_id  integer NOT NULL REFERENCES movie (id),
    hall_id   integer NOT NULL REFERENCES hall (id),
    starts_at timestamptz NOT NULL,
    price     numeric(12,0) NOT NULL CHECK (price >= 0),
    UNIQUE (hall_id, starts_at)
);
CREATE TABLE customer (
    id   integer PRIMARY KEY,
    name text NOT NULL
);

CREATE TABLE booking (
    id          integer PRIMARY KEY,
    customer_id integer NOT NULL REFERENCES customer (id),
    status      text NOT NULL CHECK (status IN ('held', 'paid')),
    expires_at  timestamptz
);

CREATE TABLE ticket (
    screening_id integer NOT NULL REFERENCES screening (id),
    seat_id      integer NOT NULL REFERENCES seat (id),
    booking_id   integer NOT NULL REFERENCES booking (id) ON DELETE CASCADE,
    price        numeric(12,0) NOT NULL,
    PRIMARY KEY (screening_id, seat_id)
);

INSERT INTO movie VALUES (1, 'The Lighthouse Keeper', 118);
INSERT INTO hall VALUES (1, 'Hall 1'), (2, 'Hall 2');
INSERT INTO seat VALUES (17, 1, 'F', 7), (18, 1, 'F', 8), (19, 1, 'F', 9), (57, 2, 'F', 7);
INSERT INTO screening VALUES
    (1, 1, 1, '2026-12-26 19:00+07', 90000),
    (2, 1, 1, '2026-12-26 21:30+07', 90000);
INSERT INTO customer VALUES (1, 'Lan'), (2, 'Minh');
INSERT INTO booking VALUES (1, 1, 'paid', NULL), (2, 2, 'paid', NULL);
INSERT INTO ticket VALUES (1, 17, 1, 90000);

-- the same seat, the same screening, another booking
\set ON_ERROR_STOP 0
INSERT INTO ticket (screening_id, seat_id, booking_id, price)
VALUES (1, 17, 2, 90000);
\set ON_ERROR_STOP 1

-- seat 57 is in Hall 2, screening 1 is in Hall 1
INSERT INTO ticket (screening_id, seat_id, booking_id, price)
VALUES (1, 57, 2, 90000);

SELECT t.screening_id, h1.name AS screened_in, t.seat_id, h2.name AS seat_is_in
FROM ticket t
JOIN screening s ON s.id = t.screening_id
JOIN seat se ON se.id = t.seat_id
JOIN hall h1 ON h1.id = s.hall_id
JOIN hall h2 ON h2.id = se.hall_id
ORDER BY t.screening_id, t.seat_id;

DELETE FROM ticket WHERE screening_id = 1 AND seat_id = 57;

ALTER TABLE seat ADD UNIQUE (id, hall_id);
ALTER TABLE screening ADD UNIQUE (id, hall_id);
ALTER TABLE ticket ADD COLUMN hall_id integer;
UPDATE ticket t SET hall_id = s.hall_id FROM screening s WHERE s.id = t.screening_id;
ALTER TABLE ticket ALTER COLUMN hall_id SET NOT NULL;
ALTER TABLE ticket
    ADD CONSTRAINT ticket_screening_hall_fkey
        FOREIGN KEY (screening_id, hall_id) REFERENCES screening (id, hall_id),
    ADD CONSTRAINT ticket_seat_hall_fkey
        FOREIGN KEY (seat_id, hall_id) REFERENCES seat (id, hall_id);

\set ON_ERROR_STOP 0
INSERT INTO ticket (screening_id, seat_id, hall_id, booking_id, price)
VALUES (1, 57, 1, 2, 90000);

-- ON DELETE: a screening with sold tickets, then an abandoned booking
DELETE FROM screening WHERE id = 1;
\set ON_ERROR_STOP 1

INSERT INTO booking VALUES (3, 2, 'held', '2020-01-01 10:00+07');
INSERT INTO ticket (screening_id, seat_id, hall_id, booking_id, price) VALUES
    (1, 18, 1, 3, 90000), (1, 19, 1, 3, 90000);

SELECT booking_id, seat_id FROM ticket ORDER BY booking_id, seat_id;
DELETE FROM booking WHERE id = 3;
SELECT booking_id, seat_id FROM ticket ORDER BY booking_id, seat_id;

-- money: a million tickets of 0.10 in two types
SELECT sum(0.10::float8) AS float_total, sum(0.10::numeric) AS numeric_total
FROM generate_series(1, 1000000);

-- one wide table instead
CREATE TABLE ticket_flat (
    ticket_no   integer PRIMARY KEY,
    movie_title text NOT NULL,
    hall_name   text NOT NULL,
    starts_at   timestamptz NOT NULL,
    seat        text NOT NULL,
    price       numeric(12,0) NOT NULL
);
INSERT INTO ticket_flat VALUES
    (1, 'The Lighthouse Keeper', 'Hall 1', '2026-12-26 19:00+07', 'F7', 90000),
    (2, 'The Lighthouse Keeper', 'Hall 1', '2026-12-26 19:00+07', 'F8', 90000),
    (3, 'The Lighthouse Keeper', 'Hall 1', '2026-12-26 21:30+07', 'F7', 90000);

UPDATE ticket_flat SET movie_title = 'The Light Keeper' WHERE ticket_no = 1;
SELECT ticket_no, movie_title, seat FROM ticket_flat ORDER BY ticket_no;

-- the price list changes after a ticket was sold
UPDATE screening SET price = 120000 WHERE id = 1;
SELECT s.price AS price_now, t.price AS price_paid, t.seat_id
FROM ticket t JOIN screening s ON s.id = t.screening_id
ORDER BY t.seat_id;

-- what the primary key built
SELECT indexname, indexdef FROM pg_indexes
WHERE schemaname = 'cinema' AND tablename = 'ticket' ORDER BY indexname;

CREATE INDEX ticket_booking_idx ON ticket (booking_id);

-- one stored instant, two sessions
SET TimeZone = 'Asia/Ho_Chi_Minh';
SELECT id, starts_at FROM screening ORDER BY id;
SET TimeZone = 'UTC';
SELECT id, starts_at FROM screening ORDER BY id;
SET TimeZone = 'Asia/Ho_Chi_Minh';

-- holds that nobody paid for
INSERT INTO booking VALUES
    (4, 1, 'held', '2020-01-01 10:00+07'),
    (5, 2, 'held', '2099-01-01 10:00+07');
INSERT INTO ticket (screening_id, seat_id, hall_id, booking_id, price) VALUES
    (2, 17, 1, 4, 90000),
    (2, 18, 1, 5, 90000);

DELETE FROM booking
WHERE status = 'held' AND expires_at < now()
RETURNING id, status;

-- keep released tickets as history
ALTER TABLE ticket ADD COLUMN hold_until timestamptz, ADD COLUMN released_at timestamptz;

\set ON_ERROR_STOP 0
CREATE UNIQUE INDEX ticket_live_seat ON ticket (screening_id, seat_id)
    WHERE hold_until > now();
\set ON_ERROR_STOP 1

ALTER TABLE ticket DROP CONSTRAINT ticket_pkey;
CREATE UNIQUE INDEX ticket_live_seat ON ticket (screening_id, seat_id)
    WHERE released_at IS NULL;

UPDATE ticket SET released_at = '2026-12-24 10:00+07' WHERE screening_id = 2 AND seat_id = 18;
INSERT INTO ticket (screening_id, seat_id, hall_id, booking_id, price)
VALUES (2, 18, 1, 1, 90000);
\set ON_ERROR_STOP 0
INSERT INTO ticket (screening_id, seat_id, hall_id, booking_id, price)
VALUES (2, 18, 1, 2, 90000);
\set ON_ERROR_STOP 1

-- an old bad row, then a new column and a new rule on a table already in use
INSERT INTO ticket (screening_id, seat_id, hall_id, booking_id, price)
VALUES (2, 19, 1, 1, -90000);

ALTER TABLE ticket ADD COLUMN channel text NOT NULL DEFAULT 'web';

ALTER TABLE ticket ADD CONSTRAINT ticket_price_not_negative
    CHECK (price >= 0) NOT VALID;

\set ON_ERROR_STOP 0
INSERT INTO ticket (screening_id, seat_id, hall_id, booking_id, price)
VALUES (1, 18, 1, 1, -1);

ALTER TABLE ticket VALIDATE CONSTRAINT ticket_price_not_negative;
\set ON_ERROR_STOP 1

UPDATE ticket SET price = 0 WHERE price < 0;
ALTER TABLE ticket VALIDATE CONSTRAINT ticket_price_not_negative;

SELECT conname, convalidated FROM pg_constraint
WHERE conname = 'ticket_price_not_negative';
