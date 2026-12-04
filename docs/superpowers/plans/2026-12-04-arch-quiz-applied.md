# Software Architecture applied quizzes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the 53 Software Architecture quiz sets that replay a series case and patch the flagged questions in 48 more, so every question of posts 01 to 15 starts from a situation outside the series.

**Architecture:** Content-only change to `src/data/quiz/arch-*/set-NN.json` plus new `Saq<NN>*` figures. Slots are frozen (`id`, `level`, `track`, `type`, `difficulty`, `kind`, answer count), so matrix v2 totals cannot move. A finished post goes into `QUIZ_APPLIED` (version 2), which turns on the `mentionsPost` guard for its quiz and a fresh progress id. Pilot post 02, Khang reads it, then the other 14 in two waves.

**Tech Stack:** Astro 7, quiz JSON checked by `src/utils/quiz.ts` + `scripts/quiz/validate.ts` + `scripts/quiz/mix.ts`, `node --test`, inline-SVG Astro figures, `scripts/quiz/shot.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-04-arch-quiz-applied-design.md`. **Audit (per-set cases):** `docs/superpowers/specs/2026-12-04-arch-quiz-applied-audit.md`.

## Global Constraints

- Work only in `/Users/nguyennhatkhang/Downloads/learning/portfolio-arch-quiz` (the main checkout holds uncommitted work for posts 19 to 21; never touch it).
- Slot freeze per question and set, checked against `git show main:<file>`.
- No series case (katas, real cases of any arch post 01 to 21, renamed post examples) as a scenario or in a stem; kind B at most half of a post's rewritten sets, every fact from an opened URL in `ref`.
- Domain `human`: `case` questions stay `case`; no AI in scenarios or stems.
- No post/book references in `context.text`, stems or options, EN and VI (list in spec § Rules).
- Figures `Saq<NN><Name>.astro`, CSS tokens only, bilingual, never print the answer; unreferenced old figures deleted.
- Every string `{ en, vi }`, VI native; agents run the `humanizer` skill on their prose; no "illustrative / minh họa".
- Subagents (authoring and fact review) use Sonnet (project memory rule). Agents touch only their post's set files and their own figures; they do not stage, commit or switch branches. Only the controller edits `domains.ts`, commits, and runs the full build.
- Each task ends with `node --test` and `npm run build` clean and one commit ending with the `Co-Authored-By` line.

## Review Focus

1. A rewritten scenario is a series case renamed (a "furniture buyer" with kiosks and a checking team is Going Green). Pinned by the fact reviewer checking each scenario against the audit rows and the post.
2. A patched question no longer fits its set's scenario or repeats another question of the set. Pinned by the fact reviewer reading the whole set.
3. Slot drift (an `apply` turned `analyze`, a `kind` changed). Pinned by `slots.ts` and `check:quiz-mix`.
4. "The book" / "sách" phrasing survives in VI only. Pinned by `mp.ts` covering both languages.
5. A deleted figure is still referenced, or a new one is unreadable in dark mode / 360px. Pinned by the build and screenshots.

---

### Task 1: Setup and check scripts

**Files:** none in the repo. Scripts live in the session scratchpad.

- [ ] **Step 1:** `npm ci` in the worktree; `node --test` and `npm run build` pass on the untouched branch (record counts).
- [ ] **Step 2:** Write `slots.ts <slug...>`: per question compares `id/level/track/type/difficulty/kind/answer.length` (and set `id`) with `git show main:<file>`; prints every mismatch.
- [ ] **Step 3:** Write `mp.ts <slug...>`: prints every `context.text`, stem and option (EN and VI) where `mentionsPost` is true or that matches `the book|Richards|Ford|the authors|this series|post \d|sách khuyên|cuốn sách|theo sách|series này` or a kata name (`Going, Going, Gone|Silicon Sandwiches|Going Green`).
- [ ] **Step 4:** Run both on post 02; `mp.ts` hits match the audit (thinking set-02/04/06 contexts, s02q1, s02q3, s05q2, s06q3, s07q1–q3, s08q5).

### Task 2: Pilot, post 02 `arch-thinking-like-an-architect`

**Files:**
- Modify: `src/data/quiz/arch-thinking-like-an-architect/set-0{1,2,3,4,6,7,8}.json` (rewrite), `set-05.json` (patch s05q2, s05q4)
- Create: `src/components/quiz/figures/Saq02<Name>.astro` as needed
- Delete: `Saq02*` figures no longer referenced
- Modify: `src/data/quiz/domains.ts` (`QUIZ_APPLIED`)

