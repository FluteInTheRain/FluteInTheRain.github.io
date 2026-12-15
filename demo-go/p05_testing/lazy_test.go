//go:build lazy

package main

import "testing"

// lazyRepo is the first fake someone writes: Save just stores, whether or not the id exists.
type lazyRepo struct{ *fakeRepo }

func (l lazyRepo) Save(c Case) error {
	l.cases[c.ID] = c
	return nil
}

func TestLazyRepoContract(t *testing.T) {
	repoContract(t, func() CaseRepository { return lazyRepo{newFakeRepo()} })
}
