package main

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

// send runs one request through the router in memory: no port, no network.
func send(r http.Handler, method, path, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w
}

func TestCaseAPI(t *testing.T) {
	open := Case{ID: "c-1", Title: "The missing gnome", Status: "open"}
	staffed := Case{ID: "c-1", Title: "The missing gnome", Status: "open", Detective: "wren"}
	tests := []struct {
		name     string
		repo     *fakeRepo
		method   string
		path     string
		body     string
		wantCode int
		wantBody string
	}{
		{"get an existing case", newFakeRepo(open), "GET", "/cases/c-1", "", 200, `"status":"open"`},
		{"get a missing case", newFakeRepo(), "GET", "/cases/c-9", "", 404, "case not found"},
		{"open a case", newFakeRepo(), "POST", "/cases", `{"title":"Dripping roof"}`, 201, `"id":"c-1"`},
		{"open without a title", newFakeRepo(), "POST", "/cases", `{}`, 400, "invalid body"},
		{"close without a detective", newFakeRepo(open), "POST", "/cases/c-1/close", "", 409, "needs a detective"},
		{"close with a detective", newFakeRepo(staffed), "POST", "/cases/c-1/close", "", 200, `"status":"closed"`},
		{"assign to a closed case", newFakeRepo(Case{ID: "c-1", Status: "closed"}), "POST", "/cases/c-1/assign", `{"detective":"moss"}`, 409, "only an open case"},
		{"storage fails", &fakeRepo{failWith: errors.New("disk on fire")}, "GET", "/cases/c-1", "", 500, "internal error"},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			w := send(newRouter(tc.repo), tc.method, tc.path, tc.body)
			if w.Code != tc.wantCode {
				t.Fatalf("status = %d, want %d (body %s)", w.Code, tc.wantCode, w.Body)
			}
			if !strings.Contains(w.Body.String(), tc.wantBody) {
				t.Fatalf("body = %s, want it to contain %s", w.Body, tc.wantBody)
			}
			if strings.Contains(w.Body.String(), "disk on fire") {
				t.Fatalf("the raw storage error leaked: %s", w.Body)
			}
		})
	}
}
