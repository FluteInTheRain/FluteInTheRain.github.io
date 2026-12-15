package main

import (
	"context"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

// queryTimeout bounds every statement. The seam from post 4 carries no context yet, so the repository makes its own.
const queryTimeout = 2 * time.Second

// PgRepo implements CaseRepository (post 4's seam) on PostgreSQL. db is a pool or one transaction.
type PgRepo struct {
	db querier
}

func NewPgRepo(db querier) *PgRepo {
	return &PgRepo{db: db}
}

// formatID and parseID are the storage design: the table holds a number, the outside world sees "c-12".
func formatID(n int64) string { return "c-" + strconv.FormatInt(n, 10) }

func parseID(id string) (int64, error) {
	n, err := strconv.ParseInt(strings.TrimPrefix(id, "c-"), 10, 64)
	if err != nil || !strings.HasPrefix(id, "c-") {
		return 0, ErrNotFound
	}
	return n, nil
}

func (r *PgRepo) Add(c Case) (Case, error) {
	ctx, cancel := context.WithTimeout(context.Background(), queryTimeout)
	defer cancel()
	var n int64
	err := r.db.QueryRow(ctx,
		`INSERT INTO cases (title, status, detective) VALUES ($1, $2, $3) RETURNING id`,
		c.Title, c.Status, c.Detective).Scan(&n)
	if err != nil {
		return Case{}, fmt.Errorf("insert case: %w", err)
	}
	c.ID = formatID(n)
	return c, nil
}

func (r *PgRepo) Get(id string) (Case, error) {
	n, err := parseID(id)
	if err != nil {
		return Case{}, err
	}
	ctx, cancel := context.WithTimeout(context.Background(), queryTimeout)
	defer cancel()
	c := Case{ID: id}
	err = r.db.QueryRow(ctx, `SELECT title, status, detective FROM cases WHERE id = $1`, n).
		Scan(&c.Title, &c.Status, &c.Detective)
	if errors.Is(err, pgx.ErrNoRows) {
		return Case{}, ErrNotFound
	}
	if err != nil {
		return Case{}, fmt.Errorf("select case: %w", err)
	}
	return c, nil
}

func (r *PgRepo) Save(c Case) error {
	n, err := parseID(c.ID)
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(context.Background(), queryTimeout)
	defer cancel()
	tag, err := r.db.Exec(ctx,
		`UPDATE cases SET title = $2, status = $3, detective = $4 WHERE id = $1`,
		n, c.Title, c.Status, c.Detective)
	if err != nil {
		return fmt.Errorf("update case: %w", err)
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}
