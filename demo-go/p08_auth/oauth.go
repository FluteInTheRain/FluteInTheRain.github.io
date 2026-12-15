package main

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"net/http"
	"net/url"

	"github.com/gin-gonic/gin"
)

func randomString(n int) string {
	raw := make([]byte, n)
	_, _ = rand.Read(raw)
	return base64.RawURLEncoding.EncodeToString(raw)
}

// oauthStart is step 1 of the authorization-code flow: send the browser to the provider,
// with a state to recognise our own request and a PKCE challenge that only we can answer.
func (s *server) oauthStart(c *gin.Context) {
	state, verifier := randomString(16), randomString(32)
	s.mu.Lock()
	s.pending[state] = verifier
	s.mu.Unlock()
	challenge := sha256.Sum256([]byte(verifier))
	q := url.Values{
		"response_type":         {"code"},
		"client_id":             {"case-desk"},
		"redirect_uri":          {"http://localhost:4329/oauth/callback"},
		"scope":                 {"cases:read"},
		"state":                 {state},
		"code_challenge":        {base64.RawURLEncoding.EncodeToString(challenge[:])},
		"code_challenge_method": {"S256"},
	}
	c.Redirect(http.StatusFound, "https://id.example.com/authorize?"+q.Encode())
}

// oauthCallback is step 3: the provider sent the browser back with a code. A state we never issued is refused.
func (s *server) oauthCallback(c *gin.Context) {
	s.mu.Lock()
	verifier, ok := s.pending[c.Query("state")]
	delete(s.pending, c.Query("state"))
	s.mu.Unlock()
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{"title": "unknown state", "status": http.StatusBadRequest})
		return
	}
	c.JSON(http.StatusOK, gin.H{"next": "POST the code and the code_verifier to the provider's token endpoint", "verifier_length": len(verifier)})
}
