package main

import (
	"os"
	"testing"

	"github.com/gin-gonic/gin"
)

// TestMain runs once before every test in the package.
func TestMain(m *testing.M) {
	gin.SetMode(gin.TestMode)
	os.Exit(m.Run())
}
