# Backend with Go and Gin: wave 1 (posts 2–4) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Write posts 2, 3 and 4 of the series (`backend-go-rest-api-design`, `backend-go-validation-schemas`,
`backend-go-layered-architecture`) in the shape the approved pilot (post 1) froze, each with demo code, figures, cover and quiz.

**Spec:** `docs/superpowers/specs/2026-12-14-backend-go-ladder-design.md` (ladder, ledger, choices).
**Integration branch:** `feat/backend-go-wave1`, cut from `main` after PR #149 (pilot) merged; the old `feat/backend-go` is frozen.
**Parent plan (global constraints still apply, read it first):** `docs/superpowers/plans/2026-12-14-backend-go-ladder.md`.
**Pilot to copy the shape from:** `src/content/blog/backend-go-http-request-lifecycle.mdx`, `demo-go/p01_lifecycle/main.go`,
`src/components/mdx/BeG01*.astro`, `src/data/quiz/backend-go-http-request-lifecycle/`, `src/components/quiz/figures/BeGQ01Set*.astro`.
Pilot approved by Khang on 2026-12-14.

## Frozen shape (from the pilot)

- Frontmatter as post 1: `title`, `title_vi`, `description` **≤ 180 characters** and `description_vi` ≤ 220 (the schema
  rejects longer), `date`, `category: "backend"`, `tags`, `cover` + `cover_alt`, `draft: true`, `sources`.
- `<En>` then `<Vi>`; numbered `## N.` sections (same numbers, same order in both halves), each ends
  `> **Say it in an interview:** <English>` (VI half label `Điểm cần nhớ khi phỏng vấn`); then `## Remember this` / `## Cần nhớ`
  (numbered 5–8) and `## Asked in interviews` / `## Câu hỏi phỏng vấn` with 5 `<InterviewQ>` (VI half `label="Gợi ý trả lời"`).
- 7 sections is the pilot's size; prose 2,500–3,500 words EN + VI (`node scripts/go/prose-words.ts <post> --min 2500 --max 3500`).
- Figures: `src/components/mdx/BeG<NN><Name>.astro`, inline SVG, class prefix per figure (`beg<nn>a`…), tokens only, bilingual
  `tspan`s, `DiagramIcon` only, about 1 figure per 200–250 prose words; imports sorted alphabetically in the mdx.
- Cover: real terminal capture rendered to PNG (`src/assets/blog/<slug>/…-cover.png`, 1600×840), as post 1.
- Quiz: `src/data/quiz/<slug>/set-01..05.json`; system-map figures live in `src/components/quiz/figures/BeGQ<NN>Set<k>.astro`
  (the quiz media loader reads only that folder); `src/data/quiz/domains.ts` gets the slug in three registries
  (`'interview'`, `'v2'`, `2`). Settings of the five sets are outside the post's example and the series.
