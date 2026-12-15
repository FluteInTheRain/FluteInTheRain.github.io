package main

import (
	"context"
	"fmt"
	"sync/atomic"
	"time"
)

// Case is a row of the stand-in database. Cases 64, 128, 192... are "big": their query scans more rows.
type Case struct {
	ID      int    `json:"id"`
	Title   string `json:"title"`
	OwnerID int    `json:"owner_id"`
	Owner   string `json:"owner,omitempty"`
}

func isBig(id int) bool { return id%64 == 0 }

// DB stands in for a real database: a pool of connections and a query that takes a fixed time.
// It is not Postgres. It lets one laptop show what a pool does without a second process in the way.
type DB struct {
	conns   chan struct{} // one token per connection; a full channel means the pool is empty
	query   time.Duration
	queries atomic.Int64
}

func NewDB(poolSize int, query time.Duration) *DB {
	return &DB{conns: make(chan struct{}, poolSize), query: query}
}

// run waits for a free connection (until ctx ends), holds it for d, then gives it back.
func (d *DB) run(ctx context.Context, dur time.Duration) error {
	select {
	case d.conns <- struct{}{}:
	case <-ctx.Done():
		return ctx.Err()
	}
	defer func() { <-d.conns }()
	d.queries.Add(1)
	select {
	case <-time.After(dur):
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (d *DB) Get(ctx context.Context, id int) (Case, error) {
	dur := d.query
	if isBig(id) {
		dur = 24 * d.query
	}
	if err := d.run(ctx, dur); err != nil {
		return Case{}, err
	}
	return Case{ID: id, Title: fmt.Sprintf("Case %d", id), OwnerID: id % 50}, nil
}

func (d *DB) List(ctx context.Context, n int) ([]Case, error) {
	if err := d.run(ctx, d.query); err != nil {
		return nil, err
	}
	out := make([]Case, n)
	for i := range out {
		out[i] = Case{ID: i + 1, Title: fmt.Sprintf("Case %d", i+1), OwnerID: (i + 1) % 50}
	}
	return out, nil
}

func (d *DB) Owner(ctx context.Context, id int) (string, error) {
	if err := d.run(ctx, d.query); err != nil {
		return "", err
	}
	return fmt.Sprintf("Owner %d", id), nil
}

// Owners answers for many ids in one query, the way WHERE id IN (...) does.
func (d *DB) Owners(ctx context.Context, ids []int) (map[int]string, error) {
	if err := d.run(ctx, d.query); err != nil {
		return nil, err
	}
	out := make(map[int]string, len(ids))
	for _, id := range ids {
		out[id] = fmt.Sprintf("Owner %d", id)
	}
	return out, nil
}
