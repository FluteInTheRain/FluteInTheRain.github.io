package main

import (
	"flag"
	"log"
	"os"
	"time"

	"github.com/gin-gonic/gin"
)

func main() {
	ttl := flag.Duration("ttl", 15*time.Minute, "lifetime of an access token")
	flag.Parse()
	switch flag.Arg(0) {
	case "hash":
		hashTimings()
		return
	case "decode":
		decode(flag.Arg(1))
		return
	case "forge":
		forge(flag.Arg(1))
		return
	}

	// The signing key comes from the environment, never from the source.
	key := os.Getenv("JWT_KEY")
	if key == "" {
		log.Fatal("JWT_KEY is not set")
	}
	log.SetFlags(log.Ltime | log.Lmicroseconds)

	s := &server{key: []byte(key), ttl: *ttl, users: newUsers(), cases: newCaseStore(),
		sessions: map[string]string{}, pending: map[string]string{}}

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery())
	r.POST("/login", s.login)
	r.POST("/session/login", s.sessionLogin)
	r.GET("/session/me", s.sessionMe)
	r.POST("/session/logout", s.sessionLogout)
	r.GET("/oauth/login", s.oauthStart)
	r.GET("/oauth/callback", s.oauthCallback)

	api := r.Group("/", authenticate(s.key))
	api.GET("/me", s.me)
	api.GET("/cases/:id", requireScope("cases:read"), s.getCase)
	api.GET("/bad/cases/:id", requireScope("cases:read"), s.badGetCase)
	api.POST("/cases/:id/close", requireScope("cases:write"), s.closeCase)

	log.Fatal(r.Run(":4329"))
}
