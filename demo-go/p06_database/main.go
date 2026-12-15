package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

const defaultDatabaseURL = "postgres://demo:demo@localhost:5543/demo"

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func main() {
	ctx := context.Background()
	url := env("DATABASE_URL", defaultDatabaseURL)
	maxConns, _ := strconv.Atoi(env("POOL_MAX", "4"))
	cfg, err := poolConfig(url, int32(maxConns))
	if err != nil {
		log.Fatal(err)
	}
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		log.Fatal(err)
	}
	defer pool.Close()

	// Migrations and seed data are steps you run on purpose, not side effects of starting the server.
	if len(os.Args) > 1 {
		switch os.Args[1] {
		case "migrate":
			err = migrate(ctx, pool)
		case "seed":
			err = seed(ctx, pool)
		default:
			log.Fatalf("unknown command %q (use migrate or seed)", os.Args[1])
		}
		if err != nil {
			log.Fatal(err)
		}
		return
	}

	// Wiring, as in post 4: the one line that picks the storage.
	var repo CaseRepository = NewPgRepo(pool)
	if os.Getenv("REPO") == "gorm" {
		db, err := openGorm(url)
		if err != nil {
			log.Fatal(err)
		}
		repo = &GormRepo{db: db}
		defer func() { sqlDB, _ := db.DB(); sqlDB.Close() }()
	}
	svc := NewCaseService(repo)
	handler := NewCaseHandler(svc)

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery())
	handler.Register(r)
	r.POST("/cases/:id/close-loose", closeLoose(pool, svc))
	r.POST("/cases/:id/close-atomic", closeAtomic(pool))
	r.GET("/cases/:id/events", events(pool))
	r.GET("/cases-with-notes", casesWithNotes(pool))
	r.GET("/slow", slow(pool))
	r.GET("/debug/pool", poolStats(pool))
	if db, err := openGorm(url); err == nil {
		r.GET("/gorm/cases-with-notes", gormCases(db))
	}

	srv := &http.Server{Addr: ":4327", Handler: r}
	log.Fatal(srv.ListenAndServe())
}
