package main

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

func main() {
	// Wiring: the only place that knows which concrete piece sits under which.
	repo := newMemoryRepo()
	svc := NewCaseService(repo)
	handler := NewCaseHandler(svc)

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery())
	handler.Register(r)
	r.POST("/fat/cases/:id/close", fatClose) // the "before" picture, for comparison

	srv := &http.Server{Addr: ":4326", Handler: r}
	log.Fatal(srv.ListenAndServe())
}
