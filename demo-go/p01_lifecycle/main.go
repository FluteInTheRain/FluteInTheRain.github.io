package main

import (
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// timing wraps every handler: code before c.Next() runs on the way in,
// code after it runs on the way out.
func timing() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		c.Next()
		fmt.Printf("%s %s -> %d in %s\n", c.Request.Method, c.Request.URL.Path, c.Writer.Status(), time.Since(start).Round(time.Microsecond))
	}
}

func getCase(c *gin.Context) {
	id := c.Param("id")
	c.JSON(http.StatusOK, gin.H{"id": id, "status": "open"})
}

func main() {
	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery(), timing())
	r.GET("/cases/:id", getCase)

	// r is an *gin.Engine, and an Engine is an http.Handler.
	srv := &http.Server{Addr: ":4324", Handler: r}
	log.Fatal(srv.ListenAndServe())
}
