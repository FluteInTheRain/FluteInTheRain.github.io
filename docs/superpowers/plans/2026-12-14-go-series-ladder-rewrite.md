# Go Series Ladder Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the 13 Go posts so each reads as one book chapter climbing from a root idea to the traps, and so
no post leans on a concept a later post teaches, keeping all of today's depth.

**Architecture:** A small checker (`scripts/go/ladder.ts`) holds the concept ledger (term → owning post) and lists
every prose use of a term before its owning post, so 13 owners judge the ladder the same way. Post 1 is the pilot
and freezes the chapter shape. Posts 2–13 are rewritten in one wave on per-post branches off an integration branch.
The series order, hooks, post 13's back-links and docs change last, and the whole series reaches `main` as one PR.

**Tech Stack:** Astro 7 MDX posts (`<En>` / `<Vi>` halves), quiz JSON in `src/data/quiz/<slug>/set-0N.json`,
`node:test`, Node scripts run directly as `.ts`.

**Spec:** `docs/superpowers/specs/2026-12-14-go-series-ladder-rewrite-design.md` (read it; this plan does not repeat
its section shape, ledger or decisions). Background: `docs/superpowers/specs/2026-12-09-go-series-interview-condensed-design.md`.

## Global Constraints

- Slugs and URLs do not change. No shared MDX component is edited. Colours from CSS tokens, never hex.
- No "prerequisites" box at the top and no "the next post uses this" line at the bottom (Khang rejected both).
- No "illustrative / minh họa" labels; no comparison with other languages; no "**Short answer.**" label.
- Section heading: numbered topic, not a question. EN `## 3. Go commands`, VI `## 3. Các lệnh Go`.
- Section order: link sentence to the previous section → plain explanation → code/figure/table → the trap (if any) →
  interview line.
- Interview line markup, English sentence in **both** halves:
  EN `> **Say it in an interview:** <sentence>` · VI `> **Điểm cần nhớ khi phỏng vấn:** <same English sentence>`.
- End block: `## Remember this` / `## Cần nhớ` keeps its title; body is a numbered list of 5–8 one-line points in the
  order taught; the term table is removed. `## Asked in interviews` / `## Câu hỏi phỏng vấn` keeps its 5 `<InterviewQ>`.
- EN and VI halves have the same sections in the same order.
- Every trap, real case, measured number and figure of today's post survives in this post or in the post the ledger
  moves it to.
- Length: prose words (`node scripts/go/prose-words.ts <post>`) grow by at most 30% over the baseline below; soft
  target, "nothing lost" wins; content moved in from another post does not count; overruns are explained in the PR body.
- Figures: about 1 per 200–250 words of new prose (code does not count); a new figure only where a new basic rung
  needs one; labels checked for overflow in EN and VI.
- Every code sample whose output the text states is re-run on Go 1.27 before it is kept or changed.
- Quiz: 25 questions stay; ids and `level`/`kind` slots unchanged. `npm run check:quiz-mix <slug>` says on target,
  `node scripts/go/quiz-overlap.ts <slug>` exits 0.
- Gate after each task: `npm run build` and `node --test 'src/**/*.test.ts' 'scripts/**/*.test.ts'` clean.
- Subagents use model `sonnet`. gh runs as FluteInTheRain: `GH_TOKEN=$(gh auth token -u FluteInTheRain) gh ...`.
- Commit messages in English; CHANGELOG in Vietnamese. Commit trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

Baseline prose words (2026-12-14, EN+VI): 1 basics 4,868 · 2 slices 4,553 · 3 structs 4,458 · 4 errors 4,441 ·
5 goroutines 4,138 · 6 context 4,598 · 7 patterns 4,326 · 8 testing 4,505 · 9 http 4,639 · 10 runtime 5,921 (cap 7,000) ·
11 bench 4,373 · 12 optimization 4,514 · 13 mock interview 4,967.

## Review Focus

- **A gloss that grows into a lesson.** Post 2 keeps the sub-slice memory case without "heap"/"GC"; a reviewer
  expects the case to still make sense. Pinned by the ladder checker plus the per-post reviewer reading that section.
