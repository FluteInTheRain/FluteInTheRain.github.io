package main

import (
	"crypto/rand"
	"encoding/hex"
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

type server struct {
	key      []byte
	ttl      time.Duration
	users    map[string]User
	cases    *caseStore
	mu       sync.Mutex
	sessions map[string]string // session id -> user id, kept on the server
	pending  map[string]string // oauth state -> pkce verifier
}

// dummyHash makes an unknown user cost as much to reject as a wrong password.
var dummyHash, _ = bcrypt.GenerateFromPassword([]byte("not-a-real-password"), bcrypt.DefaultCost)

func (s *server) login(c *gin.Context) {
	var in struct {
		Username string `json:"username" binding:"required"`
		Password string `json:"password" binding:"required"`
	}
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"title": "invalid body", "status": http.StatusBadRequest})
		return
	}
	u, found := s.users[in.Username]
	hash := u.Hash
	if !found {
		hash = dummyHash
	}
	if bcrypt.CompareHashAndPassword(hash, []byte(in.Password)) != nil || !found {
		c.JSON(http.StatusUnauthorized, gin.H{"title": "invalid credentials", "status": http.StatusUnauthorized})
		return
	}
	token, err := issueToken(s.key, u, s.ttl)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"title": "internal error", "status": http.StatusInternalServerError})
		return
	}
	c.JSON(http.StatusOK, gin.H{"access_token": token, "token_type": "Bearer", "expires_in": int(s.ttl.Seconds())})
}

func (s *server) me(c *gin.Context) {
	claims := c.MustGet("claims").(*Claims)
	c.JSON(http.StatusOK, gin.H{"sub": claims.Subject, "role": claims.Role, "scopes": claims.Scopes})
}

// getCase asks the second question: is this record yours?
func (s *server) getCase(c *gin.Context) {
	claims := c.MustGet("claims").(*Claims)
	found, err := s.cases.Get(c.Param("id"))
	if err != nil || (found.Owner != claims.Subject && claims.Role != "admin") {
		c.JSON(http.StatusNotFound, gin.H{"title": "case not found", "status": http.StatusNotFound})
		return
	}
	c.JSON(http.StatusOK, found)
}

// badGetCase checks the token and the scope, and never asks whose case it is.
func (s *server) badGetCase(c *gin.Context) {
	found, err := s.cases.Get(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"title": "case not found", "status": http.StatusNotFound})
		return
	}
	c.JSON(http.StatusOK, found)
}

func (s *server) closeCase(c *gin.Context) {
	claims := c.MustGet("claims").(*Claims)
	found, err := s.cases.Get(c.Param("id"))
	if err != nil || (found.Owner != claims.Subject && claims.Role != "admin") {
		c.JSON(http.StatusNotFound, gin.H{"title": "case not found", "status": http.StatusNotFound})
		return
	}
	found.Status = "closed"
	s.cases.Save(found)
	c.JSON(http.StatusOK, found)
}

// The session style, for comparison: the server remembers, so the server can forget.
func (s *server) sessionLogin(c *gin.Context) {
	raw := make([]byte, 16)
	_, _ = rand.Read(raw)
	sid := hex.EncodeToString(raw)
	s.mu.Lock()
	s.sessions[sid] = "u-1"
	s.mu.Unlock()
	c.JSON(http.StatusOK, gin.H{"session": sid})
}

func (s *server) sessionMe(c *gin.Context) {
	s.mu.Lock()
	user, ok := s.sessions[c.GetHeader("X-Session")]
	s.mu.Unlock()
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"title": "unknown session", "status": http.StatusUnauthorized})
		return
	}
	c.JSON(http.StatusOK, gin.H{"sub": user})
}

func (s *server) sessionLogout(c *gin.Context) {
	s.mu.Lock()
	delete(s.sessions, c.GetHeader("X-Session"))
	s.mu.Unlock()
	c.Status(http.StatusNoContent)
}
