package main

import (
	"context"
	"log/slog"

	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/codes"
	"go.opentelemetry.io/otel/trace"
)

type CaseRepository interface {
	Add(c Case) (Case, error)
	Get(id string) (Case, error)
	Save(c Case) error
}

type CaseService struct {
	repo    CaseRepository
	archive Archive
}

func NewCaseService(repo CaseRepository, archive Archive) *CaseService {
	return &CaseService{repo: repo, archive: archive}
}

func (s *CaseService) Get(id string) (Case, error) {
	return s.repo.Get(id)
}

// History asks the archive for a case's past. The call is its own span; a failure is both logged and marked on the span.
func (s *CaseService) History(ctx context.Context, id string) ([]string, error) {
	if _, err := s.repo.Get(id); err != nil {
		return nil, err
	}
	ctx, span := tracer.Start(ctx, "archive.history", trace.WithAttributes(attribute.String("case.id", id)))
	defer span.End()
	entries, err := s.archive.History(ctx, id)
	if err != nil {
		span.RecordError(err)
		span.SetStatus(codes.Error, "archive call failed")
		slog.ErrorContext(ctx, "archive call failed", "case_id", id, "error", err.Error())
	}
	return entries, err
}