- [ ] **Step 1:** Dispatch one authoring agent with: spec and audit paths, the post's audit rows, sets to rewrite and patch, figure prefix `Saq02`, file boundary, and the order "read the whole post EN and VI first and list its cases". It reports per set: kind A/B, the situation in one line, source URLs, figures created/deleted.
- [ ] **Step 2:** `slots.ts` and `mp.ts` print nothing; `validate.ts` on the 8 files passes; `npm run check:quiz-mix arch-thinking-like-an-architect` matches `main`.
- [ ] **Step 3:** Dispatch one fact-review agent (fresh context): every key and `verifiedBy`; reopen every kind B URL; flag any scenario that is a series case renamed; flag any non-`remember` question answerable only by recalling the post; check answer length and letter spread. Apply verified fixes (superpowers:receiving-code-review).
- [ ] **Step 4:** Add `'arch-thinking-like-an-architect': 2` to `QUIZ_APPLIED`. `node --test` (guard included) and `npm run build` pass; grep for each deleted figure name in `src` is empty.
- [ ] **Step 5:** Dev server on a free port; `node scripts/quiz/shot.mjs <port> arch-thinking-like-an-architect set-0N <scratch>/shots --questions` for every set; read the PNGs (light EN, light VI, dark VI); one figure at 360px.
- [ ] **Step 6:** Commit `content: applied-situation quiz sets for arch thinking like an architect (pilot)`.
- [ ] **Step 7:** Stop. Khang reads `/blog/arch-thinking-like-an-architect/quiz/`. His notes go into the spec as "Pilot notes" and into the authoring brief.

### Task 3: Rollout wave 1, posts 01 and 03 to 08

**Files (per post):** its REPLAY and PARTIAL set files from the spec table, new `Saq<NN>*` figures, unreferenced old figures deleted. Controller: `domains.ts`.

- [ ] **Step 1:** Dispatch 7 authoring agents in one message, same brief as Task 2 plus the pilot notes, each with its row of the spec table and its audit rows.
- [ ] **Step 2:** Per post as it returns: `slots.ts`, `mp.ts`, `validate.ts`, `check:quiz-mix` clean.
- [ ] **Step 3:** One fact-review agent per post (same checklist as Task 2 Step 3). Apply verified fixes.
- [ ] **Step 4:** Register the 7 slugs in `QUIZ_APPLIED`; `node --test` and `npm run build` pass; deleted figure names absent from `src`.
- [ ] **Step 5:** Screenshots of every set with a new figure; one figure per post at 360px and dark.
- [ ] **Step 6:** Commit per post: `content: applied-situation quiz sets for arch <post>`.

### Task 4: Rollout wave 2, posts 09 to 15

- [ ] **Steps 1 to 6:** as Task 3 for posts 09, 10, 11, 12, 13, 14, 15, with any new lessons from wave 1's reviews added to the brief.

### Task 5: CHANGELOG, knowledge note and PR

- [ ] **Step 1:** CHANGELOG entry (Vietnamese, newest on top): audit numbers, sets rewritten and patched, posts registered, who decided what (Khang: scope, "the book" rule, pilot; AI: per-set verdicts, kind B cap, domain variety rule), checks run, what is still open (posts 16 to 21, other series).
- [ ] **Step 2:** `node --test` and `npm run build` one last time; commit `docs: changelog for arch applied quizzes`.
- [ ] **Step 3:** Push with the FluteInTheRain gh account, open a PR into `main` (description through `humanizer`), wait for Khang to merge.

---

## Revision 2026-12-04: 4-set quizzes and the end-of-post review block

Spec § Revision supersedes Tasks 3 and 4 above. New rollout, per post (01, 03 to 15), one Sonnet agent each, waves of 7:

- [ ] Choose 4 sets (CLEAN first, then patchable PARTIAL, then new); rewrite or patch them to the spec rules; renumber to `set-01`…`set-04`; adjust labels until `check:quiz-mix` is on target; delete figures no set uses.
- [ ] Replace "Key takeaways" + "Review questions" (EN and VI) with the three-part block; import `InterviewQ`.
- [ ] Checks: `mp.ts`, `validate.ts`, `check:quiz-mix`, `longest.py`, `node --test src/utils/quiz.test.ts`.
- [ ] Controller: one fact-review agent per post (quiz and review block), apply verified fixes, register in `QUIZ_APPLIED`, set the `QUIZ_MATRIX` comment, `node --test` + `npm run build`, screenshots (quiz sets with figures; end block at 1280 and 360, light EN and dark VI), one commit per post.
