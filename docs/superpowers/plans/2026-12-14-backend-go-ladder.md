# Backend with Go and Gin: tooling + pilot post 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the checker tooling and the demo module for the new series `backend-go`, then write and verify pilot
post 1 so Khang can approve the voice and the frozen chapter shape before waves of 3 posts (2–4, 5–7, 8–10, 11–12).

**Architecture:** A Go module `demo-go/` holds the running demo service (additive files per post). A checker
`scripts/backend/ladder.ts` (same design as `scripts/go/ladder.ts`) holds the term → owning-post ledger. Posts are
Astro MDX with `<En>`/`<Vi>` halves. Nothing goes live: posts stay `draft: true` and `series.ts` is not touched until
cutover (a later plan).

**Tech Stack:** Go 1.27.1, Gin (latest stable, pinned in `demo-go/go.mod`), Docker (later posts), Astro 7 MDX,
`node:test`, quiz JSON in `src/data/quiz/<slug>/set-0N.json`.

**Spec:** `docs/superpowers/specs/2026-12-14-backend-go-ladder-design.md` (read it first; it holds the ladder, ledger,
section shape and choices). Section shape, end block and quiz rules are the Go series' (see
`docs/superpowers/specs/2026-12-14-go-series-ladder-rewrite-design.md`, sections "Section shape" and "End of post").

## Global Constraints

- Branch `feat/backend-go` cut from `main` (the spec commit `af35c0a` on `feat/backend-go-spec` is merged into it).
  Never commit to `main`.
- New slugs are `backend-go-<topic>`; post 1 is `backend-go-http-request-lifecycle`. Posts stay `draft: true`.
- Prose per post 2,500–3,500 words EN + VI together: `node scripts/go/prose-words.ts <post.mdx> --min 2500 --max 3500`.
  6–8 numbered sections, one idea each, each ends `> **Say it in an interview:** <English sentence>` (VI half label
  `Điểm cần nhớ khi phỏng vấn`, sentence stays English).
- End block: `## Remember this` / `## Cần nhớ` = numbered list of 5–8 one-line points; then `## Asked in interviews` /
  `## Câu hỏi phỏng vấn` with 5 `<InterviewQ>`.
- Colours from CSS tokens, no hex; light and dark both correct. Figures are on-page SVG Astro components named
  `BeG<NN><Name>.astro`, icons only via `DiagramIcon`, about 1 figure per 200–250 prose words (code and terminal do
  not count). No shared MDX component is edited.
- Every code block in a post is byte-identical to a committed file in `demo-go/`; every terminal block is a real
  capture run today on Go 1.27.1 and the pinned Gin version.
- No comparison with other languages or frameworks; no "illustrative" labels; no "Short answer" label; no
  prerequisites box or "next post" line. Go-series basics (`net/http`, `context`, `slog`, `database/sql`, `httptest`)
  are used freely and linked, never re-taught.
- Quiz: 25 questions, 5 sets, all `track: interview`; `src/data/quiz/domains.ts` gets the slug as `'interview'`,
  `QUIZ_MATRIX` `'v2'`, `QUIZ_APPLIED` entry. Situation questions never reuse the post's own example.
- Subagents (if used) run on Sonnet. Do not stage unrelated files.

## Review Focus

- A section uses a term owned by a later post (the ledger checker must catch it; test with a fixture).
- EN and VI halves have different section numbers or order (checker must fail).
- Demo code in the post differs from the committed file by one byte (byte-identity check).
- Gin version drift: a capture shows behaviour of a different Gin version than `go.mod` pins.
- A figure label overflows its box in VI (longer text) or is unreadable in dark mode.

## File Structure

- `demo-go/go.mod`, `demo-go/go.sum`, `demo-go/README.md` — module `example.com/backend-demo`, pinned Gin.
- `demo-go/p01_lifecycle/main.go` — post 1's service (one file per post: `pNN_<topic>/main.go`).
- `scripts/backend/ladder.ts`, `scripts/backend/ladder.test.ts` — ledger and checks.
- `scripts/backend/codecheck.ts`, `scripts/backend/codecheck.test.ts` — byte-identity of post code vs demo files.
- `src/content/blog/backend-go-http-request-lifecycle.mdx` — pilot post.
- `src/components/mdx/BeG01*.astro` — figures. `src/assets/blog/backend-go-http-request-lifecycle/` — cover + hero.
- `src/data/quiz/backend-go-http-request-lifecycle/set-01..05.json` — quiz.
- `src/data/quiz/domains.ts` — three registry entries.

## Reference: the 12-post ledger (term → owner), used by Task 2

Owner post number (slug `backend-go-<topic>` in spec order). Terms are matched whole-word, case-insensitive, in prose
only (fenced code and `<TerminalOutput>` stripped, inline code kept), per half; the CLI fails when a later post's term
appears more than once in a half.

