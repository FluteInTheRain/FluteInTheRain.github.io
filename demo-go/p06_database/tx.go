package main

import (
	"context"
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// withTx runs fn inside one transaction: commit if fn returns nil, roll back if it returns an error.
func withTx(ctx context.Context, pool *pgxpool.Pool, fn func(tx pgx.Tx) error) error {
	tx, err := pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx) // does nothing once Commit has run
	if err := fn(tx); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

var errSimulated = errors.New("simulated failure between the two statements")

// closeLoose closes a case and then writes its audit event, each on its own pooled connection. Two units of work.
func closeLoose(pool *pgxpool.Pool, svc *CaseService) gin.HandlerFunc {
	return func(c *gin.Context) {
		closed, err := svc.Close(c.Param("id"))
		if err == nil && c.Query("crash") == "1" {
			err = errSimulated
		}
		if err == nil {
			_, err = pool.Exec(c.Request.Context(), `INSERT INTO case_events (case_id, note) VALUES ($1, 'closed')`, mustID(closed.ID))
		}
		reply(c, http.StatusOK, closed, err)
	}
}

// closeAtomic does the same work in one transaction: a service built for this request over a repository bound to it.
func closeAtomic(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		var closed Case
		err := withTx(c.Request.Context(), pool, func(tx pgx.Tx) error {
			var err error
			closed, err = NewCaseService(NewPgRepo(tx)).Close(c.Param("id"))
			if err == nil && c.Query("crash") == "1" {
				err = errSimulated
			}
			if err != nil {
				return err
			}
			_, err = tx.Exec(c.Request.Context(), `INSERT INTO case_events (case_id, note) VALUES ($1, 'closed')`, mustID(closed.ID))
			return err
		})
		reply(c, http.StatusOK, closed, err)
	}
}

func mustID(id string) int64 {
	n, _ := parseID(id)
	return n
}

// events lists the audit notes of one case, so a client can see whether the second statement happened.
func events(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		n, err := parseID(c.Param("id"))
		if err != nil {
			reply(c, http.StatusOK, Case{}, err)
			return
		}
		rows, err := pool.Query(c.Request.Context(), `SELECT note FROM case_events WHERE case_id = $1 ORDER BY id`, n)
		if err != nil {
			reply(c, http.StatusOK, Case{}, err)
			return
		}
		notes, err := pgx.CollectRows(rows, pgx.RowTo[string])
		if err != nil {
			reply(c, http.StatusOK, Case{}, err)
			return
		}
		c.JSON(http.StatusOK, gin.H{"case": c.Param("id"), "events": notes})
	}
}
