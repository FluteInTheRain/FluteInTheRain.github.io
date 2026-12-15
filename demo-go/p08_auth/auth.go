package main

import (
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

// Claims is the payload of the token: signed, so it cannot be edited, but not encrypted.
type Claims struct {
	Role   string   `json:"role"`
	Scopes []string `json:"scopes"`
	jwt.RegisteredClaims
}

func issueToken(key []byte, u User, ttl time.Duration) (string, error) {
	now := time.Now()
	claims := Claims{
		Role:   u.Role,
		Scopes: scopesFor(u.Role),
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   u.ID,
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(ttl)),
		},
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(key)
}

func unauthorized(c *gin.Context, why string) {
	c.Header("WWW-Authenticate", "Bearer")
	c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"title": why, "status": http.StatusUnauthorized})
}

// authenticate answers "who is calling?" for every route behind it.
func authenticate(key []byte) gin.HandlerFunc {
	return func(c *gin.Context) {
		raw, ok := strings.CutPrefix(c.GetHeader("Authorization"), "Bearer ")
		if !ok {
			unauthorized(c, "missing bearer token")
			return
		}
		claims := &Claims{}
		_, err := jwt.ParseWithClaims(raw, claims,
			func(*jwt.Token) (any, error) { return key, nil },
			jwt.WithValidMethods([]string{"HS256"}), jwt.WithExpirationRequired())
		if err != nil {
			log.Printf("auth: token rejected: %v", err)
			unauthorized(c, "invalid token")
			return
		}
		c.Set("claims", claims)
		c.Next()
	}
}

// requireScope answers "may this token do this kind of thing?".
func requireScope(scope string) gin.HandlerFunc {
	return func(c *gin.Context) {
		claims := c.MustGet("claims").(*Claims)
		for _, s := range claims.Scopes {
			if s == scope {
				c.Next()
				return
			}
		}
		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"title": "missing scope " + scope, "status": http.StatusForbidden})
	}
}
