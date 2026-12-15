package main

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
)

// caseService is what the handler needs from the layer below, nothing more.
type caseService interface {
	Open(title string) (Case, error)
	Get(id string) (Case, error)
	Assign(id, detective string) (Case, error)
	Close(id string) (Case, error)
}

type CaseHandler struct {
	svc caseService
}

func NewCaseHandler(svc caseService) *CaseHandler {
	return &CaseHandler{svc: svc}
}

func (h *CaseHandler) Register(r gin.IRoutes) {
	r.POST("/cases", h.open)
	r.GET("/cases/:id", h.get)
	r.POST("/cases/:id/assign", h.assign)
	r.POST("/cases/:id/close", h.close)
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

func (h *CaseHandler) assign(c *gin.Context) {
	var in struct {
		Detective string `json:"detective" binding:"required"`
	}
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"title": "invalid body", "status": http.StatusBadRequest})
		return
	}
	updated, err := h.svc.Assign(c.Param("id"), in.Detective)
	reply(c, http.StatusOK, updated, err)
}

func (h *CaseHandler) close(c *gin.Context) {
	closed, err := h.svc.Close(c.Param("id"))
	reply(c, http.StatusOK, closed, err)
}

// reply is the one place where a service error becomes an HTTP status.
func reply(c *gin.Context, okStatus int, body Case, err error) {
	switch {
	case err == nil:
		c.JSON(okStatus, body)
	case errors.Is(err, ErrNotFound):
		c.JSON(http.StatusNotFound, gin.H{"title": err.Error(), "status": http.StatusNotFound})
	case errors.Is(err, ErrNotOpen), errors.Is(err, ErrNeedsDetective):
		c.JSON(http.StatusConflict, gin.H{"title": err.Error(), "status": http.StatusConflict})
	default:
		c.JSON(http.StatusInternalServerError, gin.H{"title": "internal error", "status": http.StatusInternalServerError})
	}
}
