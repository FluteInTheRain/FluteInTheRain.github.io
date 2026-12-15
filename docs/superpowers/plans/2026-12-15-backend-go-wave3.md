# Backend with Go and Gin: wave 3 (posts 8–10) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Write posts 8, 9 and 10 (`backend-go-auth-oauth2-jwt`, `backend-go-caching-queues`, `backend-go-observability`) in the frozen
shape, each with demo code, figures, cover and quiz.

**Spec:** `docs/superpowers/specs/2026-12-14-backend-go-ladder-design.md` (ladder, ledger, "Quiz and interview focus", "Quiz shape: 10 must-know + 15 applied").
**Process and shape:** `docs/superpowers/plans/2026-12-14-backend-go-wave1.md` (Frozen shape, Steps 1–6) and `docs/superpowers/plans/2026-12-15-backend-go-wave2.md`
(lessons). Only the differences are listed here.
**Integration branch:** `feat/backend-go-wave3`, cut from `main` after PR #154 (wave 2). Writer branches `feat/backend-go-p08..p10`, worktrees
`.claude/worktrees/backend-go-p08..p10`, created by the lead.

## Rules that changed since wave 1 (Khang)

- **No reviewer agents** (2026-12-15). The writer runs the mechanical checks; the lead re-runs them after merging; Khang reviews himself.
- **Length:** prose 2,400–3,000 words EN+VI (`node scripts/go/prose-words.ts <post> --min 2400 --max 3000`); aim for 2,700–2,950, 6–7 numbered sections.
- **Quiz = 10 must-know + 15 applied:** sets 01–02 are direct "Must-know" sets (title `Must-know: …` / `Bắt buộc nắm: …`, one short generic
  `context.text`, no scenario, no `media`, no figure); sets 03–05 are applied scenario sets, each with its system-map figure
  `BeGQ<NN>Set3..5.astro`. Do not create `BeGQ<NN>Set1/Set2`. Reference shape: `src/data/quiz/backend-go-concurrency-in-a-service/set-01.json`.
- **Core backend knowledge, not Go/Gin trivia**, in quiz and `InterviewQ`; the `Say it in an interview` lines state the idea, not an API name.
- Quiz settings for sets 03–05 must not repeat across the series. Before writing, list the titles of every
  `src/data/quiz/backend-go-*/set-0[345].json` and `src/data/quiz/net-*/set-0[345].json`; each writer's brief gives three suggested settings.
- Description ≤ 180 characters (schema); `description_vi` ≤ 220.
- Every claim about a third-party behaviour (RFC, vendor docs, library) is verified by running it or by opening the cited page, never from memory.
- Agents cannot read PNG files (a hook blocks it): figure fit is measured with `getBBox` through Chrome; Khang looks at the figures.
- Quiz rules enforced by `node --test`: correct option at most 10 characters longer than the others; answer positions spread.
- If the sandbox blocks a loopback connection (Docker Postgres/Redis), the writer stops and reports it; it does not disable the sandbox on its own.
- Demo ports (real captures): post 8 `:4329`, post 9 `:4330`, post 10 `:4332`. Dev-server ports: 4371, 4372, 4373.

## Per-post briefs

| Post | Slug | Root idea | Must cover | Notes |
|---|---|---|---|---|
| 8 | `backend-go-auth-oauth2-jwt` | Authentication says who, authorization says what | sessions vs tokens, password hashing (bcrypt/argon2, measured cost), JWT (what is signed, what is not secret, expiry), OAuth2 flows (authorization-code at a level a junior is asked), auth middleware, roles/scopes, object-level checks (BOLA) | `demo-go/p08_auth`; new deps `golang-jwt/jwt/v5`, `golang.org/x/crypto`; Python predecessor `backend-auth-oauth2-jwt.mdx` (language-independent cases only); no database: users in memory |
| 9 | `backend-go-caching-queues` | The fastest query is the one you do not make | cache-aside, TTL, invalidation, stampede, Redis, queue + worker, at-least-once, retry, idempotent consumer | `demo-go/p09_cache`; Redis via a new service in `demo-go/docker-compose.yml` (pinned tag, `127.0.0.1` port 6390, healthcheck); `go-redis`; queue = Redis list + a hand-written worker; Python predecessor `backend-caching-queues.mdx`; post 7's worker/backpressure/shutdown are free to use |
| 10 | `backend-go-observability` | You debug a system by its evidence | structured logs (`log/slog`), request ID, metrics (Prometheus client), traces and spans (OpenTelemetry, stdout or in-process exporter), health endpoints, what to alert on | `demo-go/p10_observability`; new deps `prometheus/client_golang`, OpenTelemetry Go; no external collector: captures come from the service's own `/metrics`, log lines and exported spans; Python predecessor `backend-observability.mdx` |

Ledger: post N may use terms owned by posts ≤ N freely, and one plain clause of a later post's term (terms in `scripts/backend/ladder.ts`).
Post 8 must not use cache/queue/Redis/metrics/trace words beyond one clause; post 9 must not use request ID/metrics/trace/span; post 10 may not use
p99/percentile/load test/flame graph/12-factor/readiness probe beyond one clause (health endpoint is post 10's own; "readiness probe" is post 12's).

## Tasks (one owning Sonnet agent per post, own worktree, branch `feat/backend-go-pNN`)

Same as wave 1 Steps 2–6 (demo + captures, text EN then VI, figures + cover, quiz, gate), minus Task 4 (no fact-review agents).
Each agent commits `content: backend-go post N text`, `… figures and cover`, `… quiz`, does not push or merge, and reports a table
quiz question id → concept tested plus the check outputs.

### Task 5: Integrate and hand off (lead)

- [ ] Merge `feat/backend-go-p08`, `-p09`, `-p10` into `feat/backend-go-wave3` with `--no-ff`, in slug order; expected conflicts: `domains.ts`,
  `demo-go/README.md`, `demo-go/go.mod`/`go.sum` (keep both sides, then `go mod tidy`), `docker-compose.yml` (only post 9 edits it).
- [ ] `npm run build`, `node --test`, `go vet ./...` in `demo-go/`; per post: ladder, codecheck, prose-words, `check:quiz-mix`, `quiz-overlap`.
- [ ] CHANGELOG entry (Vietnamese, newest on top). Push; start the dev server; send Khang the links. PR only after he approves; merge only on his word.
- [ ] Delete `dist/` of the worktrees after each build (disk is tight), remove worktrees and branches after the merge.

## Review Focus

- Post 8: no secret printed in a capture that looks real; the JWT signing key in the demo is read from an environment variable with a throwaway value; BOLA shown by a run (user A reads user B's case → 404/403), not asserted.
- Post 9: stampede and at-least-once are shown by a run (two concurrent misses, a redelivered message), not asserted; Redis version in captures matches the compose file.
- Post 10: every metric name and span attribute in the post appears in the real `/metrics` or span output of the demo.
- `go.mod` edited by three writers: expect conflicts; `go mod tidy` after the merge.
