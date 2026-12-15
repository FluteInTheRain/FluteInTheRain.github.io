package main

import (
	"context"
	"flag"
	"log"
	"net/http"
	_ "net/http/pprof" // registers /debug/pprof/* on the default mux
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

func main() {
	poolSize := flag.Int("pool", 8, "connections in the pool")
	query := flag.Duration("query", 5*time.Millisecond, "time one query takes")
	timeout := flag.Duration("timeout", 2*time.Second, "deadline for one request, waiting for a connection included")
	useCache := flag.Bool("cache", false, "cache single cases inside the process")
	batch := flag.Bool("batch", false, "load the owners of a list with one query instead of one per case")
	compileOnce := flag.Bool("compile-once", false, "compile the code pattern once, not on every request")
	flag.Parse()
	log.SetFlags(log.Ltime | log.Lmicroseconds)

	s := &Server{db: NewDB(*poolSize, *query), batch: *batch, compileOnce: *compileOnce}
	if *useCache {
		s.cache = newMemCache(30 * time.Second)
	}
	reg := prometheus.NewRegistry()
	latency := newLatency(reg)

	// The profiler listens on its own loopback-only port, never on the port users reach.
	go func() { log.Println(http.ListenAndServe("127.0.0.1:4334", nil)) }()

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery(), timed(latency), s.hiccup, deadline(*timeout))
	r.GET("/cases/:id", s.getCase)
	r.GET("/cases", s.listCases)
	r.GET("/lookup/:code", s.lookup)
	r.POST("/admin/freeze", s.freeze)
	r.GET("/stats", s.stats)
	r.GET("/metrics", gin.WrapH(promhttp.HandlerFor(reg, promhttp.HandlerOpts{})))

	log.Printf("listening on :4333 (pool=%d query=%s timeout=%s cache=%v batch=%v compile-once=%v), pprof on 127.0.0.1:4334",
		*poolSize, *query, *timeout, *useCache, *batch, *compileOnce)
	log.Fatal(r.Run(":4333"))
}

// deadline gives every request a time limit; the pool wait counts against it.
func deadline(d time.Duration) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), d)
		defer cancel()
		c.Request = c.Request.WithContext(ctx)
		c.Next()
	}
}
