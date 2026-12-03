# DDIA applied quizzes: replace sets that replay the post Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the 30 DDIA quiz sets whose scenario is the post's own case, so every set tests applying the post to a situation outside it, and fix 5 stems/contexts in kept sets that point at the post.

**Architecture:** Content-only change to `src/data/quiz/<slug>/set-NN.json` plus new `Dq<NN>*` figures. Each rewritten question keeps its slot (`id`, `level`, `track`, `type`, `difficulty`, answer count), so v1 totals cannot move. A post goes into `QUIZ_APPLIED` (version 2) when done, which turns on the existing `mentionsPost` guard test and a fresh `localStorage` key. Pilot one post (`trade-offs`), Khang reads it, then the other 11 in parallel, one authoring agent per post.

**Tech Stack:** Astro 7, quiz JSON validated by `src/utils/quiz.ts`, `node --test`, inline-SVG Astro figures, `scripts/quiz/shot.mjs` (headless Chrome).

**Spec:** `docs/superpowers/specs/2026-12-03-ddia-quiz-applied-design.md` (the set list, the rules and the post's cases per set are there).

## Global Constraints

- Work in the worktree `/Users/khang/Downloads/portfolio-ddia-quiz` (another session uses `../portfolio` on `feat/uiux-quiz-applied`).
- Slot freeze: per question, `id`, `level`, `track`, `type`, `difficulty`, `answer.length` equal those on `main`.
- Scenario kinds: A (invented, numbers stated as assumptions in the sentence) or B (real public write-up not used by any DDIA post, every fact from a page opened, URL in `ref`); at most half of a post's rewritten sets are B.
- No "the post / trong bài / bài viết…" in stems or `context.text` (EN and VI); no post case, worked example, demo or figure as a scenario; `remember` asks a principle, never a story, number or product default.
- Domain `code`: `ai` track and types `ai-review` / `ai-advice` stay where the slot has them.
- Figures `src/components/quiz/figures/Dq<NN><Name>.astro`, `NN` = series position (01 trade-offs … 14 ethics); CSS tokens only, `var(--act-3)` for accent, bilingual `tspan`, text 13+ in a ~600 viewBox, never prints the answer, `&#123;`/`&#125;` for braces. The old figure of a rewritten set is deleted.
- Every string `{ en, vi }`, VI written natively with the post's VI terms; agents run the `humanizer` skill on their prose; no "illustrative / minh họa".
- Agents touch only their post's listed set files and their own figures; they do not commit, stage, stash or switch branches. Only the controller edits `domains.ts`, commits and runs the full build.
- Each task ends with `node --test` and `npm run build` clean, then one commit ending with the `Co-Authored-By` line.

## Review Focus

1. An agent "improves" a slot (turns an `apply` into `analyze`, a `multi` into `single`): totals drift silently because v1 has no mix check. Pinned by the slot-freeze check in Tasks 2 and 3.
2. A kind B scenario carries a fact its source does not show (a made-up lag, cost or date). Pinned by the fact-review agent re-opening every `ref` URL in Tasks 2 and 3.
3. The new scenario is the post's case renamed ("a note-taking app with 480 schemas" is still Notion). Pinned by the fact-review agent checking each scenario against the spec's case list and the post.
4. A social-network scenario says "the post" / "bài viết" for a user's post and fails the guard. Pinned by the guard test once the slug is registered (Tasks 1 to 3).
5. A deleted old figure is still referenced, or a new figure is unreadable in dark mode / at 360px. Pinned by `npm run build` and screenshots in Tasks 2 and 3.

---

### Task 1: Worktree setup and wording fixes in kept sets

**Files:**
- Modify: `src/data/quiz/consistency-consensus-linearizability-logical-clocks-raft/set-01.json` (s01q3 stem), `set-02.json` (s02q1 stem)
- Modify: `src/data/quiz/stream-processing-event-logs-cdc-windows-joins/set-06.json` (context)
- Modify: `src/data/quiz/data-models-and-query-languages/set-01.json` (context VI, s01q2 stem VI), `set-02.json` (context EN+VI)

**Interfaces:**
- Produces: `scratchpad/mp.ts <slug...>`, a script printing every stem/context where `mentionsPost` is true (used again in Tasks 2 and 3).
- Produces: `scratchpad/slots.ts <slug...>`, a script that compares each question's `id/level/track/type/difficulty/answer.length` with `git show main:<file>` and prints every mismatch.

- [ ] **Step 1:** `npm ci` in the worktree; `node --test` passes (expect the current count, 212+3).
- [ ] **Step 2:** Write `mp.ts` and `slots.ts` in the session scratchpad. Run `mp.ts` on the three slugs. Expected: hits for consistency s01q3, s02q1; stream set-06 ctx; data-models set-01 ctx VI, s01q2 VI, set-02 ctx EN/VI.
- [ ] **Step 3:** Reword those strings so they stand alone, meaning unchanged (spec § Wording fixes). Run `humanizer` on the new strings.
- [ ] **Step 4:** `mp.ts` on the three slugs prints nothing; `slots.ts` prints nothing; `node scripts/quiz/validate.ts` on the 5 files passes; `node --test` passes.
- [ ] **Step 5:** Commit `fix: DDIA quiz stems and scenarios that pointed at the post`.

### Task 2: Pilot, `trade-offs-in-data-systems-architecture` sets 03 to 08

**Files:**
- Modify: `src/data/quiz/trade-offs-in-data-systems-architecture/set-0{3..8}.json`
- Create: `src/components/quiz/figures/Dq01<Name>.astro` (one per set that has media)
- Delete: `SilentWalFill`, `RetainedWalClimb`, `RentOwnSteps`, `ServiceSprawl`, `FrameTripBill`, `KeyShredLedger` (`.astro`)
- Modify: `src/data/quiz/domains.ts` (`QUIZ_APPLIED`: `'trade-offs-in-data-systems-architecture': 2`)

**Interfaces:**
- Consumes: `mp.ts`, `slots.ts` from Task 1; `QUIZ_APPLIED` from the cherry-picked commit.

- [ ] **Step 1:** Dispatch one authoring agent (Sonnet) with: the spec path, the post slug, sets 03 to 08, figure prefix `Dq01`, the six figures to delete, the file boundary, and the instruction to read the whole post (EN and VI) first and list its cases. It reports per set: kind A/B, the situation in one line, source URLs.
- [ ] **Step 2:** `slots.ts trade-offs-…` prints nothing; `mp.ts` prints nothing; `validate.ts` on the 6 files passes. Fix or send back otherwise.
- [ ] **Step 3:** Dispatch one fact-review agent (fresh context): check every answer and `verifiedBy`; re-open every kind B URL and flag any fact not on the page; flag any scenario that is a post case renamed; flag any non-`remember` question answerable only by recalling the post. Apply fixes.
- [ ] **Step 4:** Add the slug to `QUIZ_APPLIED`. `node --test` passes (guard included). `npm run build` passes and `grep -rn "SilentWalFill\|RetainedWalClimb\|RentOwnSteps\|ServiceSprawl\|FrameTripBill\|KeyShredLedger" src` is empty.
- [ ] **Step 5:** `npx astro dev --port 4391`, then `node scripts/quiz/shot.mjs 4391 trade-offs-in-data-systems-architecture set-0N <scratch>/shots --questions` for sets 03 to 08; read the PNGs (light EN, light VI, dark VI); check one figure at 360px. Fix overflow or answer leaks.
- [ ] **Step 6:** Commit `content: applied-situation quiz sets for DDIA trade-offs (pilot)`.
- [ ] **Step 7:** Stop. Khang reads `/blog/trade-offs-in-data-systems-architecture/quiz/` on the dev server. Put his notes into the spec (new section "Pilot notes") before Task 3.

### Task 3: Rollout, the other 11 posts

**Files (per post, from the spec table):** its listed `set-NN.json`, new `Dq<NN>*.astro`, the old figures of those sets (deleted). Controller: `domains.ts`.

| Post | Sets | Old figures to delete |
|---|---|---|
| reliable (02) | 04 | FeedJoinLoad |
| data-models (03) | 06 | TaoObjectsAssociations |
| storage (04) | 03 08 | TombstoneChannel, SearchIndexes |
| sharding (07) | 01 06 07 | WorkspaceWall, StaleShardMap, SchemaMove |
| transactions (08) | 01 06 | OverdrawnTransfers, ConfirmRace |
| trouble (09) | 02 04 06 08 | Github43sFailover, ClockDriftSplit, GcPauseZombie, DstSeedReplay |
| consistency (10) | 08 | EtcdLeaseBarrier |
| batch (11) | 01 08 | PipeSortSpill, VeniceDualRead |
| stream (12) | 02 | HourlyPollGaps |
| unbundling (13) | 02 05 06 07 | UnfriendRaceLanes, RateLookupTimeline, LostReplyRetry, RequestIdTrail |
| ethics (14) | 02 04 07 | GroupErrorGap, FlaggedHonestClaims, PurposeCreepHops |

- [ ] **Step 1:** Dispatch 11 authoring agents in parallel (one message), same brief as Task 2 Step 1 plus the pilot notes, each with its row of the table.
- [ ] **Step 2:** For each post as it returns: `slots.ts`, `mp.ts`, `validate.ts` clean.
- [ ] **Step 3:** One fact-review agent per post, same checklist as Task 2 Step 3. Apply fixes.
- [ ] **Step 4:** Add all 11 slugs to `QUIZ_APPLIED` (version 2). `node --test` and `npm run build` pass; grep for each deleted figure name in `src` is empty.
- [ ] **Step 5:** Screenshots of every new set (`shot.mjs … --questions`), read them; one figure per post at 360px and dark.
- [ ] **Step 6:** Commit per post or per batch: `content: applied-situation quiz sets for DDIA <post>`.

### Task 4: CHANGELOG and PR

- [ ] **Step 1:** CHANGELOG entry (Vietnamese, newest on top): what changed (30 sets, 5 wording fixes, 12 posts registered), who decided (Khang: option A; AI: set list, kind B cap, slot freeze), checks run, what is not checked.
- [ ] **Step 2:** `node --test` + `npm run build` one last time; commit `docs: changelog for DDIA applied quizzes`.
- [ ] **Step 3:** Push, open a PR into `main` (description through `humanizer`), wait for Khang to merge. If `feat/uiux-quiz-applied` merges first, rebase: the cherry-picked infra commit drops out as already applied.
