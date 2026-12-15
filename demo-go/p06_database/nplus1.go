package main

import (
	"context"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type caseNotes struct {
	ID    int64    `json:"id"`
	Title string   `json:"title"`
	Notes []string `json:"notes"`
}

func firstCases(ctx context.Context, pool *pgxpool.Pool, limit int) ([]caseNotes, error) {
	rows, err := pool.Query(ctx, `SELECT id, title FROM cases ORDER BY id LIMIT $1`, limit)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (caseNotes, error) {
		var c caseNotes
		err := row.Scan(&c.ID, &c.Title)
		return c, err
	})
}

// listNPlusOne asks for the cases, then asks again for the notes of each one: 1 + N queries.
func listNPlusOne(ctx context.Context, pool *pgxpool.Pool, limit int) ([]caseNotes, error) {
	list, err := firstCases(ctx, pool, limit)
	if err != nil {
		return nil, err
	}
	for i := range list {
		rows, err := pool.Query(ctx, `SELECT note FROM case_events WHERE case_id = $1 ORDER BY id`, list[i].ID)
		if err != nil {
			return nil, err
		}
		if list[i].Notes, err = pgx.CollectRows(rows, pgx.RowTo[string]); err != nil {
			return nil, err
		}
	}
	return list, nil
}

// listBatched asks for all the notes at once with ANY: 2 queries, however many cases.
func listBatched(ctx context.Context, pool *pgxpool.Pool, limit int) ([]caseNotes, error) {
	list, err := firstCases(ctx, pool, limit)
	if err != nil {
		return nil, err
	}
	ids := make([]int64, len(list))
	byID := make(map[int64]*caseNotes, len(list))
	for i := range list {
		ids[i] = list[i].ID
		byID[list[i].ID] = &list[i]
	}
	rows, err := pool.Query(ctx, `SELECT case_id, note FROM case_events WHERE case_id = ANY($1) ORDER BY id`, ids)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var caseID int64
		var note string
		if err := rows.Scan(&caseID, &note); err != nil {
			return nil, err
		}
		byID[caseID].Notes = append(byID[caseID].Notes, note)
	}
	return list, rows.Err()
}

// casesWithNotes serves GET /cases-with-notes?mode=n1|batched&limit=20 and reports how many queries it took.
func casesWithNotes(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
		list := listBatched
		if c.Query("mode") == "n1" {
			list = listNPlusOne
		}
		ctx, count := withCount(c.Request.Context())
		start := time.Now()
		got, err := list(ctx, pool, limit)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"title": "internal error", "status": http.StatusInternalServerError})
			return
		}
		c.JSON(http.StatusOK, gin.H{"cases": len(got), "queries": count.Load(), "ms": time.Since(start).Milliseconds()})
	}
}
