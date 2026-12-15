package main

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"
)

// seed adds 200 cases with 3 notes each, for the N+1 demo.
func seed(ctx context.Context, pool *pgxpool.Pool) error {
	_, err := pool.Exec(ctx, `
		INSERT INTO cases (title) SELECT 'Case number ' || n FROM generate_series(1, 200) AS n;
		INSERT INTO case_events (case_id, note)
			SELECT c.id, 'note ' || k FROM cases c, generate_series(1, 3) AS k;`)
	return err
}
