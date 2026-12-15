package main

import (
	"context"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

// acquireWait is how long a request will wait for a free connection before it gives up.
const acquireWait = 800 * time.Millisecond

// slow holds one connection for a second, the way a slow query or a forgotten Release would.
func slow(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), acquireWait)
		defer cancel()
		conn, err := pool.Acquire(ctx)
		if err != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{"title": "database busy", "status": http.StatusServiceUnavailable, "error": err.Error()})
			return
		}
		defer conn.Release()
		if _, err := conn.Exec(c.Request.Context(), `SELECT pg_sleep(1)`); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"title": "internal error", "status": http.StatusInternalServerError})
			return
		}
		c.JSON(http.StatusOK, gin.H{"title": "done"})
	}
}

// poolStats shows what the pool is doing right now.
func poolStats(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		s := pool.Stat()
		c.JSON(http.StatusOK, gin.H{
			"max_conns":      s.MaxConns(),
			"acquired":       s.AcquiredConns(),
			"idle":           s.IdleConns(),
			"acquires":       s.AcquireCount(),
			"waited":         s.EmptyAcquireCount(),
			"canceled_waits": s.CanceledAcquireCount(),
		})
	}
}
