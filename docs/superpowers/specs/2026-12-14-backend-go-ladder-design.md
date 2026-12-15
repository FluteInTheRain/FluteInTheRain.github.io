# Backend with Go and Gin: a ladder series for job interviews

Date: 2026-12-14. Status: **proposed**, awaiting Khang's approval. Replaces the live series "Backend with Python
FastAPI" (`backend-*`, 12 posts) once the new series is complete.

## Intent

Khang (2026-12-14): stop using Python for the backend series; teach backend with Go. Make the knowledge a **ladder**
(basics first, harder things inferred step by step) so it is easy to remember. Use a framework to teach, Gin. The goal
is **getting a backend job**. Style and content follow the current Go series (interview-focused ladder chapters).

Khang answered (2026-12-14):
- Reader: someone who has read the Go series (posts 1–9 at least). Backend is its continuation; no re-teaching of Go
  or of `net/http` basics (option A).
- Framework: Gin (chosen over chi because Gin is what job posts ask for).
- Style: same as the Go series after the 2026-12-14 ladder rewrite.

## Goals

- 12 posts, each a chapter: root idea, numbered sections from the root up to the traps, each section ends with
  `> **Say it in an interview:**` (English in both halves), then `## Remember this / Cần nhớ` (numbered list, 5–8
  points), then `## Asked in interviews / Câu hỏi phỏng vấn` (5 `<InterviewQ>`).
- **No concept is used before it is taught.** A concept has one owning post (ledger below); `scripts/backend/ladder.ts`
  enforces it the way `scripts/go/ladder.ts` does.
- Backend ideas that do not depend on Python (HTTP, REST, layering, auth, caching, p99, deploy) are kept and
  re-taught in Go, not dropped. Python-only content is dropped (Pydantic, SQLAlchemy, `asyncio`, `uvicorn --workers`,
  Swagger UI).
- Every post shows runnable Go code. Code in a post is byte-identical to a committed file under `demo-go/`; every
  terminal block is a real capture.
- Quiz per post: 25 questions, 5 sets, all `track: interview` (the `'interview'` quiz domain the Go series uses).
  Situation questions never reuse the post's own example.

## Non-goals

- Teaching Go itself (series Go does that) or `net/http`/`context`/`slog`/`database/sql` basics. Backend posts
  link to the Go post that owns them and use the idea at service level.
- Gin as an API tour. Gin enters only where it implements the post's idea. Gin is a teaching vehicle: every post says
  which part is Gin and which part is plain `net/http`, so the knowledge survives a framework change.
- Comparing with other languages or frameworks (standing rule). The one exception Khang accepted: none. A short
  "how gin does it" note is not needed because Gin is the framework.
- DDIA theory (isolation levels, replication, distributed failure): state the split in the intro, link, never
  re-teach. Same rule and same four touch points as the Python series (validation / data / caching / performance).
- Changing shared MDX components, the quiz engine, or the series page layout.

## Anti-goals (a failure even if it builds)

- A post that reads as a list of questions with a sentence glued on top.
- A section that uses a term the ladder places in a later post.
- Code that was never run, or terminal output that was not captured.
- Python leftovers in text, figures, quiz or covers.
- EN and VI halves in a different order or telling different stories.

## The ladder

Reading order differs from the Python series in two places: testing moves from 9 to 5 (needs the seams post 4
creates, and posts 6–12 then test their own code), and post 7 (concurrency in a service) replaces the Python async
post.

| # | Slug | Root idea | Climbs to |
|---|---|---|---|
| 1 | `backend-http-request-lifecycle` | A request is bytes on a TCP connection; the server turns them into a call to your function | DNS, TCP/TLS, HTTP message, `http.Server` → `http.Handler`, Gin `Engine` is a Handler, route tree, middleware chain, `gin.Context` |
| 2 | `backend-rest-api-design` | An endpoint is a noun plus a verb | resources, verbs, status codes, pagination, idempotency, versioning, route groups |
| 3 | `backend-validation-schemas` | Everything from outside is untrusted | binding JSON/query/path, `validator` tags, one error shape (problem details), 400 vs 422 |
| 4 | `backend-layered-architecture` | A handler should only translate HTTP | handler → service → repository, interfaces at the seam, constructor injection, where each rule lives |
| 5 | `backend-testing-strategy` | A seam is a place you can swap a real thing for a fake | `httptest` + Gin, fakes vs mocks, table tests of handlers, test pyramid, contract tests |
| 6 | `backend-database-access-layer` | Data outlives requests | pool, transaction per request, repository with `pgx`, migrations, N+1, integration test with a real database, GORM in one section (jobs ask for it) |
| 7 | `backend-concurrency-in-a-service` | Every request already runs in its own goroutine | request context and cancellation, timeouts on every call out, background work, worker, backpressure, graceful shutdown of in-flight work |
| 8 | `backend-auth-oauth2-jwt` | Authentication says who, authorization says what | sessions vs tokens, password hashing, JWT, OAuth2 flows, Gin auth middleware, roles/scopes, object-level checks |
| 9 | `backend-caching-queues` | The fastest query is the one you do not make | cache-aside, TTL, invalidation, stampede, Redis, queue + worker, at-least-once, retry, idempotent consumer |
| 10 | `backend-observability` | You debug a system by its evidence | structured logs, request ID, metrics (Prometheus), traces (OpenTelemetry), health endpoints |
| 11 | `backend-performance-p99` | Averages hide the slow 1% | percentiles, load test, `pprof` on a live service, pool/timeout tuning, N+1 and cache fixes measured |
| 12 | `backend-production-deploy` | A service is a process someone else will restart | 12-factor config, Docker multi-stage build, health/readiness, graceful shutdown, K8s manifests, zero-downtime rollout |

