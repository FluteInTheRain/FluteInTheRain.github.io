package main

import (
	"log/slog"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

func main() {
	setupLogging()
	setupTracing()
	m := newMetrics()

	repo := newMemoryRepo()
	repo.Add(Case{Title: "The missing gnome", Status: "open"})
	repo.Add(Case{Title: "The silent bell", Status: "open"})
	archive := archiveClient{baseURL: "http://127.0.0.1:4332", timeout: 500 * time.Millisecond, http: &http.Client{}}
	handler := NewCaseHandler(NewCaseService(repo, archive), m)

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery(), observe(m))
	handler.Register(r)
	r.GET("/metrics", gin.WrapH(promhttp.HandlerFor(m.reg, promhttp.HandlerOpts{})))

	slog.Info("listening", "addr", ":4332")
	if err := r.Run(":4332"); err != nil {
		slog.Error("server stopped", "error", err.Error())
	}
}
