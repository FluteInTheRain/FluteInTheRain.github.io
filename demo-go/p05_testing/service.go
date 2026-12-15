package main

// CaseRepository is the seam: the service says what it needs from storage, in its own words.
type CaseRepository interface {
	Add(c Case) (Case, error)
	Get(id string) (Case, error)
	Save(c Case) error
}

// CaseService holds the rules of the product. It imports no Gin and no net/http.
type CaseService struct {
	repo CaseRepository
}

func NewCaseService(repo CaseRepository) *CaseService {
	return &CaseService{repo: repo}
}

func (s *CaseService) Open(title string) (Case, error) {
	return s.repo.Add(Case{Title: title, Status: "open"})
}

func (s *CaseService) Get(id string) (Case, error) {
	return s.repo.Get(id)
}

// Assign puts a detective on a case. Rule: only an open case can be taken.
func (s *CaseService) Assign(id, detective string) (Case, error) {
	c, err := s.repo.Get(id)
	if err != nil {
		return Case{}, err
	}
	if c.Status != "open" {
		return Case{}, ErrNotOpen
	}
	c.Detective = detective
	if err := s.repo.Save(c); err != nil {
		return Case{}, err
	}
	return c, nil
}

// Close ends a case. Rule: a case closes only with a detective on it.
func (s *CaseService) Close(id string) (Case, error) {
	c, err := s.repo.Get(id)
	if err != nil {
		return Case{}, err
	}
	if c.Detective == "" {
		return Case{}, ErrNeedsDetective
	}
	c.Status = "closed"
	if err := s.repo.Save(c); err != nil {
		return Case{}, err
	}
	return c, nil
}
