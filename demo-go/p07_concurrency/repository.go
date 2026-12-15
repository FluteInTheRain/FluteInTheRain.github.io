package main

import (
	"fmt"
	"sync"
)

// memoryRepo keeps cases in a map. Handlers run on many goroutines, so the map has a lock.
type memoryRepo struct {
	mu    sync.Mutex
	next  int
	cases map[string]Case
}

func newMemoryRepo() *memoryRepo {
	return &memoryRepo{cases: map[string]Case{}}
}

func (m *memoryRepo) Add(c Case) (Case, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.next++
	c.ID = fmt.Sprintf("c-%d", m.next)
	m.cases[c.ID] = c
	return c, nil
}

func (m *memoryRepo) Get(id string) (Case, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	c, ok := m.cases[id]
	if !ok {
		return Case{}, ErrNotFound
	}
	return c, nil
}

func (m *memoryRepo) Save(c Case) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if _, ok := m.cases[c.ID]; !ok {
		return ErrNotFound
	}
	m.cases[c.ID] = c
	return nil
}