- **VI half drifting from EN** after the reorder (a section moved in EN but not VI). Pinned by Task 1's
  `sectionsMatch` check, run per post.
- **Quiz asking about a topic the post no longer teaches** (post 1 `defer`, post 5 channel-vs-mutex). Pinned by
  the replacement steps in Tasks 2 and 3.
- **Stated output that no longer matches** after a sample is moved or trimmed. Pinned by the re-run step per post.
- **Figure labels overflowing** in new figures, EN and VI. Pinned by the SVG overflow scan in Task 4.

---

### Task 1: Ladder checker and integration branch

**Files:**
- Create: `scripts/go/ladder.ts`, `scripts/go/ladder.test.ts`

**Interfaces:**
- Produces:
  - `LADDER: { slug: string; terms: RegExp[] }[]`: the 13 posts in the **new** order (spec table), each with the
    terms it owns.
  - `ladderHits(slug: string, mdx: string): { term: string; owner: string; count: number }[]`: prose uses (inside
    `<En>`/`<Vi>`, fenced code and `<TerminalOutput>` removed, **inline code kept**) of terms owned by a later post.
  - `sectionsMatch(mdx: string): boolean`: same number of `## ` headings in the `<En>` and `<Vi>` halves, with the
    same leading numbers in the same order.
  - CLI `node scripts/go/ladder.ts <slug>...`: prints hits per post; exit 1 if any term has `count > 1` in a post
    (the spec allows one gloss per post) or `sectionsMatch` is false.

- [ ] **Step 1: Branch.** `git switch -c feat/go-ladder-rewrite` from `docs/go-series-ladder-design` (it carries the
  spec). This is the integration branch.

- [ ] **Step 2: Write the failing tests** in `scripts/go/ladder.test.ts`:
  - `counts a later-owned term in prose but not in fenced code`: an mdx for slug `go-slices-maps-strings` with
    `<En>The heap grows.\n```go\nheap := 1\n```\n</En>` → one hit `{ term: 'heap', owner: 'go-runtime-scheduler-memory-gc', count: 1 }`.
  - `keeps inline code`: `` `defer` runs later`` inside `<En>` of `go-first-program-modules-packages` → hit owner
    `go-errors-defer-panic`.
  - `ignores terms the post owns or earlier posts own`: `goroutine` in `go-context-timeouts-mutexes` → no hits.
  - `LADDER order follows the spec`: `LADDER.map(p => p.slug)` at index 7 is `go-testing-table-tests`, index 9 is
    `go-runtime-scheduler-memory-gc`, length 13.
  - `sectionsMatch`: true for `## 1. A` / `## 2. B` in both halves; false when VI has `## 2.` before `## 1.`.

- [ ] **Step 3: Run** `node --test scripts/go/ladder.test.ts`. Expected: FAIL, module not found.

- [ ] **Step 4: Implement `scripts/go/ladder.ts`.** Terms per owner (case-insensitive, word-bounded; VI forms
  included where VI uses its own word):
  1 pointer/con trỏ · 2 slice, map, rune · 3 interface, method, receiver, embedding, generic · 4 `defer`, panic,
  recover, `errors.Is`, `errors.As` · 5 goroutine, channel, `select`, deadlock · 6 context, mutex, data race,
  WaitGroup, atomic · 7 worker pool, pipeline, errgroup, backpressure · 8 table test, subtest, `t.Parallel` ·
  9 middleware, handler, `http.Server` · 10 heap, escape analysis, garbage collect(or|ion), GC, scheduler,
  GOMAXPROCS, bộ gom rác · 11 benchmark, pprof, flame graph, profil(e|ing) · 12 `sync.Pool` · 13 none.
  Reuse the `<En>`/`<Vi>` block extraction idea from `scripts/go/prose-words.ts`, without its inline-code removal.

- [ ] **Step 5: Run** `node --test scripts/go/ladder.test.ts`. Expected: PASS.