1 route tree, `gin.Context`, `gin.Engine`, middleware chain, `c.Next`, `c.Abort` · 2 idempotency, pagination, API
versioning, route group · 3 binding, `ShouldBind*`, validator, problem details · 4 repository, service layer,
dependency injection, seam · 5 fake, mock, test pyramid, contract test · 6 connection pool, transaction per request,
migration, N+1, `pgx`, GORM · 7 request cancellation, backpressure, background job · 8 JWT, OAuth2, bcrypt, argon2,
scope, BOLA · 9 cache-aside, stampede, Redis, queue, at-least-once · 10 request ID, metrics, trace, span, Prometheus,
OpenTelemetry · 11 p99, percentile, load test, flame graph · 12 12-factor, multi-stage build, readiness probe,
rolling update.

---

### Task 1: Branch and demo module

**Files:**
- Create: `demo-go/go.mod`, `demo-go/README.md`, `demo-go/p01_lifecycle/main.go`

**Interfaces:**
- Produces: `demo-go/p01_lifecycle/main.go` serving `GET /cases/:id` on `:4324` with a timing middleware named
  `timing()` and a handler `getCase(c *gin.Context)`. Later tasks quote this file in post 1.

- [ ] **Step 1:** `git checkout main && git checkout -b feat/backend-go && git merge --no-ff feat/backend-go-spec`.
- [ ] **Step 2:** `cd demo-go && go mod init example.com/backend-demo && go get github.com/gin-gonic/gin@latest`;
  record the resolved version in `demo-go/README.md` ("Gin vX.Y.Z, Go 1.27.1, captured 2026-12-14").
- [ ] **Step 3: Implement `main()` in `p01_lifecycle/main.go`:** `gin.New()` with `gin.Recovery()` and `timing()`, route
  `GET /cases/:id` returning JSON `{"id": <id>, "status": "open"}`; `timing()` prints method, path and elapsed to
  stdout after `c.Next()`; `ListenAndServe` through an explicit `http.Server{Addr: ":4324", Handler: r}` so the post
  can show that the Engine is a plain `http.Handler`.
- [ ] **Step 4:** `cd demo-go && go vet ./... && go run ./p01_lifecycle &` then
  `curl -si localhost:4324/cases/7` → expected `HTTP/1.1 200 OK` and the JSON body; stop the server by its PID.
- [ ] **Step 5: Commit** `feat(demo-go): module and post 1 service`.

### Task 2: Ladder checker

**Files:**
- Create: `scripts/backend/ladder.ts`, `scripts/backend/ladder.test.ts`

**Interfaces:**
- Produces: `export const LADDER: LadderPost[]` (12 entries in spec order, slugs `backend-go-*`),
  `export function ladderHits(slug: string, mdx: string): LadderHit[]`, `export function sectionsMatch(mdx: string): boolean`;
  CLI `node scripts/backend/ladder.ts <slug>...` exits 1 on a later term used twice in a half or on section mismatch.
  Same types as `scripts/go/ladder.ts` (`LadderPost`, `LadderHit`); reuse its helper shapes, do not import it.

- [ ] **Step 1: Write failing tests** in `ladder.test.ts`: (a) a post-1 fixture mdx whose `<En>` uses "`pgx`" twice →
  `ladderHits('backend-go-http-request-lifecycle', mdx)` returns a hit with `owner` `backend-go-database-access-layer`
  and `count` 2; (b) one use inside a fenced code block → no hit; (c) EN has `## 1.`/`## 2.`, VI has `## 1.` only →
  `sectionsMatch` false; (d) same numbers → true.
- [ ] **Step 2:** `node --test scripts/backend/ladder.test.ts` → FAIL (module missing).
- [ ] **Step 3: Implement** the three exports from the ledger table above, copying the strip/half/numbers logic design
  from `scripts/go/ladder.ts` (same `END_HEADINGS`).
- [ ] **Step 4:** `node --test scripts/backend/ladder.test.ts` → PASS.
- [ ] **Step 5: Commit** `feat(scripts): backend ladder checker`.

### Task 3: Code byte-identity checker

**Files:**
- Create: `scripts/backend/codecheck.ts`, `scripts/backend/codecheck.test.ts`

