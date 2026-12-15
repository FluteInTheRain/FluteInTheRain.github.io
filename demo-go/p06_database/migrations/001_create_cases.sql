CREATE TABLE cases (
    id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title     text   NOT NULL,
    status    text   NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    detective text   NOT NULL DEFAULT ''
);
