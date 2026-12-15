//go:build integration

package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func init() { slog.SetDefault(slog.New(slog.NewTextHandler(io.Discard, nil))) } // keep migration and query logs out of test output

// testSchema gives each test its own empty schema in the real database, migrated by the real migrate function.
func testSchema(t *testing.T) (*pgxpool.Pool, string) {
	t.Helper()
	ctx := context.Background()
	url := env("DATABASE_URL", defaultDatabaseURL)
	admin, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatalf("connect (is docker compose up?): %v", err)
	}
	schema := fmt.Sprintf("t_%d", time.Now().UnixNano())
	if _, err := admin.Exec(ctx, "CREATE SCHEMA "+schema); err != nil {
		t.Fatalf("create schema: %v", err)
	}
	cfg, err := poolConfig(url, 4)
	if err != nil {
		t.Fatal(err)
	}
	cfg.ConnConfig.RuntimeParams["search_path"] = schema
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		pool.Close()
		admin.Exec(ctx, "DROP SCHEMA "+schema+" CASCADE")
		admin.Close()
	})
	if err := migrate(ctx, pool); err != nil {
		t.Fatalf("migrate: %v", err)
	}
	return pool, schema
}

func TestRepoRoundTrip(t *testing.T) {
	pool, _ := testSchema(t)
	repo := NewPgRepo(pool)

	added, err := repo.Add(Case{Title: "The missing gnome", Status: "open"})
	if err != nil {
		t.Fatal(err)
	}
	if added.ID != "c-1" {
		t.Fatalf("first id = %q, want c-1", added.ID)
	}
	added.Detective = "wren"
	if err := repo.Save(added); err != nil {
		t.Fatal(err)
	}
	got, err := repo.Get("c-1")
	if err != nil || got != added {
		t.Fatalf("Get = %+v, %v; want %+v", got, err, added)
	}
}

func TestRepoMissingIsErrNotFound(t *testing.T) {
	pool, _ := testSchema(t)
	repo := NewPgRepo(pool)
	for _, id := range []string{"c-99", "nonsense", "c-"} {
		if _, err := repo.Get(id); !errors.Is(err, ErrNotFound) {
			t.Errorf("Get(%q) error = %v, want ErrNotFound", id, err)
		}
	}
	if err := repo.Save(Case{ID: "c-99"}); !errors.Is(err, ErrNotFound) {
		t.Errorf("Save of a missing case error = %v, want ErrNotFound", err)
	}
}

// The service from post 4, unchanged, on top of the real database: the rules still hold.
func TestServiceRulesOverPostgres(t *testing.T) {
	pool, _ := testSchema(t)
	svc := NewCaseService(NewPgRepo(pool))

	c, _ := svc.Open("The missing gnome")
	if _, err := svc.Close(c.ID); !errors.Is(err, ErrNeedsDetective) {
		t.Fatalf("close without detective: %v", err)
	}
	if _, err := svc.Assign(c.ID, "wren"); err != nil {
		t.Fatal(err)
	}
	if closed, err := svc.Close(c.ID); err != nil || closed.Status != "closed" {
		t.Fatalf("close: %+v, %v", closed, err)
	}
	if _, err := svc.Assign(c.ID, "moss"); !errors.Is(err, ErrNotOpen) {
		t.Fatalf("assign to closed: %v", err)
	}
}

// A failure after the first statement must leave nothing behind.
func TestTransactionRollsBack(t *testing.T) {
	pool, _ := testSchema(t)
	ctx := context.Background()
	repo := NewPgRepo(pool)
	c, _ := repo.Add(Case{Title: "t", Status: "open"})

	err := withTx(ctx, pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `UPDATE cases SET status = 'closed' WHERE id = 1`); err != nil {
			return err
		}
		return errSimulated
	})
	if !errors.Is(err, errSimulated) {
		t.Fatalf("withTx error = %v", err)
	}
	if got, _ := repo.Get(c.ID); got.Status != "open" {
		t.Fatalf("status after rollback = %q, want open", got.Status)
	}
}

func TestMigrateTwiceChangesNothing(t *testing.T) {
	pool, _ := testSchema(t)
	if err := migrate(context.Background(), pool); err != nil {
		t.Fatalf("second migrate: %v", err)
	}
	var n int
	pool.QueryRow(context.Background(), `SELECT count(*) FROM schema_migrations`).Scan(&n)
	if n != 2 {
		t.Fatalf("schema_migrations has %d rows, want 2", n)
	}
}

func TestNPlusOneVersusBatched(t *testing.T) {
	pool, _ := testSchema(t)
	ctx := context.Background()
	if err := seed(ctx, pool); err != nil {
		t.Fatal(err)
	}
	for name, tc := range map[string]struct {
		list func(context.Context, *pgxpool.Pool, int) ([]caseNotes, error)
		want int64
	}{"n+1": {listNPlusOne, 21}, "batched": {listBatched, 2}} {
		counted, n := withCount(ctx)
		got, err := tc.list(counted, pool, 20)
		if err != nil || len(got) != 20 || len(got[0].Notes) != 3 {
			t.Fatalf("%s: %d cases, err %v", name, len(got), err)
		}
		if n.Load() != tc.want {
			t.Errorf("%s ran %d queries, want %d", name, n.Load(), tc.want)
		}
	}
}

// GORM's Updates with a struct skips zero values: setting a detective back to "" silently does nothing.
func TestGormStructUpdateSkipsZeroValues(t *testing.T) {
	pool, schema := testSchema(t)
	repo := NewPgRepo(pool)
	c, _ := repo.Add(Case{Title: "t", Status: "open", Detective: "wren"})

	db, err := gorm.Open(postgres.Open(env("DATABASE_URL", defaultDatabaseURL) + "?search_path=" + schema))
	if err != nil {
		t.Fatal(err)
	}
	res := db.Model(&caseRow{}).Where("id = ?", 1).Updates(caseRow{Detective: ""})
	got, _ := repo.Get(c.ID)
	if res.Error != nil || res.RowsAffected != 0 || got.Detective != "wren" {
		t.Fatalf("struct update: rows %d, err %v, detective %q", res.RowsAffected, res.Error, got.Detective)
	}
	(&GormRepo{db: db}).Save(Case{ID: c.ID, Title: "t", Status: "open", Detective: ""})
	if got, _ := repo.Get(c.ID); got.Detective != "" {
		t.Fatalf("map update left detective %q", got.Detective)
	}
}