- [ ] **Step 6: Baseline.** Run the CLI on all 13 slugs and save the output to
  `docs/superpowers/plans/go-ladder/baseline.txt`. It is each owner's list of ladder breaks to fix. (Today's posts
  have question headings without numbers, so `sectionsMatch` failing on the baseline is expected.)

- [ ] **Step 7: Gate and commit.** Build + all tests clean.
  `git commit -m "Add a ladder checker for the Go series"`.

### Task 2: Pilot, post 1 (`go-first-program-modules-packages`)

**Files:**
- Modify: `src/content/blog/go-first-program-modules-packages.mdx`
- Create: `src/components/mdx/GoP01CompilePipeline.astro` (source → compiler → binary → CPU, tokens only)
- Modify: `src/data/quiz/go-first-program-modules-packages/set-01.json`, `set-03.json`, `set-05.json`

**Interfaces:**
- Consumes: Task 1 CLI.
- Produces: the frozen chapter shape that every later owner copies (section shape, interview-line markup, end block).

- [ ] **Step 1: Branch** `feat/go-ladder-01` from `feat/go-ladder-rewrite`.

- [ ] **Step 2: Rewrite the EN half** in this section order (spec "Concept ledger"):
  1. What a Go program is (compiled; new figure `GoP01CompilePipeline`) · 2. Program shape (`package main`, `import`,
  `func main()`) · 3. Go commands (`go run`/`build`/`install`, cross compile with `GOOS`/`GOARCH`) · 4. Tools that come
  with Go (`gofmt`, `go vet`, kept content) · 5. From files to packages to modules (`go.mod`, `go.sum`, `internal/`) ·
  6. Declaring variables (`var` vs `:=`, shadowing) · 7. Zero values · 8. Constants and `iota` · 9. Number types,
  conversion, overflow (Ariane case stays) · 10. Functions: multiple returns, pass by value and pointers.
  The `defer` section and its figure import are removed (post 4 owns `defer`; check post 4 already teaches argument
  evaluation and LIFO order, and note in the PR if it does not). The intro paragraph names the root idea instead of
  "each section below is one question". End block per Global Constraints.

- [ ] **Step 3: Write the VI half** with the same sections, numbers and order; interview lines in English.

- [ ] **Step 4: Replace the 4 quiz questions that test `defer`** (`set-01` `s01q4` apply/predict, `set-03` `s03q1`
  understand/why, `set-05` `s05q2` analyze/diagnose, `s05q3` analyze/why). Keep id, `level`, `kind`; new topics come
  from the new rungs (sections 1–3) or pointers. Each answer verified by running the code on Go 1.27.

- [ ] **Step 5: Re-run every sample** whose output the post states; outputs in the text match.

- [ ] **Step 6: Checks.** `node scripts/go/ladder.ts go-first-program-modules-packages` exits 0;
  `node scripts/go/prose-words.ts src/content/blog/go-first-program-modules-packages.mdx --max 6328` exits 0;
  `npm run check:quiz-mix go-first-program-modules-packages` on target; `node scripts/go/quiz-overlap.ts
  go-first-program-modules-packages` exits 0; build + tests clean.

- [ ] **Step 7: Commit** `content: rewrite Go post 1 as a chapter that climbs from the compiler`, merge into
  `feat/go-ladder-rewrite`.

- [ ] **Step 8: STOP for Khang.** Start the dev server on the integration branch, open the post and its quiz, and
  wait for Khang's review. Fold his changes into post 1 and into this plan's Global Constraints before Task 3.

### Task 3: Posts 2–12 (one wave)

**Files (per post):** `src/content/blog/<slug>.mdx`, its quiz folder, any new `src/components/mdx/GoP<NN>*.astro`.

**Interfaces:**
- Consumes: Task 1 CLI and `baseline.txt`; post 1 as the model; spec; this plan's Global Constraints.

One owning Sonnet subagent per post, each in its own worktree on `feat/go-ladder-<NN>` (NN = new number) cut from
`feat/go-ladder-rewrite` after Task 2, each with its own scratch folder. Brief each owner with the spec, the pilot
post path, its baseline hits, its root idea from the spec table, and the KB notes
`~/Downloads/knowledge-personal/general/svg-figure-text-overflow-scan.md` and
`~/Downloads/knowledge-personal/general/parallel-agents-shared-scratchpad-collisions.md`.

