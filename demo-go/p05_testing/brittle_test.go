//go:build brittle

package main

import (
	"reflect"
	"testing"
)

// spyRepo records every call it receives, like a mock does.
type spyRepo struct {
	*fakeRepo
	calls []string
}

func (s *spyRepo) Get(id string) (Case, error) {
	s.calls = append(s.calls, "Get "+id)
	return s.fakeRepo.Get(id)
}

func (s *spyRepo) Save(c Case) error {
	s.calls = append(s.calls, "Save "+c.ID)
	return s.fakeRepo.Save(c)
}

// closeAndReread is Close after a harmless refactor: it reads the case again after saving.
func closeAndReread(s *CaseService, id string) (Case, error) {
	if _, err := s.Close(id); err != nil {
		return Case{}, err
	}
	return s.repo.Get(id)
}

func TestBrittleCallOrder(t *testing.T) {
	spy := &spyRepo{fakeRepo: newFakeRepo(Case{ID: "c-1", Status: "open", Detective: "wren"})}
	if _, err := closeAndReread(NewCaseService(spy), "c-1"); err != nil {
		t.Fatal(err)
	}
	want := []string{"Get c-1", "Save c-1"}
	if !reflect.DeepEqual(spy.calls, want) {
		t.Fatalf("calls = %v, want %v", spy.calls, want)
	}
}

func TestOutcomeAfterRefactor(t *testing.T) {
	repo := newFakeRepo(Case{ID: "c-1", Status: "open", Detective: "wren"})
	got, err := closeAndReread(NewCaseService(repo), "c-1")
	if err != nil || got.Status != "closed" {
		t.Fatalf("got %+v, %v; want a closed case", got, err)
	}
}
