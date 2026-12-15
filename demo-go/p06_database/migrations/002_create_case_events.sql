CREATE TABLE case_events (
    id      bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    case_id bigint      NOT NULL REFERENCES cases (id),
    note    text        NOT NULL,
    at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX case_events_case_id ON case_events (case_id);