**Slugs (amended 2026-12-14):** the Python posts are live under `backend-<topic>`, so the new posts cannot reuse those
slugs while both exist. New slugs are `backend-go-<topic>` (for example `backend-go-http-request-lifecycle`; post 7 is
`backend-go-concurrency-in-a-service`). The slug column above shows the old Python slug for orientation. At cutover each
old `backend-<topic>` URL redirects to its `backend-go-<topic>` successor, so inbound links survive.

**Levels (Khang, 2026-12-14):** keep all 12 posts. The series page marks 1–8 "needed for junior" and 9–12 "for
mid-level". Acts: foundations 1–3 / building 4–7 / operating 8–12 (act names and blurbs are the builder's call).

### Concept ledger (term → owning post)

Terms owned by an earlier **Go** series post are free to use here. Terms below are owned by the backend post named;
an earlier backend post may not use them beyond one plain clause (same rule as the Go ladder spec).

| Owner | Terms |
|---|---|
| 1 | route tree, `gin.Context`, `gin.Engine`, middleware chain, `c.Next`, `c.Abort` |
| 2 | idempotency, pagination (offset/cursor), status code families, API versioning, route group |
| 3 | binding, `ShouldBind*`, `validator`, problem details |
| 4 | repository, service layer, dependency injection, seam |
| 5 | fake, mock, test pyramid, contract test, `httptest.NewRecorder` |
| 6 | connection pool, transaction per request, migration, N+1, `pgx`, GORM |
| 7 | request cancellation, backpressure, background job, graceful shutdown (in-flight work) |
| 8 | JWT, OAuth2, bcrypt/argon2, scope, BOLA |
| 9 | cache-aside, stampede, Redis, queue, at-least-once, idempotent consumer |
| 10 | request ID, metrics, trace, span, Prometheus, OpenTelemetry |
| 11 | p99, percentile, load test, flame graph of a service |
| 12 | 12-factor, multi-stage build, readiness probe, rolling update |

The builder completes the ledger from the actual drafts before writing and keeps it in the plan.

## Quiz and interview focus (Khang, 2026-12-15)

This is a backend series, not a Go-syntax series. Quiz questions and `InterviewQ` prompts test **core backend knowledge**: what a
status code means, why a layer exists, what a pool exhaustion looks like, what cancellation or a retry does, how to read a
failing trace of behaviour. A question about Go or Gin API trivia (a method name, a struct-tag spelling, a flag, which function
returns what) is rewritten into the backend decision behind it, or dropped. Code may appear in a stem or option, but the
choice the reader makes must be a backend concept (cause, trade-off, failure mode, design decision), answerable by someone who
reads Go lightly. Go syntax is the Go series' job.

## Choices that are mine (Khang to correct)

- **Gin** latest stable version at write time, pinned in `demo-go/go.mod`; the version is stated in the post only
  where it matters. **PostgreSQL** with `pgx`/`pgxpool` and plain SQL as the main path; GORM gets one section in post 6
  because job posts ask for it. **Redis** via `go-redis`. Queue = Redis list + a worker written by hand (shows
  at-least-once); `asynq` named once. **Logging** `log/slog`. **Metrics** Prometheus client; **tracing** OpenTelemetry.
  **Tests** stdlib + `httptest`; `testify` mentioned once, not required.
- **One running demo service** in `demo-go/` (Go module): grows layer by layer across the posts, like the Python
  `demo/`. Each post adds files (additive), so parallel branches merge.
- **Docker and Postgres/Redis** for captures come from `docker compose` in `demo-go/`; nothing is installed
  globally. If Docker is not available when a post is written, the writer stops and reports instead of faking output.
- **Covers** are real captures of the Go stack (curl trace, `go test` output, `pprof` UI, Prometheus page, `kubectl`
  output), same convention as before. Hue/title parts per the series-covers v2 format.
- **Interview framing**: sections end with an English interview line. Post 12 has no separate mock-interview post;
  each post's `Asked in interviews` carries the interview load (the Go series has a mock-interview post 13; the
  backend series does not add one now, a possible later addition).