**Interfaces:**
- Produces: `export function missingCode(mdx: string, demoDir: string): string[]` returning the fenced ```go blocks of
  the post (outside `<TerminalOutput>`) that are not a byte-for-byte substring of any `*.go` file under `demoDir`
  (a block may be a contiguous excerpt of a file); CLI `node scripts/backend/codecheck.ts <post.mdx>` exits 1 with the
  first line of each missing block.

- [ ] **Step 1: Write failing tests:** a temp dir with `a.go` containing three lines; an mdx with a block equal to
  lines 1–2 → `[]`; an mdx with a block that differs by one character → one entry.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement. **Step 4:** run → PASS.
- [ ] **Step 5: Commit** `feat(scripts): backend code byte-identity check`.

### Task 4: Pilot post 1 text (EN + VI)

**Files:**
- Create: `src/content/blog/backend-go-http-request-lifecycle.mdx`, `src/assets/blog/backend-go-http-request-lifecycle/`

**Interfaces:**
- Consumes: Task 1's `demo-go/p01_lifecycle/main.go`.
- Produces: the frozen chapter shape later posts copy (frontmatter keys as in `go-errors-defer-panic.mdx`:
  `title`, `title_vi`, `description`, `description_vi`, `date: 2026-12-14`, `category: "backend"`,
  `tags: ["golang","gin","http", ...]`, `cover`, `cover_alt`, `draft: true`, `sources`).

Section plan (root idea: a request is bytes on a connection; the server turns them into a call to your function). Each
section opens with a sentence tying it to the previous one:
1. From URL to connection (DNS, TCP, TLS, in plain words; one figure `BeG01Journey`).
2. The HTTP message (start line, headers, body; status codes; reuse the real `curl -v` capture).
3. The server's job: bytes → `http.Request` → `http.Handler` (link to Go series post 9; no re-teaching).
4. Gin's `Engine` is a `http.Handler` (run `p01_lifecycle`, show `http.Server{Handler: r}`).
5. The route tree: method + path → handler, path params (`/cases/:id`).
6. `gin.Context`: read the request, write the response, one object per request.
7. Middleware: a chain around the handler, `c.Next()`, `c.Abort()`, order matters (`timing()` prints after the handler).
8. Remember this (5–8 numbered points) and 5 `InterviewQ`.
Carry over from the Python post `backend-http-request-lifecycle` only what is language-independent: its real
`curl -v` trace idea and its "where your code runs" case; read it for headings and cases, do not copy Python.

- [ ] **Step 1:** Read the Python post and `go-errors-defer-panic.mdx` (shape, tone, `<InterviewQ>` usage, `<TerminalOutput>`).
- [ ] **Step 2:** Capture real outputs: `curl -v https://example.com` excerpt for sections 1–2 and the demo's
  `curl -si localhost:4324/cases/7` plus the `timing()` stdout line; save the exact text for the post.
- [ ] **Step 3:** Write the EN half, then the VI half with the same section numbers (VI tone: simple, human, no
  Cyrillic or stray non-Vietnamese letters).
- [ ] **Step 4:** `node scripts/go/prose-words.ts src/content/blog/backend-go-http-request-lifecycle.mdx --min 2500 --max 3500` → exit 0.
- [ ] **Step 5:** `node scripts/backend/ladder.ts backend-go-http-request-lifecycle` and
  `node scripts/backend/codecheck.ts src/content/blog/backend-go-http-request-lifecycle.mdx` → both exit 0.
- [ ] **Step 6: Commit** `content: backend-go post 1 text`.

### Task 5: Figures and cover

**Files:**
- Create: `src/components/mdx/BeG01Journey.astro` and one figure per further 200–250 prose words (expected 4–5 in
  total: journey, HTTP message anatomy, Engine-is-a-Handler, route tree, middleware onion);
  `src/assets/blog/backend-go-http-request-lifecycle/` cover and hero.

- [ ] **Step 1:** Draw each figure as inline SVG with site tokens and bilingual `tspan`s, following the rules in
  `scripts/figures/README.md` and an existing `GoP01*.astro` as the pattern; insert into the post.
- [ ] **Step 2:** Run `scripts/figures/figshot.sh` per its README; read the screenshots (light EN, light VI, dark VI)
  and fix any clipped or overlapping label. Repeat until clean.
- [ ] **Step 3:** Cover = real terminal capture of the demo `curl -v` trace, made the way
  `src/assets/blog/backend-http-request-lifecycle/curl-lifecycle-cover.png` was made.
- [ ] **Step 4: Commit** `content: backend-go post 1 figures and cover`.

### Task 6: Quiz (25 questions, 5 sets)

**Files:**
- Create: `src/data/quiz/backend-go-http-request-lifecycle/set-01.json` … `set-05.json`
- Modify: `src/data/quiz/domains.ts` (the three registries: domain `'interview'`, `QUIZ_MATRIX` `'v2'`, `QUIZ_APPLIED`
  version `2`)

- [ ] **Step 1:** Copy the JSON shape from `src/data/quiz/go-errors-defer-panic/set-01.json`. Each set opens with a
  system map of a situation outside this post's example and outside the series (4 different settings across the five
  sets); `level`/`kind` slots per `src/data/quiz/matrix.ts`; every `explanation.reread.anchor` points to a real section.
- [ ] **Step 2:** `npm run check:quiz-mix backend-go-http-request-lifecycle` → "on target";
  `node scripts/go/quiz-overlap.ts backend-go-http-request-lifecycle` → exit 0.
- [ ] **Step 3:** Read every option text and confirm each `answer` matches its `whyRight`/`whyWrong`.
- [ ] **Step 4:** `node --test` → clean. **Step 5: Commit** `content: backend-go post 1 quiz`.

### Task 7: Gate and hand-off

- [ ] **Step 1:** `npm run build` and `node --test` clean. `git status` shows only files from this plan.
- [ ] **Step 2:** Start the dev server; open the post (draft posts show in dev) in light, dark and 360px; no console
  errors; EN/VI toggle works.
- [ ] **Step 3:** Push `feat/backend-go`, send Khang the local URL for the voice check. Do not open a PR yet and do
  not write wave plans until he approves the pilot.
- [ ] **Step 4:** After approval: write the wave-1 plan (posts 2–4) from this pilot's frozen shape.
