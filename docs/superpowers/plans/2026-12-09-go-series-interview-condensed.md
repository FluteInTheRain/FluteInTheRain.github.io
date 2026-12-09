# Go series, condensed for interviews: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the 20-post Go series into 13 shorter posts built around common interview questions, each with an interview-style 25-question quiz.

**Architecture:** One tooling task (new `'interview'` quiz domain), one pilot post (post 5) for Khang to review, then the other 12 posts one branch each in waves, then one cleanup branch (redirects, series page, deletions). Posts are rewritten by one owning Sonnet subagent each, checked by scripts.

**Tech Stack:** Astro 7, MDX, React 19, `node:test` (run `.ts` directly), existing scripts in `scripts/figures/` and `scripts/quiz/`. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-09-go-series-interview-condensed-design.md` (approved by Khang 2026-12-09). Read it with `docs/superpowers/specs/2026-12-04-review-block-and-applied-quiz-template.md` §1 and `2026-11-23-go-series-redesign-design.md` for sources.

## Global Constraints

- 13 posts, slugs and merges exactly as in the spec's table. Slugs `go-runtime-scheduler-memory-gc`, `go-benchmarking-and-profiling`, `go-optimization-when-and-how` are new.
- Post length: 4,000 to 5,000 words of prose, EN + VI together (no frontmatter, code blocks, figures, quiz). If post 8 passes 6,000, split it (14 posts) and tell Khang.
- Every section answers a common interview question: short answer, then small code or diagram, then the trap. No "company X asks this".
- Post ends with `## Remember this / Cần nhớ` and `## Asked in interviews / Câu hỏi phỏng vấn` (5 `<InterviewQ>`, 3 hint bullets each). No "Key takeaways" / "Review questions".
- Quiz: 25 questions, 5 sets of 5, all `track: interview`, `'v2'` in `QUIZ_MATRIX`, `check:quiz-mix` on target. Must-remember questions may restate the post; situation/exercise questions never reuse the post's code, names, numbers or cases.
- Every code sample and every "predict the output" answer is run on Go 1.27 before it is kept. `answer` must match `whyRight`/`whyWrong`.
- Bilingual `{ en, vi }` everywhere; VI written natively. Colours from CSS tokens, light + dark; works without JavaScript; no language-comparison section; no "illustrative" labels.
- Do not edit shared MDX components (`AnimatedFlow`, `DemoFrame`, `DiagramIcon`...). No new dependency. Do not stage unrelated files.
- Gate for every task: `npm run build` and `node --test` clean. Commit messages in English (`content: ...`, `fix: ...`).
- One branch per post cut from `main` (`feat/go-interview-NN-<topic>`); do not merge to `main` until Khang says so; PR title/body per AGENTS.md; use the `FluteInTheRain` gh account.

## Review Focus

- A quiz situation question copies the post's snippet with renamed variables: test by script comparing each quiz code block with the post's code blocks (Task 3 adds it).
- A post that got shorter but dropped a trap the old post or old quiz covered: the owner lists old headings and old quiz topics and maps each to kept or cut (Task 4 step).
- Dead internal links after merging (links to old slugs, `#anchors` that no longer exist): `npm run build` plus a grep for old slugs in `src/content/blog` before the cleanup branch merges.
- Old slug with a quiz folder but no domain entry: `node --test` "add it to QUIZ_DOMAIN" check must stay green on every branch.
- Word count drifting over target because code blocks hide prose: counted by script (Task 2), not by `wc -w`.

---

### Task 1: `'interview'` quiz domain (tooling)

**Files:**
- Modify: `src/data/quiz/types.ts:10` (`QuizDomain`), `src/utils/quiz.ts:30-80` (`validateSet`), `src/utils/quiz.test.ts` (around 235 and 275-290), `scripts/quiz/mix.ts` (track check near the end), `src/data/quiz/matrix.ts` (`typeHint`)
- Test: `src/utils/quiz.test.ts`

