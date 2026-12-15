package main

import (
	"errors"
	"sync"
)

var ErrNotFound = errors.New("case not found")

// Case now has an owner: the id of the user who opened it.
type Case struct {
	ID     string `json:"id"`
	Title  string `json:"title"`
	Status string `json:"status"`
	Owner  string `json:"owner"`
}

// caseStore keeps cases in a map. Handlers run on many goroutines, so the map has a lock.
type caseStore struct {
	mu    sync.Mutex
	cases map[string]Case
}

func newCaseStore() *caseStore {
	return &caseStore{cases: map[string]Case{
		"c-1": {ID: "c-1", Title: "The missing gnome", Status: "open", Owner: "u-1"},
		"c-2": {ID: "c-2", Title: "The stolen teapot", Status: "open", Owner: "u-2"},
	}}
}

func (s *caseStore) Get(id string) (Case, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	c, ok := s.cases[id]
	if !ok {
		return Case{}, ErrNotFound
	}
	return c, nil
}

func (s *caseStore) Save(c Case) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.cases[c.ID] = c
}
