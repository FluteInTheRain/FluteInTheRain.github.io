# Backend with Go and Gin: wave 2 (posts 5–7) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Write posts 5, 6 and 7 (`backend-go-testing-strategy`, `backend-go-database-access-layer`,
`backend-go-concurrency-in-a-service`) in the frozen shape, each with demo code, figures, cover and quiz.

**Spec:** `docs/superpowers/specs/2026-12-14-backend-go-ladder-design.md`.
**Process and shape:** identical to `docs/superpowers/plans/2026-12-14-backend-go-wave1.md` (read it first: Frozen shape, Task 1–3 steps,
Task 4 fact review, Task 5 integrate). Only the differences are listed here.
**Integration branch:** `feat/backend-go-wave2`, cut from `main` after the wave 1 PR is merged. Writer branches `feat/backend-go-p05..p07`,
worktrees created next to the repo's other worktrees (`git worktree add .claude/worktrees/backend-go-pNN …` run from the repo root, not
from inside another worktree).

## Lessons from waves 0–1 (apply from the first brief)

- **Khang, 2026-12-15: no reviewer agents.** Skip Task 4 (fact review) from now on; Khang reviews himself. The lead runs the mechanical checks and tells Khang what nobody has checked.
- **Khang, 2026-12-15:** posts a little shorter (prose 2,400–3,000 words EN+VI, `--max 3000`) and quiz/`InterviewQ` on core backend knowledge, not Go syntax or Gin API trivia (see the spec section "Quiz and interview focus").
- Description ≤ 180 characters (schema). Prose ceiling 3,500 words is tight: aim for 3,000–3,300 so fixes do not force cuts.
- Quiz settings must not repeat across posts. Settings already used: concert tickets, weather stations, library, parcel tracker,
  payments webhook (1); bike-share, recipe site, vet clinic, thermostat, food delivery (2); climbing gym, plant nursery, ferry kiosk,
  marathon, tool rental (3); bakery pre-order, hotel housekeeping, parking permits, coffee-shop loyalty, podcast hosting (4).
  Give each writer a disjoint list of 5 new settings in the brief.
- Every claim about a third-party behaviour (RFC, vendor docs, Gin, `pgx`) is verified by running it or by opening the cited page; never
  from memory. Reviewers re-check.
- Each writer's brief states a demo port of its own (4325 for post 5, 4326 reserved, 4327 post 6, 4328 post 7; wave 1 used 4324/4343/4326).
- Agents cannot read PNG files here (a hook blocks it): figure fit is measured with `getBBox` through Chrome; Khang looks at the figures.
- Quiz rule `node --test` enforces: the correct option is at most 10 characters longer than the others, answer positions are spread.
  Write options with that in mind instead of padding afterwards.

## Per-post briefs

| Post | Slug | Root idea | Must cover | Notes |
|---|---|---|---|---|
| 5 | `backend-go-testing-strategy` | A seam is a place you can swap a real thing for a fake | `httptest` + Gin (`httptest.NewRecorder`), fakes vs mocks, table tests of handlers, test pyramid, contract tests | Uses post 4's seams (`CaseRepository`, `caseService`); tests live in `demo-go/p05_testing/*_test.go`, captures are real `go test -v` output; no database yet |
| 6 | `backend-go-database-access-layer` | Data outlives requests | connection pool, transaction per request, repository with `pgx`, migrations, N+1, integration test with a real database, GORM in one section | Needs Postgres via `docker compose` in `demo-go/`; if Docker is unavailable the writer stops and reports, never fakes output |
| 7 | `backend-go-concurrency-in-a-service` | Every request already runs in its own goroutine | request context and cancellation, timeouts on every call out, background work and a worker, backpressure, graceful shutdown of in-flight work | Go-series terms (goroutine, `context`, mutex, worker pool, `errgroup`) are free; link to the Go posts, do not re-teach |

Ledger: post N may use terms owned by posts ≤ N freely, and one plain clause of a later post's term. Terms in `scripts/backend/ladder.ts`.

## Tasks

Same as wave 1: Task 1–3 (one owning Sonnet agent per post: demo, text, figures + cover, quiz, gate), Task 4 (one Sonnet fact reviewer per
post, read-only, findings go back to the owning agent for one fix pass), Task 5 (merge `--no-ff` in slug order, resolve `domains.ts` and
`demo-go/README.md` by keeping both sides, `npm run build`, `node --test`, ladder/codecheck/prose-words/quiz-mix/quiz-overlap per post, push,
start the dev server from the integration worktree and send Khang the links). Do not open the PR or start wave 3 until Khang approves.

## Review Focus

- Post 5 teaches fake/mock/test pyramid/contract test: posts 1–4 must use them at most once per half (the ladder checker covers it).
- Post 6 captures need a real database: check the `pgx` and Postgres versions printed in the captures match `demo-go/go.mod` and the compose file.
- Post 7: every claim about cancellation and shutdown is shown by a run (a handler that notices `ctx.Done()`, a shutdown that drains), not asserted.
- `go.mod` is edited by more than one writer (new dependencies): expect a conflict and run `go mod tidy` after the merge.
