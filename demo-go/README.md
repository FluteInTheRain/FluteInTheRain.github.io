# demo-go

Demo service for the series "Backend with Go and Gin". One folder per post (`pNN_<topic>/main.go`), additive.
Gin v1.12.0, Go 1.27.1, captured 2026-12-14. Code shown in a post is byte-identical to a file here
(`node scripts/backend/codecheck.ts <post.mdx>`).

| Folder | Post | Run |
|---|---|---|
| `p01_lifecycle` | 1 request lifecycle | `go run ./p01_lifecycle` then `curl -si localhost:4324/cases/7` |
| `p04_layers` | 4 layered architecture | `go run ./p04_layers` (port 4326) then `curl -s -X POST localhost:4326/cases/c-1/close` |
