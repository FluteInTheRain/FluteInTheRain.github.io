package main

import (
	"context"
	"log"
	"time"
)

// Archive is a call out: another system that keeps the history of a case.
type Archive interface {
	History(ctx context.Context, id string) ([]string, error)
}

// slowArchive answers after a delay, but stops waiting the moment its context is done.
type slowArchive struct {
	delay time.Duration
}

func (a slowArchive) History(ctx context.Context, id string) ([]string, error) {
	select {
	case <-time.After(a.delay):
		return []string{"opened", "assigned to wren"}, nil
	case <-ctx.Done():
		log.Printf("archive %s: stopped waiting: %v", id, ctx.Err())
		return nil, ctx.Err()
	}
}
