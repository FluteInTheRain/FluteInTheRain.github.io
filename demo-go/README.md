# demo-go

Demo service for the series "Backend with Go and Gin". One folder per post (`pNN_<topic>/main.go`), additive.
Gin v1.12.0, Go 1.27.1, captured 2026-12-14. Code shown in a post is byte-identical to a file here
(`node scripts/backend/codecheck.ts <post.mdx>`).

| Folder | Post | Run |
|---|---|---|
| `p01_lifecycle` | 1 request lifecycle | `go run ./p01_lifecycle` then `curl -si localhost:4324/cases/7` |
| `p02_rest` | 2 REST API design | `go run ./p02_rest` then `curl -si localhost:4324/v1/cases/3` (offset and cursor lists, 201/204/405, Idempotency-Key, `/v2`) |
| `p03_validation` | 3 validation and one error shape | `go run ./p03_validation` (listens on `:4343`) then `curl -si -X POST localhost:4343/cases -H 'content-type: application/json' -d '{"title":"??","priority":9}'` |
| `p04_layers` | 4 layered architecture | `go run ./p04_layers` (port 4326) then `curl -s -X POST localhost:4326/cases/c-1/close` |
| `p05_testing` | 5 testing strategy | `go test -v ./p05_testing` (port 4325 for `go run ./p05_testing`); `-tags brittle` and `-tags lazy` run the two tests that fail on purpose |
