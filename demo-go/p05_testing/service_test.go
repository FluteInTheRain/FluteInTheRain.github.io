package main

import (
	"errors"
	"testing"
)

func TestServiceClose(t *testing.T) {
	tests := []struct {
		name string
		seed Case
		id   string
		want error
	}{
		{"a case with a detective closes", Case{ID: "c-1", Status: "open", Detective: "wren"}, "c-1", nil},
		{"a case without a detective is refused", Case{ID: "c-1", Status: "open"}, "c-1", ErrNeedsDetective},
		{"an unknown id is not found", Case{ID: "c-1", Status: "open"}, "c-9", ErrNotFound},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			svc := NewCaseService(newFakeRepo(tc.seed))
			_, err := svc.Close(tc.id)
			if !errors.Is(err, tc.want) {
				t.Fatalf("Close(%q) error = %v, want %v", tc.id, err, tc.want)
			}
		})
	}
}

func TestServiceAssign(t *testing.T) {
	tests := []struct {
		name string
		seed Case
		want error
	}{
		{"an open case can be assigned", Case{ID: "c-1", Status: "open"}, nil},
		{"a closed case cannot", Case{ID: "c-1", Status: "closed", Detective: "wren"}, ErrNotOpen},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			svc := NewCaseService(newFakeRepo(tc.seed))
			_, err := svc.Assign("c-1", "moss")
			if !errors.Is(err, tc.want) {
				t.Fatalf("Assign error = %v, want %v", err, tc.want)
			}
		})
	}
}
