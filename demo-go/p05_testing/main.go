package main

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

// newRouter wires the layers on top of whatever repository it is given.
// main passes the real one; a test passes a stand-in.
func newRouter(repo CaseRepository) *gin.Engine {
	svc := NewCaseService(repo)
	handler := NewCaseHandler(svc)

	r := gin.New()
	r.Use(gin.Recovery())
	handler.Register(r)
	return r
}

func main() {
	gin.SetMode(gin.ReleaseMode)
	srv := &http.Server{Addr: ":4325", Handler: newRouter(newMemoryRepo())}
	log.Fatal(srv.ListenAndServe())
}
