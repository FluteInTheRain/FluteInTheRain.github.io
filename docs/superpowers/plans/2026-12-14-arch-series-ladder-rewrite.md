# Software Architecture Series Ladder Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite posts 2–21 of the Software Architecture series into the Go chapter shape (root idea, numbered sections
that build on each other, interview lines, numbered "Cần nhớ", no "Tự ôn"), shorter and plainer, with Fitness functions
moved to post 7 so no post leans on a concept a later post teaches.

**Architecture:** A small checker (`scripts/arch/ladder.ts`) holds the concept ledger and lists early uses and EN/VI
mismatches, so every owner judges the ladder the same way. Cross-references and `series.ts` are renumbered once, first.
Then the posts go in **waves of two**: one Sonnet owner per post, one fresh Sonnet reviewer per post, on the integration
branch `feat/arch-ladder`. The whole series reaches `main` as one PR.

**Tech Stack:** Astro 7 MDX posts (`<En>` / `<Vi>` halves), quiz JSON in `src/data/quiz/<slug>/set-0N.json`,
`node:test`, Node scripts run directly as `.ts`.

**Spec:** `docs/superpowers/specs/2026-12-14-arch-series-ladder-rewrite-design.md` (read it; this plan does not repeat the
chapter shape, ladder table or decisions). **Model post:** `src/content/blog/arch-big-picture.mdx` (pilot, done).

## Global Constraints

- Slugs and URLs do not change. No shared MDX component is edited (`SwaSeriesMap` was updated in the pilot). Colours from CSS tokens.
- At most **2 posts in parallel** (Khang, 2026-12-14). Subagents use model `sonnet`.
- Section headings are numbered topics, not questions. First sentence of a section ties it to the previous one.
- Interview line markup, English sentence in both halves: EN `> **Say it in an interview:** ...`, VI `> **Điểm cần nhớ khi phỏng vấn:** ...`.
- End block: `## Remember this` / `## Cần nhớ` as a numbered list of 5–8 one-line points (no table), then
  `## Asked in interviews` / `## Câu hỏi phỏng vấn` with the existing 5 `<InterviewQ>`. "Check yourself / Tự ôn", `<Concepts>`
  boxes and the TL;DR callout are removed, with their now-unused imports.