**Interfaces:**
- Produces: `QuizDomain = 'code' | 'human' | 'interview'`. For `'interview'`, `validateSet` reports a problem for any question whose `track` is not `interview`; `typeHint(slot, 'interview')` returns `'single | scenario'` (`'multi'` for multi slots, `'single'` for `basic`); mix check requires `tr.interview === qs.length` (no `perTrack` split) while level, kind and multi targets stay as in `MATRIX_V2[25]`.

- [ ] **Step 1: Write failing tests** in `quiz.test.ts`: `an interview-domain quiz rejects track "ai" and track "case"` (a valid set with one `ai` question gives a problem matching `/track "ai" is not allowed in an interview quiz/`); `an interview-domain quiz with all questions on the interview track is clean`; `the code domain still requires the ai track half` (existing behaviour unchanged).
- [ ] **Step 2: Run** `node --test src/utils/quiz.test.ts` and see the new tests fail.
- [ ] **Step 3: Implement** the `'interview'` branch in `validateSet`, the type, `typeHint`, and the track rule in both the test mix block and `scripts/quiz/mix.ts` (domain looked up from `QUIZ_DOMAIN[slug]`).
- [ ] **Step 4: Run** `node --test` and `npm run check:quiz-mix go-goroutines-channels-select` (still `code`, must behave as before). All green.
- [ ] **Step 5: Commit** `feat: add interview quiz domain` on branch `feat/go-interview-tooling`; open PR; Khang merges (the post branches cut from `main` after this).

### Task 2: Shared checks for Go posts

**Files:**
- Create: `scripts/go/prose-words.ts` (usage `node scripts/go/prose-words.ts <post.mdx>`: prints EN words, VI words, total, excluding frontmatter, fenced code, imports and figure components), `scripts/go/quiz-overlap.ts` (usage `node scripts/go/quiz-overlap.ts <slug>`: exits 1 if any quiz code block shares a normalised line sequence of 4+ lines or an identical string/number literal set with a code block in the post)
- Test: `scripts/go/prose-words.test.ts`, `scripts/go/quiz-overlap.test.ts`

**Interfaces:**
- Produces: the two CLIs above, both printing one-line results and exiting non-zero on failure; the post owners run them in Task 4.

- [ ] **Step 1: Write failing tests** with small fixture strings: prose-words ignores a fenced block and counts both `<En>` and `<Vi>` text; quiz-overlap flags a copied 4-line snippet with renamed identifiers and passes a different snippet.
- [ ] **Step 2: Run** `node --test scripts/go/` and see failures.
- [ ] **Step 3: Implement** both scripts; normalise by stripping identifiers' names to placeholders for the overlap check.
- [ ] **Step 4: Run** `node --test scripts/go/` green; try both on `go-goroutines-channels-select`.
- [ ] **Step 5: Commit** `chore: word count and quiz overlap checks for the Go series` (same branch as Task 1 or its own, merged before Task 3).

### Task 3: Pilot post 5, `go-goroutines-channels-select`

**Files:**
- Modify: `src/content/blog/go-goroutines-channels-select.mdx`, `src/data/quiz/go-goroutines-channels-select/set-01..05.json` (delete the old four, write five), `src/data/quiz/domains.ts` (`QUIZ_DOMAIN` → `'interview'`; `QUIZ_MATRIX` stays `'v2'`; the 25-question target), figures under `src/components/` only if a figure is added or removed for this post
- Read: old posts being merged in: `go-concurrency-scheduler-channels-context-mutexes.mdx` (nil channel and deadlock sections only)

**Interfaces:**
- Consumes: Task 1 domain, Task 2 scripts.
- Produces: the frozen pattern for the other posts: section shape (question → short answer → code/diagram → trap), the `Remember this` table and `Asked in interviews` blocks, quiz file layout.

