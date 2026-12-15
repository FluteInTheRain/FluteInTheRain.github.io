package main

import "errors"

// Case is the thing the service is about. It knows nothing about HTTP or storage.
type Case struct {
	ID        string `json:"id"`
	Title     string `json:"title"`
	Status    string `json:"status"`
	Detective string `json:"detective,omitempty"`
}

// The three ways a request can fail for a reason that is not "the bytes were bad".
var (
	ErrNotFound       = errors.New("case not found")
	ErrNotOpen        = errors.New("only an open case can be assigned")
	ErrNeedsDetective = errors.New("a case needs a detective before it can close")
)
