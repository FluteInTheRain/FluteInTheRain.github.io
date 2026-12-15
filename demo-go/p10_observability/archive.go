package main

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/propagation"
)

// Archive is the other system that keeps the history of a case.
type Archive interface {
	History(ctx context.Context, id string) ([]string, error)
}

// archiveClient calls the archive over HTTP and carries the request id and the trace context in the headers.
type archiveClient struct {
	baseURL string
	timeout time.Duration
	http    *http.Client
}

func (a archiveClient) History(ctx context.Context, id string) ([]string, error) {
	ctx, cancel := context.WithTimeout(ctx, a.timeout)
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, a.baseURL+"/archive/"+id+"/history", nil)
	if err != nil {
		return nil, err
	}
	otel.GetTextMapPropagator().Inject(ctx, propagation.HeaderCarrier(req.Header))
	if rid := requestIDFrom(ctx); rid != "" {
		req.Header.Set("X-Request-ID", rid)
	}
	resp, err := a.http.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("archive answered %d", resp.StatusCode)
	}
	var out struct {
		History []string `json:"history"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return nil, err
	}
	return out.History, nil
}

// serveArchive stands in for the other system. Case c-2 is the one it answers slowly.
func serveArchive(c *gin.Context) {
	delay := 20 * time.Millisecond
	if c.Param("id") == "c-2" {
		delay = 700 * time.Millisecond
	}
	select {
	case <-time.After(delay):
		c.JSON(http.StatusOK, gin.H{"history": []string{"opened", "assigned to wren"}})
	case <-c.Request.Context().Done():
		c.AbortWithStatus(499) // the caller left before the answer was ready
	}
}
