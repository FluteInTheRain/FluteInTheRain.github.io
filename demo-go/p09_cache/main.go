package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
)

type Server struct {
	db    *slowDB
	cache *CaseCache
	queue *Queue
	rdb   *redis.Client
}

func main() {
	addr := flag.String("redis", "127.0.0.1:6390", "Redis address")
	ttl := flag.Duration("ttl", 30*time.Second, "how long a cached case lives")
	dbDelay := flag.Duration("db-delay", 200*time.Millisecond, "how long one database read takes")
	collapse := flag.Bool("singleflight", false, "let one request per key rebuild a missing entry")
	ackDelay := flag.Duration("ack-delay", 0, "pause after the side effect, before the acknowledgement")
	dedupe := flag.Bool("dedupe", false, "use the job id as an idempotency key")
	attempts := flag.Int("attempts", 4, "attempts before a job goes to the dead list")
	flag.Parse()
	log.SetFlags(log.Ltime | log.Lmicroseconds)

	// A cache that is down must fail fast: short timeouts and no retries, or every request pays for it.
	rdb := redis.NewClient(&redis.Options{
		Addr:          *addr,
		DialTimeout:   100 * time.Millisecond,
		ReadTimeout:   100 * time.Millisecond,
		DialerRetries: 1,
		MaxRetries:    -1,
	})
	db := newSlowDB(*dbDelay)
	s := &Server{
		db:    db,
		cache: &CaseCache{rdb: rdb, db: db, ttl: *ttl, collapseMiss: *collapse},
		queue: &Queue{rdb: rdb, ackDelay: *ackDelay, dedupe: *dedupe, maxAttempts: *attempts, baseDelay: 100 * time.Millisecond},
		rdb:   rdb,
	}

	if err := rdb.Ping(context.Background()).Err(); err != nil {
		log.Printf("redis at %s is not answering: %v", *addr, err)
	} else {
		log.Printf("redis at %s answers", *addr)
	}
	s.queue.Recover(context.Background())
	go s.queue.Run(context.Background())

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.GET("/cases/:id", s.getCase)
	r.POST("/cases/:id/close", s.closeCase(true))
	r.POST("/stale/cases/:id/close", s.closeCase(false))
	r.POST("/cases/:id/notify", s.notify)
	r.GET("/stats", s.stats)
	r.GET("/outbox", s.outbox)
	log.Printf("listening on :4330")
	log.Fatal(r.Run(":4330"))
}

func (s *Server) getCase(c *gin.Context) {
	found, source, err := s.cache.Get(c.Request.Context(), c.Param("id"))
	if errors.Is(err, ErrNotFound) {
		c.JSON(http.StatusNotFound, gin.H{"title": "case not found", "status": http.StatusNotFound})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"title": "could not read the case", "status": http.StatusInternalServerError})
		return
	}
	c.Header("X-Cache", source)
	c.JSON(http.StatusOK, found)
}

// closeCase changes the database. With forget on, it also drops the cached copy; the stale route does not.
func (s *Server) closeCase(forget bool) gin.HandlerFunc {
	return func(c *gin.Context) {
		id := c.Param("id")
		if err := s.db.Close(id); err != nil {
			c.JSON(http.StatusNotFound, gin.H{"title": "case not found", "status": http.StatusNotFound})
			return
		}
		if forget {
			s.cache.Forget(c.Request.Context(), id)
		}
		c.Status(http.StatusNoContent)
	}
}

func (s *Server) notify(c *gin.Context) {
	fail, _ := strconv.Atoi(c.DefaultQuery("fail", "0"))
	n, err := s.rdb.Incr(c.Request.Context(), "jobs:seq").Result()
	if err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"title": "queue unavailable", "status": http.StatusServiceUnavailable})
		return
	}
	job := Job{ID: fmt.Sprintf("j-%d", n), CaseID: c.Param("id"), FailTimes: fail}
	if err := s.queue.Enqueue(c.Request.Context(), job); err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"title": "queue unavailable", "status": http.StatusServiceUnavailable})
		return
	}
	c.JSON(http.StatusAccepted, gin.H{"job": job.ID})
}

func (s *Server) stats(c *gin.Context) {
	ctx := c.Request.Context()
	c.JSON(http.StatusOK, gin.H{
		"db_reads":   s.db.hits.Load(),
		"queued":     s.rdb.LLen(ctx, queueKey).Val(),
		"processing": s.rdb.LLen(ctx, processingKey).Val(),
		"dead":       s.rdb.LLen(ctx, deadKey).Val(),
	})
}

func (s *Server) outbox(c *gin.Context) {
	c.JSON(http.StatusOK, s.rdb.LRange(c.Request.Context(), outboxKey, 0, -1).Val())
}
