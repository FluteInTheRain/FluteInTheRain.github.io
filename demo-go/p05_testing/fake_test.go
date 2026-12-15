package main

import "fmt"

// fakeRepo is a working repository that lives in a map and can be told to fail.
// It is not the real thing, but it keeps the promises the service relies on.
type fakeRepo struct {
	cases    map[string]Case
	next     int
	failWith error
}

func newFakeRepo(seed ...Case) *fakeRepo {
	f := &fakeRepo{cases: map[string]Case{}}
	for _, c := range seed {
		f.cases[c.ID] = c
	}
	return f
}

func (f *fakeRepo) Add(c Case) (Case, error) {
	if f.failWith != nil {
		return Case{}, f.failWith
	}
	f.next++
	c.ID = fmt.Sprintf("c-%d", f.next)
	f.cases[c.ID] = c
	return c, nil
}

func (f *fakeRepo) Get(id string) (Case, error) {
	if f.failWith != nil {
		return Case{}, f.failWith
	}
	c, ok := f.cases[id]
	if !ok {
		return Case{}, ErrNotFound
	}
	return c, nil
}

func (f *fakeRepo) Save(c Case) error {
	if f.failWith != nil {
		return f.failWith
	}
	if _, ok := f.cases[c.ID]; !ok {
		return ErrNotFound
	}
	f.cases[c.ID] = c
	return nil
}
