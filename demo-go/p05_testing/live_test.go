package main

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

// TestLiveFlow starts a real listener on a free port and walks one case from open to closed.
func TestLiveFlow(t *testing.T) {
	srv := httptest.NewServer(newRouter(newMemoryRepo()))
	t.Cleanup(srv.Close)

	post := func(path, body string) int {
		resp, err := http.Post(srv.URL+path, "application/json", strings.NewReader(body))
		if err != nil {
			t.Fatal(err)
		}
		defer resp.Body.Close()
		return resp.StatusCode
	}
	steps := []struct {
		path, body string
		want       int
	}{
		{"/cases", `{"title":"The missing gnome"}`, 201},
		{"/cases/c-1/close", "", 409},
		{"/cases/c-1/assign", `{"detective":"wren"}`, 200},
		{"/cases/c-1/close", "", 200},
	}
	for _, s := range steps {
		if got := post(s.path, s.body); got != s.want {
			t.Fatalf("POST %s = %d, want %d", s.path, got, s.want)
		}
	}
}
