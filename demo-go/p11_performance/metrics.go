package main

import (
	"fmt"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
)

// Buckets are chosen around what this service does: 5 ms is a normal query, 120 ms is a big one.
var latencyBuckets = []float64{0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5}

func newLatency(reg *prometheus.Registry) *prometheus.HistogramVec {
	h := prometheus.NewHistogramVec(prometheus.HistogramOpts{
		Name:    "http_request_duration_seconds",
		Help:    "Time to answer a request.",
		Buckets: latencyBuckets,
	}, []string{"route", "status"})
	reg.MustRegister(h)
	return h
}

func timed(h *prometheus.HistogramVec) gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		c.Next()
		h.WithLabelValues(c.FullPath(), fmt.Sprint(c.Writer.Status())).Observe(time.Since(start).Seconds())
	}
}
