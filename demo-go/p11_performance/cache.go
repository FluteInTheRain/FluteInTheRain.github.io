package main

import (
	"sync"
	"sync/atomic"
	"time"
)

type entry struct {
	c       Case
	expires time.Time
}

// memCache is a small cache-aside store inside the process, with a time to live per entry.
type memCache struct {
	mu           sync.Mutex
	items        map[int]entry
	ttl          time.Duration
	hits, misses atomic.Int64
}

func newMemCache(ttl time.Duration) *memCache { return &memCache{items: map[int]entry{}, ttl: ttl} }

func (m *memCache) Get(id int) (Case, bool) {
	m.mu.Lock()
	defer m.mu.Unlock()
	e, ok := m.items[id]
	if !ok || time.Now().After(e.expires) {
		m.misses.Add(1)
		return Case{}, false
	}
	m.hits.Add(1)
	return e.c, true
}

func (m *memCache) Set(c Case) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.items[c.ID] = entry{c: c, expires: time.Now().Add(m.ttl)}
}
