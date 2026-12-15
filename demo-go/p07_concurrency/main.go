package main

import (
	"context"
	"errors"
	"flag"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
)

func main() {
	archiveDelay := flag.Duration("archive-delay", 2*time.Second, "how long the archive takes to answer")
	archiveTimeout := flag.Duration("timeout", 300*time.Millisecond, "deadline for the call to the archive")
	workers := flag.Int("workers", 1, "report workers")
	buffer := flag.Int("buffer", 2, "report jobs that may wait in the channel")
	flag.Parse()
	log.SetFlags(log.Ltime | log.Lmicroseconds)

	repo := newMemoryRepo()
	repo.Add(Case{Title: "The missing gnome", Status: "open"})
	svc := NewCaseService(repo, slowArchive{delay: *archiveDelay}, *archiveTimeout)
	reporter := NewReporter(*workers, *buffer, 500*time.Millisecond)
	handler := NewCaseHandler(svc, reporter)

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery())
	handler.Register(r)
	r.POST("/bad/cases/:id/report", badReport)
	r.POST("/copy/cases/:id/report", copiedReport)
	r.POST("/ctx/cases/:id/report", ctxReport)

	srv := &http.Server{Addr: ":4328", Handler: r}
	go func() {
		if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
			log.Fatal(err)
		}
	}()
	log.Printf("listening on %s", srv.Addr)

	stop, cancelSignals := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer cancelSignals()
	<-stop.Done()

	log.Println("shutdown: signal received, closing the door")
	drain, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(drain); err != nil {
		log.Printf("shutdown: gave up waiting for requests: %v", err)
	}
	log.Println("shutdown: no request is running")
	reporter.Stop()
	log.Println("shutdown: workers finished, exiting")
}