- [ ] **Step 1:** Cut branch `feat/go-interview-05-goroutines-channels` from `main`. List old headings and old quiz topics into the working notes (a table: kept / cut / moved elsewhere) in the PR description.
- [ ] **Step 2:** Rewrite the post to 4,000 to 5,000 prose words (EN+VI), merging the nil channel and deadlock parts; run each snippet on Go 1.27; keep best-sourced real case only if it still serves a question. `node scripts/go/prose-words.ts` shows the total in range.
- [ ] **Step 3:** Write 25 interview-style questions in 5 sets (must-remember questions first within each set, then situations that do not reuse the post's examples). Run `node scripts/go/quiz-overlap.ts go-goroutines-channels-select` (exit 0), `npm run check:quiz-mix go-goroutines-channels-select` ("on target"), `node --test`.
- [ ] **Step 4:** Run `scripts/figures/visual-audit.py` on the post and `scripts/figures/post-check.sh go-goroutines-channels-select main <port>`; check dark mode and 360px in a browser; read the quiz page for no console errors.
- [ ] **Step 5:** Commit in small steps (`content: condense goroutines and channels post for interviews`, `content: interview-style quiz for goroutines post`), push, open PR into `main`, **stop and wait for Khang's review**. Record in `CHANGELOG.md` after approval.

### Task 4: Remaining 12 posts (waves of at most 8)

**Files (per post):** the post's `.mdx`, its `src/data/quiz/<slug>/set-01..05.json`, its `domains.ts` entries. Order and merge sources: the spec's table. Wave 1: posts 1, 2, 3, 4, 6, 7, 9, 10. Wave 2: posts 8, 11, 12, 13.

**Interfaces:**
- Consumes: the pilot's frozen pattern and the Task 2 scripts.

- [ ] **Step 1:** For each post, one Sonnet subagent owns the job on its own branch `feat/go-interview-NN-<topic>`, given: the spec, the pilot post and quiz as the pattern, the old posts and old quiz folders to merge, absolute worktree path, base `origin/main`.
- [ ] **Step 2:** The agent produces the kept/cut table, rewrites the post, writes the quiz, and runs Task 3 steps 2 to 4 for its slug (all checks green). New-slug posts (8, 11, 12) are created as new files; the absorbed old files are left untouched until Task 5.
- [ ] **Step 3:** No reviewer agents (Khang, 2026-12-09: he reviews the PRs himself). The owning agent self-checks with the scripts only, then opens the PR and waits for Khang. Post 13 uses question-type sets (concept, predict the output, find the bug, small coding choice, trade-offs).
- [ ] **Step 4:** If post 8 passes 6,000 prose words, stop and propose the split before continuing.

### Task 5: Cleanup branch

**Files:**
- Modify: `astro.config.mjs` (`redirects`, the 10 entries in the spec), `src/data/series.ts` (`golang`: 13 posts, acts, kicker "A 13-part series", tagline and pitch for interview prep, counts), `src/data/quiz/domains.ts` (remove entries of deleted slugs), `CHANGELOG.md`
- Delete: the 10 absorbed old posts and their quiz folders (slugs in the spec)

- [ ] **Step 1:** Branch `chore/go-interview-cleanup` from `main` after all post PRs merged. Delete old posts and quiz folders, add redirects.
- [ ] **Step 2:** Update `series.ts` and fix every link to an old slug (`grep -rn "<old-slug>" src`); fix RSS/archive/sitemap expectations.
- [ ] **Step 3:** `npm run build` and `node --test` clean; spot-check all 10 redirects and the series page in light, dark and 360px.
- [ ] **Step 4:** Add the `CHANGELOG.md` entry (Vietnamese, newest on top) and the work-log entry; open PR and wait for Khang to merge.

## Self-review

- Spec coverage: 13-post map (Tasks 3, 4), word target and checks (Task 2), quiz rules and tooling change (Tasks 1, 3, 4), redirects, series page, deletions (Task 5), pilot gate and frozen shape (Task 3 step 5), open items (post 8 split, Task 4 step 4).
- Not covered by a task: none known.
