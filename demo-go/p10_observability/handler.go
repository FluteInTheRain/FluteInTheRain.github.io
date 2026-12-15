package main

import (
	"context"
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
)

type caseService interface {
	Get(id string) (Case, error)
	History(ctx context.Context, id string) ([]string, error)
}

type CaseHandler struct {
	svc     caseService
	metrics *metrics
}

func NewCaseHandler(svc caseService, m *metrics) *CaseHandler {
	return &CaseHandler{svc: svc, metrics: m}
}

func (h *CaseHandler) Register(r gin.IRoutes) {
	r.GET("/cases/:id", h.get)
	r.GET("/cases/:id/history", h.history)
	r.GET("/bad/cases/:id", h.badCount)
	r.GET("/livez", livez)
	r.GET("/bad/healthz", h.badHealthz)
	r.GET("/archive/:id/history", serveArchive)
}

func (h *CaseHandler) get(c *gin.Context) {
	found, err := h.svc.Get(c.Param("id"))
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusOK, found)
}

func (h *CaseHandler) history(c *gin.Context) {
	entries, err := h.svc.History(c.Request.Context(), c.Param("id"))
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"id": c.Param("id"), "history": entries})
}

// badCount is the trap: it puts the case id into a metric label.
func (h *CaseHandler) badCount(c *gin.Context) {
	h.metrics.badLabel.WithLabelValues(c.Param("id")).Inc()
	c.Status(http.StatusNoContent)
}

// livez answers one question, "is this process able to answer?". It calls no dependency.
func livez(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "alive"})
}

// badHealthz is the trap: a health check that depends on another system fails whenever that system is slow.
func (h *CaseHandler) badHealthz(c *gin.Context) {
	if _, err := h.svc.History(c.Request.Context(), "c-2"); err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"status": "unhealthy"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "healthy"})
}

func fail(c *gin.Context, err error) {
	switch {
	case errors.Is(err, ErrNotFound):
		c.JSON(http.StatusNotFound, gin.H{"title": err.Error(), "status": http.StatusNotFound})
	case errors.Is(err, context.DeadlineExceeded):
		c.JSON(http.StatusGatewayTimeout, gin.H{"title": "the archive took too long", "status": http.StatusGatewayTimeout})
	default:
		c.JSON(http.StatusBadGateway, gin.H{"title": "the archive failed", "status": http.StatusBadGateway})
	}
}
