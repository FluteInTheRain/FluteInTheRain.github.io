# Database Interview Posts (15-20) Implementation Plan

> **Status 2026-12-24:** superseded by the interview-round format (see "Change of format" in the spec): no 25-question quizzes, no chains.
> Posts 15-20 are written as interview rounds on `feat/db-interview-rounds`, all `draft: true`, waiting for Khang's read. Not pushed.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add six interview posts to the db series, starting with pilots 15 and 18 for Khang to review.

**Architecture:** Same pipeline as posts 1-14: MDX post, on-page Astro figures, SQL in `demo-db/` with real captures, quiz JSON. The ladder gets six posts that own no terms, so they may use everything taught before.

**Tech Stack:** Astro 7 + MDX, `node --test`, PostgreSQL 17 in Docker.

**Spec:** `docs/superpowers/specs/2026-12-24-db-interview-posts-design.md` (read it with `2026-12-21-db-series-design.md`)

**Execution (preset by Khang for this series):** one Sonnet writer per post, no reviewer agents, lead checks.

> **Changed 2026-12-24:** posts are played interview rounds (see "Change of format" in the spec). Tasks 2-3 are replaced by: the player
> (branch `feat/interview-player`, cut from `main`) and pilot round 15 on `feat/db-interview-rounds`. No quiz steps. Task 5 writes rounds 16-20 as JSON scripts.

## Global Constraints

- Branch `feat/db-interview`; posts stay `draft: true`; no new dependencies; shared mdx components are not edited.
- Vietnamese follows the spec's "must read smoothly" section, in prose, figures and quiz.
- Every ```sql block is a byte-identical slice of `demo-db/`; every `<TerminalOutput>` is a real capture.
- Figures: CSS tokens only, light + dark, EN + VI, readable at 360px; icons only via `DiagramIcon`.
- No book framing, no story plot, no "illustrative" labels, no question from the existing 70 reworded.
- Quiz: 25 questions, `track: interview`; sets 01-02 direct, 03-05 scenarios with a map.
- Writers do not commit and do not touch shared files; the lead registers and commits.

## Review Focus

- SQL answers with ties or NULL: the post's data must contain a tie and a NULL case where the answer depends on it. → Task 2
- A chain answer that contradicts the post it links to: re-read the linked section before writing. → Task 3
- Links to a missing post or anchor: every `/blog/db-*` link resolves. → Tasks 2-4 link check
- Capture run twice gives identical output. → Task 2
- `<InterviewQ>` answers readable without JavaScript. → Task 3 (`<details>`, no script)

### Task 1: Register the posts

**Files:** Modify `scripts/db/ladder.ts`, `scripts/db/ladder.test.ts`, `src/data/series.ts`

**Interfaces:** Produces ladder slugs and `DB` keys `duplicateSignups, schemaDesign, incidents, reviewSql, reviewEngine, mock`; act id `interview`.

- [ ] Extend the slug-order test to the 20 slugs; run `node --test scripts/db/ladder.test.ts` → FAIL.
- [ ] Append the six posts with `terms: []`; run → PASS.
- [ ] Add the act and six parts to `series.ts`; "14" becomes "20" in the kicker; `node --test` and `npm run build` clean; commit.

### Task 2: Pilot post 15 `db-interview-duplicate-signups`

**Files:** Create `src/content/blog/db-interview-duplicate-signups.mdx`, `src/components/mdx/Db15*.astro`, `demo-db/15-interview-sql-problems.sql`, `demo-db/out/15.txt`, `src/data/quiz/db-interview-sql-problems/set-0{1..5}.json`, `src/components/quiz/figures/DbQ15Set{3,4,5}.astro`

- [ ] Write the SQL with a tie and a NULL case; `bash demo-db/capture.sh 15` twice → identical output.
- [ ] Write the post and figures, then the Vietnamese as its own pass, then the quiz.
- [ ] Checks exit 0: `node scripts/db/ladder.ts <slug>`, `node scripts/db/codecheck.ts <post>`, `npm run check:quiz-mix <slug>`, `post-check.sh`; every `/blog/db-*` link resolves.

### Task 3: Pilot post 18 `db-interview-review-sql-design`

**Files:** Create `src/content/blog/db-interview-review-sql-design.mdx`, `src/components/mdx/Db18*.astro`, the quiz folder, `DbQ18Set{3,4,5}.astro`; `demo-db/18-*.sql` and its capture only if SQL is shown.

- [ ] Write 6 sections × 2 chains × 3-4 questions, re-reading each linked section first; same checks as Task 2.

### Task 4: Lead check and pilot hand-over

- [ ] Register both quizzes in `src/data/quiz/domains.ts` (`QUIZ_DOMAIN` `'interview'`, `QUIZ_MATRIX` `'v2'`, `QUIZ_APPLIED` `2`).
- [ ] Read all the Vietnamese of both posts and quizzes; fix stiff sentences. View figures (light EN, dark VI, 360px).
- [ ] `node --test`, `npm run build` (also with drafts on) clean; CHANGELOG entry; commit per post; push; open a draft PR onto `feat/db-wave-c`.
- [ ] **Stop for Khang's review of the two pilots.**

### Task 5: Posts 16, 17, 19, 20 (after approval)

- [ ] One writer per post, same files and checks with numbers 16, 17, 19, 20. Post 17 uses `capture2.sh` for its two-session incidents. Post 20 is written after 19 so it does not repeat its chains.
- [ ] Task 4's checks again, then update the PR.