Per post, the owner does Steps 2–7 of Task 2 with its own sections, plus these known moves:

| Post (new #) | Known moves |
|---|---|
| 2 slices | Sub-slice memory case: keep the measured case, explain it as "the big array stays in memory while anything points into it", no heap/GC terms. Goroutine mentions dropped or rephrased |
| 3 structs | Mutex mentions (do not copy a struct holding a lock) move to post 6 if 6 lacks them |
| 4 errors | Owns `defer` now: confirm it teaches LIFO order and argument evaluation (moved from post 1). Panic inside a goroutine: one plain sentence; the full trap lives in post 5 (owner of 5 adds it if missing) |
| 5 goroutines | Remove "Should I use a channel or a mutex?" (post 6 keeps it) and replace quiz questions that need it among `s01q5`, `s03q5`, `s04q3`, `s05q3`, `s05q4`, `s05q5` (only those whose answer needs the channel-vs-mutex comparison, not ones about channels) |
| 8 testing (was 9) | Must not use runtime terms (heap, GC); it now comes before runtime |
| 9 http (was 10) | Same: no runtime or benchmark terms in prose beyond one gloss |
| 10 runtime (was 8) | Prose cap 7,000. May now use testing and HTTP freely |
| 6, 7, 11, 12 | Baseline hits only |

- [ ] **Step 1: Dispatch the wave** (11 owners in at most 2 batches of ≤ 8, per memory rule).
- [ ] **Step 2: Per post, a fresh Sonnet reviewer** checks only: ladder (CLI exit 0, plus reading each gloss),
  nothing lost (old headings, traps, cases and numbers from `git show main:<path>` all present here or in the owning
  post), EN/VI parity, interview lines present in every content section, quiz on target. Owner fixes; max 3 review rounds.
- [ ] **Step 3: Merge** each `feat/go-ladder-<NN>` into `feat/go-ladder-rewrite` after its gate passes. Remove the
  worktrees.

### Task 4: Post 13, series page, docs, PR

**Files:**
- Modify: `src/content/blog/go-interview-questions-output-live-coding.mdx` (+ its quiz only if a question names a
  moved topic's post), `src/data/series.ts` (`golang` entry), `CHANGELOG.md`, `AGENTS.md` (applied-list line).

- [ ] **Step 1: Post 13** gets the chapter shape (root idea: how an interview runs, round by round) and its back-links
  point to the post that now teaches each answer (`defer` → post 4, channel vs mutex → post 6).
- [ ] **Step 2: `series.ts`**: reorder `parts` (testing 8, http 9, runtime 10), fix each part's `builds` to the
  previous post, update `acts` (runtime now sits with benchmarking and optimization), each part's `hook` (post 1 no
  longer says defer), and `tagline`/`pitch` (drop "short answer you can say out loud", "short on purpose"; describe
  chapters that climb from the root idea and the interview line).
- [ ] **Step 3: Repo checks.** Ladder CLI on all 13 slugs exits 0; repo-wide grep for `/blog/go-[a-z-]*/#` and
  `](#` in Go posts returns no broken anchor; SVG overflow scan (KB note above) over every Go quiz page and every
  post with a new figure, EN and VI, 0 issues; 360px and dark-mode spot check of posts 1, 5, 10.
- [ ] **Step 4: Docs.** `CHANGELOG.md` entry (Vietnamese, dated, decisions by Khang vs AI, what is left);
  `AGENTS.md` line noting the Go series uses the chapter shape; work-log entry; KB save.
- [ ] **Step 5: Gate and PR.** Build + tests clean. Push `feat/go-ladder-rewrite`, open one PR to `main` (body lists
  posts over the 30% cap with reasons, ends with the Claude Code line). Close PR #129 with a comment that this PR
  removes the "Short answer" labels. Wait for Khang to merge.
