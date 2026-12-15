package main

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"sync/atomic"
	"time"

	"github.com/gin-gonic/gin"
)

type Server struct {
	db          *DB
	cache       *memCache // nil when the cache is off
	batch       bool
	compileOnce bool
	freezeUntil atomic.Int64 // unix nanoseconds; requests wait until then
}

// busy answers 503 when the pool could not serve the request before its deadline, and 500 for anything else.
func busy(c *gin.Context, err error) {
	if errors.Is(err, context.DeadlineExceeded) {
		c.JSON(http.StatusServiceUnavailable, gin.H{"title": "database busy", "status": http.StatusServiceUnavailable})
		return
	}
	c.JSON(http.StatusInternalServerError, gin.H{"title": "internal error", "status": http.StatusInternalServerError})
}

func (s *Server) getCase(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"title": "bad id", "status": http.StatusBadRequest})
		return
	}
	if s.cache != nil {
		if found, ok := s.cache.Get(id); ok {
			c.JSON(http.StatusOK, found)
			return
		}
	}
	found, err := s.db.Get(c.Request.Context(), id)
	if err != nil {
		busy(c, err)
		return
	}
	if s.cache != nil {
		s.cache.Set(found)
	}
	c.JSON(http.StatusOK, found)
}

// listCases returns 20 cases, each with its owner's name.
func (s *Server) listCases(c *gin.Context) {
	ctx := c.Request.Context()
	cases, err := s.db.List(ctx, 20)
	if err != nil {
		busy(c, err)
		return
	}
	if s.batch {
		ids := make([]int, len(cases))
		for i, k := range cases {
			ids[i] = k.OwnerID
		}
		owners, err := s.db.Owners(ctx, ids)
		if err != nil {
			busy(c, err)
			return
		}
		for i := range cases {
			cases[i].Owner = owners[cases[i].OwnerID]
		}
	} else {
		for i := range cases {
			name, err := s.db.Owner(ctx, cases[i].OwnerID)
			if err != nil {
				busy(c, err)
				return
			}
			cases[i].Owner = name
		}
	}
	c.JSON(http.StatusOK, cases)
}

// codePattern accepts a case code whose prefix is one of the 300 known desk codes, such as D017-2041.
func codePattern() string {
	prefixes := make([]string, 300)
	for i := range prefixes {
		prefixes[i] = fmt.Sprintf("D%03d", i)
	}
	return `^(?:` + strings.Join(prefixes, "|") + `)-\d{4}$`
}

var codeRe = regexp.MustCompile(codePattern())

// lookup checks a case code. It touches no database: any time it costs is the CPU of this process.
func (s *Server) lookup(c *gin.Context) {
	re := codeRe
	if !s.compileOnce {
		re = regexp.MustCompile(codePattern())
	}
	code := c.Param("code")
	if !re.MatchString(code) {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"title": "bad code", "status": http.StatusUnprocessableEntity})
		return
	}
	c.JSON(http.StatusOK, gin.H{"code": code})
}

// freeze makes every request wait for d: a stand-in for a pause the whole process feels (a lock, a failover).
func (s *Server) freeze(c *gin.Context) {
	ms, _ := strconv.Atoi(c.Query("ms"))
	s.freezeUntil.Store(time.Now().Add(time.Duration(ms) * time.Millisecond).UnixNano())
	c.Status(http.StatusNoContent)
}

func (s *Server) hiccup(c *gin.Context) {
	if wait := time.Until(time.Unix(0, s.freezeUntil.Load())); wait > 0 && c.FullPath() != "/admin/freeze" {
		time.Sleep(wait)
	}
	c.Next()
}

func (s *Server) stats(c *gin.Context) {
	out := gin.H{"queries": s.db.queries.Load()}
	if s.cache != nil {
		out["cache_hits"] = s.cache.hits.Load()
		out["cache_misses"] = s.cache.misses.Load()
	}
	c.JSON(http.StatusOK, out)
}