- Keep every figure, demo, real case, measured number and source. Link text to other posts uses the new post numbers.
- No "prerequisites" or "next post" boxes. No comparison with other fields. No "illustrative / minh họa" labels.
- Text for newcomers: plain words first, then the term, short sentences. Vietnamese is written from the meaning, in plain tech-writing register.
- Length: cut 20–30% of today's prose words (baselines below); soft target, "nothing lost" and "a newcomer can follow" win.
- Quiz: 25 questions stay, ids and `level`/`kind` unchanged; update every `reread.anchor` to the numbered heading slug
  (for example `three-laws` becomes `2-three-laws`, the number being the section's number); reword a question only if it leaned on removed text.
- macOS: never `sed -i -E` (it creates `*-E` backup files); use Python or `sed -i ''`. Never `git add -A` outside your own post and quiz folder.
- Agents cannot view images; a human checks figures. Re-run any code or demo model whose output the text states.
- Commit messages in English, trailer `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; CHANGELOG in Vietnamese. gh as FluteInTheRain: `GH_TOKEN=$(gh auth token -u FluteInTheRain) gh ...`.
- Gate after each task: `npm run build` and `node --test 'src/**/*.test.ts' 'scripts/**/*.test.ts'` clean.

Baseline prose words (2026-12-14, EN+VI): 1 big-picture 7,076 (pilot now 5,653) · 2 thinking 6,968 · 3 modularity 6,924 ·
4 characteristics 7,022 · 5 quantum 7,012 · 6 components 6,948 · 7 fitness 7,347 · 8 monolith-or-distributed 6,777 ·
9 layered 7,191 · 10 pipeline 7,468 · 11 service-based 6,513 · 12 event-driven 7,590 · 13 space-based 6,837 ·
14 soa 6,974 · 15 choosing 6,941 · 16 adrs 7,927 · 17 risk 8,140 · 18 c4 7,299 · 19 teams 7,142 · 20 intersections 7,010 · 21 summary 6,787.

## Review Focus

- **Numbered headings break quiz `reread.anchor`.** Pinned by `quiz.test.ts` ("reread anchor ... is not a heading of the post") and the owner's anchor step in each post task.
- **A post's "Rests on" hypothesis is wrong** (it really needs a later concept). The owner reports it in its summary instead of reordering silently; Khang decides.
- **A real case, number or figure lost while cutting.** The reviewer compares the new post with the version at the wave's start commit (`git show <start-commit>:src/content/blog/arch-<slug>.mdx`) and lists every case, number and figure.
- **VI half drifts from EN.** Pinned by `parity()` in the checker (same headings, same interview lines, same 5 `<InterviewQ>`).
- **A quiz answer the shortened text no longer supports.** The owner reads all 25 questions and the reviewer re-reads them.

---

### Task 1: Ladder checker and completed ledger

**Files:**
- Create: `scripts/arch/ladder.ts`, `scripts/arch/ladder.test.ts`
- Modify: `docs/superpowers/specs/2026-12-14-arch-series-ladder-rewrite-design.md` (ledger table)

**Interfaces:**
- Produces (used by every post task):
  - `ORDER: string[]` the 21 slugs without the `arch-` prefix, index 0 = post 1.
  - `interface LedgerEntry { term: string; pattern: RegExp; owner: number }` and `LEDGER: LedgerEntry[]` (owner = new post number): connascence/cohesion/coupling 3; characteristics words (scalability, availability, elasticity) 4; quantum 5; component 6; fitness function 7; technical/domain partitioning 8; mediator 9; broker, choreography, orchestration 12; bounded context, sidecar, saga 14; ADR 16; risk storming 17; C4 18.
  - `earlyUses(mdx: string, postNumber: number, ledger?: LedgerEntry[]): { term: string; line: number; text: string }[]` scans only the EN half before `## Remember this`, returns uses of terms whose `owner > postNumber`.
  - `parity(mdx: string): string[]` returns problems (empty = ok): differing number of `## ` headings between `<En>` and `<Vi>`, differing numbering, differing count of interview-line blockquotes, `<InterviewQ` count not 5 in each half.
  - CLI: `node scripts/arch/ladder.ts <slug> | --all` prints early uses and parity problems; exit 0 always, exit 1 with `--strict` when any parity problem exists.

- [ ] **Step 0: Integration branch.** In the pilot worktree rename the branch: `git branch -m feat/arch-ladder-pilot feat/arch-ladder`. Every later worktree is cut from `feat/arch-ladder`.
- [ ] **Step 1: Write failing tests in `scripts/arch/ladder.test.ts`**
  - `ORDER has 21 slugs and every src/content/blog/arch-<slug>.mdx exists`.
  - `earlyUses finds "fitness function" in post 3 text` and `finds nothing for the same text at post 7`.
  - `earlyUses ignores text after "## Remember this" and the <Vi> half`.
  - `parity reports a Vi half with one heading fewer`; `parity is empty for arch-big-picture` (the pilot passes).
- [ ] **Step 2: Run** `node --test scripts/arch/ladder.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement `scripts/arch/ladder.ts`** with the interfaces above. Reuse the `<En>`/`<Vi>` block regex idea from `scripts/go/prose-words.ts`; do not import from the Go folder.
- [ ] **Step 4: Run the tests.** Expected: PASS.
- [ ] **Step 5: Run `node scripts/arch/ladder.ts --all`**, paste the early uses that are real (not a plain clause) into the spec's ledger table as new rows, one row per concept with "Taught in / Used earlier / Change". Judge each hit by the spec's rule: fine as one plain clause, a break if the section's explanation depends on it.
- [ ] **Step 6: Commit** `scripts/arch/` and the spec: `git commit -m "feat: ladder checker and ledger for the architecture series"`.

### Task 2: Renumber cross-references and series order

**Files:**
- Modify: `src/data/series.ts` (the `softwareArchitecture` entry, ~lines 1720–1990), `src/content/blog/arch-*.mdx`, `src/data/quiz/arch-*/set-*.json`, `src/components/mdx/Swa*.astro`, `src/components/mdx/Swa*.tsx` if any

**Interfaces:**
- Consumes: the move old 5 → 7, old 6 → 5, old 7 → 6 (all other numbers unchanged).
- Produces: the site order and every "Post N" / "Bài N" text agree with the ladder table.

- [ ] **Step 1: In `series.ts`** move the `A.governance` part after `A.components` and keep `quantum` before `components`; set the governance part's `builds` to `[A.characteristics, A.components]` and check that `builds` of other parts do not point at a later part.
- [ ] **Step 2: List every text reference** with `grep -rnE "(Posts?|Bài) [0-9]" src/content/blog/arch-*.mdx src/data/quiz src/components/mdx src/data/series.ts`. For each reference to old 5, 6 or 7 (including ranges such as "Posts 5–7", "Posts 4, 5"), rewrite with the mapping; leave numbers that name other posts. Do it with a Python script that prints each change; no `sed -i -E`.
- [ ] **Step 3: Verify** by re-running the grep and checking each remaining 5/6/7 against the ladder table; run `npm run build` and `node --test`. Expected: clean, series page lists Fitness functions as post 7.
- [ ] **Step 4: Commit** `git commit -m "content: move fitness functions to post 7 and renumber cross-references"`.

### Tasks 3–12: The posts, two at a time

Each task is one wave of **two posts run in parallel** (two owners, two reviewers), then merged. Waves: 3 → posts 2, 3 ·
4 → posts 4, 5 · 5 → posts 6, 7 · 6 → posts 8, 9 · 7 → posts 10, 11 · 8 → posts 12, 13 · 9 → posts 14, 15 ·
10 → posts 16, 17 · 11 → posts 18, 19 · 12 → posts 20, 21. Slugs are in the spec's ladder table. Do not start a wave
before the previous one is merged and `npm run build` + `node --test` are clean on `feat/arch-ladder`.

**Files per post (owner may touch only these):** `src/content/blog/arch-<slug>.mdx`, `src/data/quiz/arch-<slug>/set-0*.json`.
If the post needs a shared file changed, the owner reports it instead.

**Interfaces:**
- Consumes: the model post `src/content/blog/arch-big-picture.mdx`, `scripts/arch/ladder.ts` (`earlyUses`, `parity`), the spec's ledger and chapter shape.
- Produces: the post in the chapter shape, its quiz anchors updated, a summary listing: baseline vs new prose words, any "Rests on" hypothesis that failed, any quiz question reworded.

**Owner procedure (one Sonnet agent per post; give it the post's slug, number, the spec and plan paths, and the model post):**

- [ ] **Step 1: Setup.** From the repo root: `git worktree add .claude/worktrees/arch-<NN> -b feat/arch-ladder-<NN> feat/arch-ladder`, then `ln -s <repo>/node_modules .claude/worktrees/arch-<NN>/node_modules`. Work only in that worktree with absolute paths.
- [ ] **Step 2: Read** the model post, the spec, the old post (both halves) and the 5 quiz sets. Run `node scripts/arch/ladder.ts <slug>` for early uses. Write down for yourself the post's root idea (one sentence) and the order of its ideas from simple to hard.
- [ ] **Step 3: Rewrite the EN half** in the chapter shape: opening (keep the hook, add the root-idea paragraph), numbered sections with link sentences, interview lines, numbered Remember list. Cut filler, long asides and repeated explanations; keep every figure, demo, case and number. Early uses that are real breaks become one plain clause or move to the owning post's wording as the ledger says.
- [ ] **Step 4: Rewrite the VI half** to match section for section, from the meaning, not word for word. Then `node scripts/arch/ladder.ts <slug> --strict`. Expected: no parity problems and no early use that needs more than one clause.
- [ ] **Step 5: Quiz.** Update every `reread.anchor` (and the English/Vietnamese label if the heading name changed) in `set-01.json` to `set-05.json`; read all 25 questions against the new text; reword only what leaned on removed text. Run `node --test 'src/**/*.test.ts'` and `npm run check:quiz-mix arch-<slug>` (Expected: all pass, "on target").
- [ ] **Step 6: Measure and build.** `node scripts/go/prose-words.ts src/content/blog/arch-<slug>.mdx`; `npm run build`. Report the word change; flag it if outside −20% to −30%.
- [ ] **Step 7: Commit** own files only: `git add src/content/blog/arch-<slug>.mdx src/data/quiz/arch-<slug> && git commit -m "content: arch post <N> as a chapter (ladder rewrite)"`.

**Reviewer procedure (separate fresh Sonnet agent per post, read-only except to report; give it the old and new post and the quiz):**

- [ ] **Step 8: Check four things only and report findings with line numbers:** (a) ladder: any section whose explanation needs a concept the ledger places in a later post; (b) nothing lost: every old heading topic, real case, measured number, figure and demo is in the new post; (c) EN/VI parity: same sections, same order, same figures; (d) quiz: for each of the 25 questions the marked answer is still supported by the new text, and every `reread.anchor` exists. No style review.
- [ ] **Step 9: Owner fixes** confirmed findings (one round only), re-runs Steps 4–6, amends nothing already merged.
- [ ] **Step 10: Merge** the two finished post branches into `feat/arch-ladder` one after the other (`git merge --no-ff feat/arch-ladder-<NN>`), remove the worktrees and branches, then run the gate (`npm run build`, `node --test`). Expected: clean.

### Task 13: Series polish, docs, spot check, PR

**Files:**
- Modify: `src/data/series.ts` (`softwareArchitecture` tagline, pitch, per-part `topic`/`hook`, act blurbs), `CHANGELOG.md`, `AGENTS.md` (line about the Architecture series), the spec (status)

**Interfaces:** Consumes: all 21 posts merged.

- [ ] **Step 1: Series text.** Update the pitch and any per-part `hook` that still describes the old order or "21 separate ideas"; keep `parts` order from Task 2. Re-run `node scripts/arch/ladder.ts --all --strict`. Expected: no parity problems; each remaining early use is one plain clause.
- [ ] **Step 2: Check "The map" in post 1** still matches the final order and acts; update the table if any post moved.
- [ ] **Step 3: Whole-series gate:** `npm run build`, `node --test 'src/**/*.test.ts' 'scripts/**/*.test.ts'`, `npm run check:quiz-mix` for all 21 slugs. Expected: clean.
- [ ] **Step 4: Browser spot check** (Claude in Chrome, local dev server) of posts 1, 7, 12 and 16: dark mode, 360 px width, no console errors, quiz "reread" links land on the right heading, series page and prev/next follow the new order. Report what was seen; do not claim more.
- [ ] **Step 5: `CHANGELOG.md`** entry in Vietnamese (done / who decided / what is open) and a one-line update to the Architecture line in `AGENTS.md`.
- [ ] **Step 6: Push and open one PR** into `main` (as FluteInTheRain). PR body lists: ladder table, the one reorder, word counts per post, any post flagged for length, any failed "Rests on" hypothesis. **Wait for Khang to merge.**
- [ ] **Step 7: After merge**, add the entry to `/Users/nguyennhatkhang/.claude/work-log/khang-work-log.md` (problem, solution, result, one CV line, no invented numbers) and save the KB note on the decision.