- Demo code: one folder per post `demo-go/pNN_<topic>/main.go` (additive; post N may import nothing from post N+1);
  every ```go block in the post is a contiguous excerpt of it (`node scripts/backend/codecheck.ts <post>`); every
  terminal block is a capture run on the day (Go 1.27.1, Gin v1.12.0).
- Ladder: `node scripts/backend/ladder.ts <slug>` must exit 0 (a later post's term at most once per half).

## Per-post briefs (root idea → sections climb from it; section order is the writer's call)

| Post | Slug | Root idea | Must cover | Carry over from the Python post (language-independent only) |
|---|---|---|---|---|
| 2 | `backend-go-rest-api-design` | An endpoint is a noun plus a verb | resources, verbs, status code families, route groups (`r.Group`), pagination (offset vs cursor), idempotency (PUT/DELETE vs POST), API versioning | `backend-rest-api-design.mdx`: its real cases and measured numbers, if sourced |
| 3 | `backend-go-validation-schemas` | Everything from outside is untrusted | `ShouldBindJSON`/query/path binding, `validator` tags, one error shape (problem details, RFC 9457), 400 vs 422, never echoing raw input | `backend-validation-schemas.mdx` |
| 4 | `backend-go-layered-architecture` | A handler should only translate HTTP | handler → service → repository, interfaces at the seam, constructor injection, where each rule lives; the in-memory repository stays in code (no database yet) | `backend-layered-architecture.mdx` |

Ledger: post N may use terms owned by posts ≤ N freely and one plain clause of a later post's term (post 4 must not use
`fake`, `mock`, `httptest.NewRecorder`: testing is post 5).

## Tasks (one owning Sonnet agent per post, own worktree cut from `feat/backend-go-wave1`, branch `feat/backend-go-pNN`)

Each agent owns its whole post (text, figures, cover, quiz, registry entries) and fixes what the checks show; do not hand
fixes back. Agents cannot view PNG screenshots in this environment (a hook blocks it): for figures, check overflow by
measuring text with the dev server (`getBBox` through Chrome) or ask the lead; do not estimate from character counts.

### Task 1–3 (identical steps for posts 2, 3, 4)

**Files:** `demo-go/p0N_<topic>/main.go`, `demo-go/README.md` (add a table row), `src/content/blog/<slug>.mdx`,
`src/components/mdx/BeG0N*.astro`, `src/assets/blog/<slug>/`, `src/data/quiz/<slug>/set-01..05.json`,
`src/components/quiz/figures/BeGQ0NSet1..5.astro`, `src/data/quiz/domains.ts` (three entries only).

- [ ] **Step 1:** `git worktree add .claude/worktrees/backend-go-pNN -b feat/backend-go-pNN feat/backend-go-wave1`; copy
  `node_modules` with `cp -cR` (not a symlink); read the spec, the pilot files above and the Python predecessor.
- [ ] **Step 2: Demo service.** Write `demo-go/p0N_<topic>/main.go` growing the pilot's `/cases` service (same `:4324`
  port is fine; one post's service runs at a time). `go vet ./...`, run it, capture every curl the post will show.
- [ ] **Step 3: Text.** EN half, then VI half with identical section numbers. Run
  `node scripts/go/prose-words.ts <post> --min 2500 --max 3500`, `node scripts/backend/ladder.ts <slug>`,
  `node scripts/backend/codecheck.ts <post>`; all exit 0. Commit `content: backend-go post N text`.
- [ ] **Step 4: Figures + cover.** Draw figures, run `scripts/figures/figshot.sh <port> <out> <Comp…>` against a dev server
  started from the post's own worktree (`npx astro dev --port <port> --ignore-lock`), check overflow in EN and VI and
  light and dark, fix. Cover = capture of the demo's terminal output. Commit `content: backend-go post N figures and cover`.
- [ ] **Step 5: Quiz.** 25 questions, 5 sets, per `src/data/quiz/matrix.ts`; `npm run check:quiz-mix <slug>` → on target;
  `node scripts/go/quiz-overlap.ts <slug>` → exit 0; read every option against `whyRight`/`whyWrong`. Commit `content: backend-go post N quiz`.
- [ ] **Step 6: Gate.** `npm run build` and `node --test` clean in the worktree; `git status` shows only this post's files.

### Task 4: Fact review (one Sonnet reviewer per post, after Step 6)

- [ ] Reviewer checks facts only, not pixels: sources open and say what the post claims; status codes, RFC numbers,
  Gin/`validator` behaviour match the captures; EN and VI tell the same story; nothing from the Python predecessor's real
  cases and numbers was lost; no term from a later post; no comparison with other languages or frameworks; no hex colours.
  Findings come back as a list; the owning agent fixes each in one pass.

### Task 5: Integrate and hand off

- [ ] **Step 1:** Merge `feat/backend-go-p02`, `-p03`, `-p04` into `feat/backend-go-wave1` with `--no-ff`, in slug order; the only
  expected conflicts are `domains.ts` and `demo-go/README.md` (keep both sides).
- [ ] **Step 2:** `npm run build`, `node --test`, `node scripts/backend/ladder.ts backend-go-http-request-lifecycle backend-go-rest-api-design backend-go-validation-schemas backend-go-layered-architecture`.
- [ ] **Step 3:** Push `feat/backend-go-wave1`; start the dev server from the integration worktree; send Khang the three URLs.
  Do not open a PR; do not write wave 2 until he approves wave 1.

## Review Focus

- Post 4 teaches repository/service layer: check that no earlier post (1–3) uses those words beyond one clause.
- `domains.ts` entries added by three branches: all three registries must have all new slugs after the merge.
- Gin version drift between captures made on different days: re-run the demo and compare against `demo-go/go.mod` before merging.
- Quiz figures: five per post, each a different setting; no setting reused across posts 1–4.
