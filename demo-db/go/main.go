package main

import (
	"context"
	"fmt"
	"log"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const dsn = "postgres://postgres:demo@127.0.0.1:55432/demo_05go"

// The unsafe way: the user's text becomes part of the SQL text.
func unsafeLookup(ctx context.Context, conn *pgx.Conn, email string) {
	sql := "SELECT id, name, email FROM customer WHERE email = '" + email + "' ORDER BY id"
	fmt.Println("sent:", sql)
	show(ctx, conn, sql)
}

// The safe way: the SQL text is fixed, and the value travels separately as $1.
func safeLookup(ctx context.Context, conn *pgx.Conn, email string) {
	sql := "SELECT id, name, email FROM customer WHERE email = $1 ORDER BY id"
	fmt.Println("sent:", sql, "with $1 =", email)
	show(ctx, conn, sql, email)
}

func show(ctx context.Context, conn *pgx.Conn, sql string, args ...any) {
	rows, err := conn.Query(ctx, sql, args...)
	if err != nil {
		fmt.Println("error:", err)
		return
	}
	defer rows.Close()
	n := 0
	for rows.Next() {
		var id int
		var name, email string
		if err := rows.Scan(&id, &name, &email); err != nil {
			log.Fatal(err)
		}
		fmt.Printf("  row: %d | %s | %s\n", id, name, email)
		n++
	}
	if err := rows.Err(); err != nil {
		fmt.Println("error:", err)
		return
	}
	fmt.Println("  rows:", n)
}

func main() {
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, dsn)
	if err != nil {
		log.Fatal(err)
	}
	defer conn.Close(ctx)

	inputs := []string{
		"an@example.com",
		"x' OR '1'='1",
		"' UNION SELECT id, cash_balance::text, '-' FROM account WHERE 'a'='a",
	}

	fmt.Println("== string concatenation ==")
	for _, in := range inputs {
		unsafeLookup(ctx, conn, in)
	}

	fmt.Println("== parameter ==")
	for _, in := range inputs {
		safeLookup(ctx, conn, in)
	}

	fmt.Println("== prepared once, executed many times ==")
	if _, err := conn.Prepare(ctx, "find_customer",
		"SELECT id, name FROM customer WHERE email = $1"); err != nil {
		log.Fatal(err)
	}
	for _, email := range []string{"an@example.com", "binh@example.com", "chi@example.com"} {
		var id int
		var name string
		if err := conn.QueryRow(ctx, "find_customer", email).Scan(&id, &name); err != nil {
			log.Fatal(err)
		}
		fmt.Printf("  %s -> %d %s\n", email, id, name)
	}

	fmt.Println("== twenty lookups, one connection each time ==")
	opened := 0
	for i := 0; i < 20; i++ {
		c, err := pgx.Connect(ctx, dsn)
		if err != nil {
			log.Fatal(err)
		}
		opened++
		var n int
		if err := c.QueryRow(ctx, "SELECT count(*) FROM customer").Scan(&n); err != nil {
			log.Fatal(err)
		}
		c.Close(ctx)
	}
	fmt.Println("  connections opened:", opened)

	fmt.Println("== twenty lookups through a pool ==")
	pool, err := pgxpool.New(ctx, dsn)
	if err != nil {
		log.Fatal(err)
	}
	defer pool.Close()
	for i := 0; i < 20; i++ {
		var n int
		if err := pool.QueryRow(ctx, "SELECT count(*) FROM customer").Scan(&n); err != nil {
			log.Fatal(err)
		}
	}
	fmt.Println("  connections opened:", pool.Stat().NewConnsCount())
}
