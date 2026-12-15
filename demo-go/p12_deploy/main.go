package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"sync/atomic"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
)

// Config is read from the environment once, at start. Nothing below main reads os.Getenv again.
type Config struct {
	Addr        string
	ArchiveURL  string
	ReportToken string
	Warmup      time.Duration
	PreStopWait time.Duration
	DrainBudget time.Duration
}

func loadConfig(getenv func(string) string) (Config, error) {
	var missing []string
	need := func(name string) string {
		v := getenv(name)
		if v == "" {
			missing = append(missing, name)
		}
		return v
	}
	cfg := Config{
		Addr:        ":" + or(getenv("PORT"), "4334"),
		ArchiveURL:  need("ARCHIVE_URL"),
		ReportToken: need("REPORT_TOKEN"),
	}
	var err error
	for _, d := range []struct {
		dst  *time.Duration
		name string
		def  string
	}{
		{&cfg.Warmup, "WARMUP", "1s"},
		{&cfg.PreStopWait, "PRESTOP_WAIT", "2s"},
		{&cfg.DrainBudget, "DRAIN_BUDGET", "10s"},
	} {
		if *d.dst, err = time.ParseDuration(or(getenv(d.name), d.def)); err != nil {
			return Config{}, fmt.Errorf("%s: %w", d.name, err)
		}
	}
	if len(missing) > 0 {
		return Config{}, fmt.Errorf("missing required environment variables: %s", strings.Join(missing, ", "))
	}
	return cfg, nil
}

func or(v, def string) string {
	if v == "" {
		return def
	}
	return v
}

// ready is the service's own answer to "send me traffic?". It holds no connection to anything else.
var ready atomic.Bool

func livez(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "alive"})
}

func readyz(c *gin.Context) {
	if !ready.Load() {
		c.JSON(http.StatusServiceUnavailable, gin.H{"status": "not ready"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ready"})
}

func main() {
	cfg, err := loadConfig(os.Getenv)
	if err != nil {
		fmt.Fprintln(os.Stderr, "config error:", err)
		os.Exit(1)
	}
	slog.Info("config loaded", "addr", cfg.Addr, "archive_url", cfg.ArchiveURL, "report_token", "set")

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery())
	r.GET("/healthz", livez)
	r.GET("/readyz", readyz)
	r.GET("/cases/:id", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"id": c.Param("id"), "status": "open", "history_from": cfg.ArchiveURL})
	})
	r.GET("/slow", func(c *gin.Context) {
		ms, _ := time.ParseDuration(or(c.Query("d"), "3s"))
		time.Sleep(ms)
		c.JSON(http.StatusOK, gin.H{"status": "finished", "after": ms.String()})
	})

	srv := &http.Server{Addr: cfg.Addr, Handler: r}
	go func() {
		if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
			slog.Error("server stopped", "error", err.Error())
			os.Exit(1)
		}
	}()
	slog.Info("listening", "addr", cfg.Addr, "warmup", cfg.Warmup.String())
	go func() {
		time.Sleep(cfg.Warmup)
		ready.Store(true)
		slog.Info("warm, ready for traffic")
	}()

	stop, cancel := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer cancel()
	<-stop.Done()

	ready.Store(false)
	slog.Info("SIGTERM: not ready, still serving", "wait", cfg.PreStopWait.String())
	time.Sleep(cfg.PreStopWait)
	drain, cancelDrain := context.WithTimeout(context.Background(), cfg.DrainBudget)
	defer cancelDrain()
	if err := srv.Shutdown(drain); err != nil {
		slog.Error("drain budget spent, exiting with work unfinished", "error", err.Error())
		os.Exit(1)
	}
	slog.Info("drained, exiting")
}
