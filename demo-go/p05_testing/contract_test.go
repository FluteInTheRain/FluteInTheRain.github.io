package main

import (
	"errors"
	"testing"
)

// repoContract is what every CaseRepository must do. It never asks which one it got.
func repoContract(t *testing.T, newRepo func() CaseRepository) {
	t.Run("Add gives the case an id and Get returns it", func(t *testing.T) {
		repo := newRepo()
		added, err := repo.Add(Case{Title: "The missing gnome", Status: "open"})
		if err != nil || added.ID == "" {
			t.Fatalf("Add = %+v, %v; want a case with an id", added, err)
		}
		got, err := repo.Get(added.ID)
		if err != nil || got != added {
			t.Fatalf("Get = %+v, %v; want %+v", got, err, added)
		}
	})
	t.Run("Get of an unknown id is ErrNotFound", func(t *testing.T) {
		if _, err := newRepo().Get("c-9"); !errors.Is(err, ErrNotFound) {
			t.Fatalf("Get error = %v, want ErrNotFound", err)
		}
	})
	t.Run("Save of an unknown id is ErrNotFound", func(t *testing.T) {
		if err := newRepo().Save(Case{ID: "c-9"}); !errors.Is(err, ErrNotFound) {
			t.Fatalf("Save error = %v, want ErrNotFound", err)
		}
	})
	t.Run("Save replaces what Get returns", func(t *testing.T) {
		repo := newRepo()
		added, _ := repo.Add(Case{Title: "The missing gnome", Status: "open"})
		added.Status = "closed"
		if err := repo.Save(added); err != nil {
			t.Fatal(err)
		}
		if got, _ := repo.Get(added.ID); got.Status != "closed" {
			t.Fatalf("Status after Save = %q, want closed", got.Status)
		}
	})
}

func TestMemoryRepoContract(t *testing.T) {
	repoContract(t, func() CaseRepository { return newMemoryRepo() })
}

func TestFakeRepoContract(t *testing.T) {
	repoContract(t, func() CaseRepository { return newFakeRepo() })
}
