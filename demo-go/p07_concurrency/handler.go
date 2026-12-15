package main

import (
	"context"
	"errors"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

// caseService is what the handler needs from the layer below, nothing more.
type caseService interface {
	Open(title string) (Case, error)
	Get(id string) (Case, error)
	History(ctx context.Context, id string) ([]string, error)
}

type CaseHandler struct {
	svc      caseService
	reporter *Reporter
}

func NewCaseHandler(svc caseService, reporter *Reporter) *CaseHandler {
	return &CaseHandler{svc: svc, reporter: reporter}
}

func (h *CaseHandler) Register(r gin.IRoutes) {
	r.POST("/cases", h.open)
	r.GET("/cases/:id", h.get)
	r.GET("/cases/:id/history", h.history)
	r.POST("/cases/:id/report", h.report)
}

func (h *CaseHandler) open(c *gin.Context) {
	var in struct {
		Title string `json:"title" binding:"required"`
	}
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"title": "invalid body", "status": http.StatusBadRequest})
		return
	}
	created, err := h.svc.Open(in.Title)
	reply(c, http.StatusCreated, created, err)
}

func (h *CaseHandler) get(c *gin.Context) {
	found, err := h.svc.Get(c.Param("id"))
	reply(c, http.StatusOK, found, err)
}

// history passes the request's own context down, so the call out stops when the client leaves.
func (h *CaseHandler) history(c *gin.Context) {
	id := c.Param("id")
	entries, err := h.svc.History(c.Request.Context(), id)
	switch {
	case err == nil:
		c.JSON(http.StatusOK, gin.H{"id": id, "history": entries})
	case errors.Is(err, context.Canceled):
		log.Printf("history %s: client went away, nothing to answer", id)
	case errors.Is(err, context.DeadlineExceeded):
		c.JSON(http.StatusGatewayTimeout, gin.H{"title": "the archive took too long", "status": http.StatusGatewayTimeout})
	default:
		reply(c, http.StatusOK, Case{}, err)
	}
}

// report copies what the worker needs into a job, then answers without waiting for the work.
func (h *CaseHandler) report(c *gin.Context) {
	found, err := h.svc.Get(c.Param("id"))
	if err != nil {
		reply(c, http.StatusOK, Case{}, err)
		return
	}
	if !h.reporter.Submit(ReportJob{CaseID: found.ID, Title: found.Title}) {
		c.Header("Retry-After", "1")
		c.JSON(http.StatusServiceUnavailable, gin.H{"title": "report workers are busy, retry shortly", "status": http.StatusServiceUnavailable})
		return
	}
	c.JSON(http.StatusAccepted, gin.H{"status": "accepted", "case": found.ID})
}

// reply is the one place where a service error becomes an HTTP status.
func reply(c *gin.Context, okStatus int, body Case, err error) {
	switch {
	case err == nil:
		c.JSON(okStatus, body)
	case errors.Is(err, ErrNotFound):
		c.JSON(http.StatusNotFound, gin.H{"title": err.Error(), "status": http.StatusNotFound})
	default:
		c.JSON(http.StatusInternalServerError, gin.H{"title": "internal error", "status": http.StatusInternalServerError})
	}
}
