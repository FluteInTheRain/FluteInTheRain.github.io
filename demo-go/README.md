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
| `p06_database` | 6 database access layer | `docker compose up -d --wait`, then `go run ./p06_database migrate`, `go run ./p06_database seed`, `go run ./p06_database` (port 4327; `POOL_MAX=4`, `REPO=gorm` optional); integration tests: `go test -tags integration -v ./p06_database` |

## Database for post 6 onward

`docker-compose.yml` starts PostgreSQL on `127.0.0.1:5543` (user, password and database are all `demo`; project name `beg-demo-go-p06`, named volume
`beg_demo_pgdata`). `docker compose up -d --wait`, and `docker compose down -v` erases it. Right after the first start the host port can take a few
seconds longer than the container's health check to accept connections; retry if the first `go run` cannot connect.

Pinned versions (captured 2026-12-15): PostgreSQL 17.6 (`postgres:17.6-alpine`), `github.com/jackc/pgx/v5` v5.13.0, `gorm.io/gorm` v1.31.2,
`gorm.io/driver/postgres` v1.6.3. `p06_database/case.go`, `service.go` and `handler.go` are byte-for-byte copies of `p04_layers`; the new
repository plugs into the same `CaseRepository`.
| `p07_concurrency` | 7 concurrency in a service | `go run ./p07_concurrency` (port 4328; flags `-timeout`, `-archive-delay`, `-workers`, `-buffer`) then `curl -s localhost:4328/cases/c-1/history`; `kill -TERM` to see the drained shutdown |
| `p08_auth` | 8 auth: passwords, JWT, OAuth2, BOLA | `JWT_KEY=<any throwaway value> go run ./p08_auth` (port 4329; `-ttl 1s` for short-lived tokens), then `curl -s -d '{"username":"wren","password":"wren-demo-pass"}' localhost:4329/login`; `go run ./p08_auth hash`, `decode <token>` and `forge <token>` are helpers; users wren, finch, ada, tam (passwords `<name>-demo-pass`, all fake) live in memory |
| `p09_cache` | 9 caching and queues | `docker compose up -d --wait redis` (Redis 7.4.6 on `127.0.0.1:6390`, no volume), then `go run ./p09_cache` (port 4330; flags `-ttl`, `-singleflight`, `-ack-delay`, `-dedupe`, `-redis`) then `curl -si localhost:4330/cases/c-1`; `POST /cases/c-1/notify?fail=2` queues a job that fails twice; `kill -9` with `-ack-delay 3s` shows a redelivered job |
| `p10_observability` | 10 observability | `go run ./p10_observability` (port 4332) then `curl -H 'X-Request-ID: req-a1' localhost:4332/cases/c-1/history` and `curl -s localhost:4332/metrics`; `/cases/c-2/history` is the slow one (504); `/bad/cases/:id` and `/bad/healthz` are the two traps. Logs and spans print to stdout; no collector |
| `p11_performance` | 11 performance and p99 | `go run ./p11_performance` (port 4333; pprof on `127.0.0.1:4334`; flags `-pool`, `-query`, `-timeout`, `-cache`, `-batch`, `-compile-once`), then in another terminal `go run ./p11_performance/loadgen -mode open -rate 250 -duration 20s -hist` (`-mode closed -workers N`, `-freeze-at 1s -freeze 1s`, `-path /lookup/D017-2041`, `-n`, `-seed`); `curl -s localhost:4333/metrics` and `/stats`; `curl -o cpu.pprof 'localhost:4334/debug/pprof/profile?seconds=8'` then `go tool pprof -top -cum`. The database is a stand-in (a pool and a fixed query time), not Postgres |
| `p12_deploy` | 12 production deploy | `docker build -f p12_deploy/Dockerfile -t beg-p12-app .` (run from `demo-go/`; `Dockerfile.single` is the one-stage comparison), then `docker run -p 127.0.0.1:4354:4334 -e ARCHIVE_URL=http://archive.internal:8080 -e REPORT_TOKEN=<any throwaway value> beg-p12-app`; `curl localhost:4354/healthz`, `/readyz`, `/slow?d=4s`; `docker kill --signal=TERM <container>` shows the drain. Env: `PORT`, `WARMUP`, `PRESTOP_WAIT`, `DRAIN_BUDGET`. `k8s/*.yaml` are shown in the post and only parsed as YAML, never applied. Base images: `golang:1.27.1-alpine`, `alpine:3.22` |
