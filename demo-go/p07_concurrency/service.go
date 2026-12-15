package main

import (
	"context"
	"time"
)

// CaseRepository is the seam: the service says what it needs from storage, in its own words.
type CaseRepository interface {
	Add(c Case) (Case, error)
	Get(id string) (Case, error)
	Save(c Case) error
}

// CaseService holds the rules of the product. It imports no Gin and no net/http.
type CaseService struct {
	repo           CaseRepository
	archive        Archive
	archiveTimeout time.Duration
}

func NewCaseService(repo CaseRepository, archive Archive, archiveTimeout time.Duration) *CaseService {
	return &CaseService{repo: repo, archive: archive, archiveTimeout: archiveTimeout}
}

func (s *CaseService) Open(title string) (Case, error) {
	return s.repo.Add(Case{Title: title, Status: "open"})
}

func (s *CaseService) Get(id string) (Case, error) {
	return s.repo.Get(id)
}

// History asks the archive for a case's past. The call out gets its own deadline, shorter than the request's.
func (s *CaseService) History(ctx context.Context, id string) ([]string, error) {
	if _, err := s.repo.Get(id); err != nil {
		return nil, err
	}
	ctx, cancel := context.WithTimeout(ctx, s.archiveTimeout)
	defer cancel()
	return s.archive.History(ctx, id)
}
