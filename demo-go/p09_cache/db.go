package main

import (
	"context"
	"errors"
	"sync"
	"sync/atomic"
	"time"
)

// Case is the record the service serves. It knows nothing about HTTP or Redis.
type Case struct {
	ID     string `json:"id"`
	Title  string `json:"title"`
	Status string `json:"status"`
}

var ErrNotFound = errors.New("case not found")

// slowDB stands in for the real database: every read takes `delay` and is counted,
// so a run can show how many requests reached it.
type slowDB struct {
	delay time.Duration
	hits  atomic.Int64
	mu    sync.Mutex
	cases map[string]Case
}

func newSlowDB(delay time.Duration) *slowDB {
	return &slowDB{delay: delay, cases: map[string]Case{
		"c-1": {ID: "c-1", Title: "The missing gnome", Status: "open"},
		"c-2": {ID: "c-2", Title: "The singing kettle", Status: "open"},
	}}
}

func (d *slowDB) Get(ctx context.Context, id string) (Case, error) {
	d.hits.Add(1)
	select {
	case <-time.After(d.delay):
	case <-ctx.Done():
		return Case{}, ctx.Err()
	}
	d.mu.Lock()
	defer d.mu.Unlock()
	c, ok := d.cases[id]
	if !ok {
		return Case{}, ErrNotFound
	}
	return c, nil
}

func (d *slowDB) Close(id string) error {
	d.mu.Lock()
	defer d.mu.Unlock()
	c, ok := d.cases[id]
	if !ok {
		return ErrNotFound
	}
	c.Status = "closed"
	d.cases[id] = c
	return nil
}