- **Length (Khang, 2026-12-14: short, tight, easy to memorise; 2026-12-15: "a little shorter" again, so the range is now 2,400–3,000):** prose per post 2,400–3,000 words EN + VI together
  (about 1,200–1,500 per language, code excluded), checked with the existing `scripts/go/prose-words.ts --min 2400
  --max 3000` (no copy). 6–8 numbered sections. Short on purpose: one idea per section, one interview line each.
  Depth that the Python post had and a junior interview does not ask for is cut, not carried over.
- **Figures** about 1 per 200–250 words of prose (code and terminal do not count), on-page SVG with site tokens,
  `BeG<NN><Name>.astro` naming (new prefix so the Python `BeP*` figures can be deleted cleanly), icons only via
  `DiagramIcon`. Light and dark both correct.

## Approaches

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | Edit the 12 live posts in place | URLs stay, but live posts are half Python half Go during the work | Rejected |
| **B** | **New series `backend-go` in parallel; cutover at the end (series.ts, redirects, delete Python posts, demo/, quiz, `BeP*`)** | Two series coexist in the repo for a while; no live post ever links to a draft | **Recommended** |
| C | Keep the Python series, add Go series beside it | No loss, but Khang said he does not want Python anymore | Rejected |
| D | One small project grown across 12 posts | Strong thread; the demo service already gives this additively | Folded into B (`demo-go/`) |

Framework alternatives for teaching: **Gin (picked by Khang)**, chi (thinner, stdlib-pure, but not what job posts
ask for), stdlib only (purest, but no framework knowledge for interviews).

## Order of work

1. Plan file `docs/superpowers/plans/2026-12-14-backend-go-ladder.md` (English, checkbox steps) with the full ledger.
2. Tooling: `demo-go/` skeleton + `docker-compose.yml`, `scripts/backend/ladder.ts` (+ test), `prose-words` reused,
   quiz domain entries for the 12 new slugs (`'interview'`), draft `series.ts` entry (not wired live).
3. **Pilot post 1** on its own branch from an integration branch `feat/backend-go`. Khang reviews voice on the local
   dev server. After approval the shape is frozen.
4. Posts 2–12 in waves of 3–4: one owning Sonnet writer + one Sonnet reviewer per post, each in its own worktree,
   merged `--no-ff` into the integration branch in slug order. Reviewer checks: ladder, nothing lost from the old
   Python post (backend ideas, real cases, measured numbers are carried over where they are language-independent),
   EN/VI parity, code byte-identity, quiz on target (`npm run check:quiz-mix <slug>`, `quiz-overlap`).
5. Final whole-branch review (Opus, one pass) for cross-post issues.
6. Cutover in the same PR as the last wave: `series.ts` switches to the Go series, redirects for old slugs,
   delete Python posts, `demo/`, `BeP*` figures, old quiz folders, Python entries in `domains.ts`; update
   `CHANGELOG.md`, `AGENTS.md` (series line), work-log. One PR to `main`, merged only by Khang's word.
7. Gate every step: `npm run build`, `node --test`, SVG overflow scan, 360px and dark mode spot check.

## Risks

- **Size**: roughly 12 × 3,000 words EN+VI plus 300 quiz questions plus ~60 figures. Delivered in waves of 3 posts (Khang, 2026-12-14); pilot post 1 first.
  Mitigation: pilot first, waves, scripts do the mechanical checks.
- **Old-content loss**: the Python posts hold real cases and measurements. Reviewer diffs each new post against its
  Python predecessor's headings, cases and numbers.
- **Environment**: captures need Go, Docker, Postgres, Redis locally. Checked in the plan's first task.
- **Stacked-merge conflicts** on `domains.ts` and `series.ts`: all such edits happen once, in step 2 and step 6.

## Left to the builder

- Exact section order inside each post (must follow the ladder from the root idea in the table).
- Link-sentence and interview-line wording, act names, per-part `topic`/`hook`, series tagline and pitch.
- Which real incident each post uses, as long as it is sourced.

## Quiz shape: 10 must-know + 15 applied (Khang, 2026-12-15, same as the `net-*` series)

- Sets 01–02 (10 questions) are **direct "Must-know" sets**: core backend concepts every candidate must know cold. No scenario, no system-map figure; `context.text` is one short line ("Direct interview questions covering ..."), titles start with "Must-know: ..." / "Bắt buộc nắm: ...". Keep each question's matrix slot (level/kind). Reference: `git show origin/main:src/data/quiz/net-dns/set-01.json`.
- Sets 03–05 (15 questions) stay **applied scenario sets**, each opening with its system-map figure, situations outside the post and the series.
- Language-agnostic backend focus in all 25 (see the section above): concepts, not Go/Gin syntax.
- Figures `BeGQ<NN>Set1/Set2` are dropped (nothing uses them); keep Set3–Set5.
