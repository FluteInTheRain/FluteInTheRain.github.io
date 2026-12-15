package main

import (
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// badReport is the trap: the goroutine reads the *gin.Context after the handler has returned.
func badReport(c *gin.Context) {
	go func() {
		time.Sleep(300 * time.Millisecond)
		log.Printf("bad worker: building report for %q", c.Param("id"))
	}()
	c.JSON(http.StatusAccepted, gin.H{"status": "accepted"})
}

// copiedReport is the fix when you need the context: work on a copy made inside the handler.
func copiedReport(c *gin.Context) {
	cp := c.Copy()
	go func() {
		time.Sleep(300 * time.Millisecond)
		log.Printf("copy worker: building report for %q", cp.Param("id"))
	}()
	c.JSON(http.StatusAccepted, gin.H{"status": "accepted"})
}

// ctxReport hands the request's own context to the background goroutine.
func ctxReport(c *gin.Context) {
	ctx := c.Request.Context()
	go func() {
		time.Sleep(300 * time.Millisecond)
		log.Printf("ctx worker: request context after the handler returned: %v", ctx.Err())
	}()
	c.JSON(http.StatusAccepted, gin.H{"status": "accepted"})
}
