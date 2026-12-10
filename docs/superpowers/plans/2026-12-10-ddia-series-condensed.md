# DDIA series condensed for interviews: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cut the 14 DDIA posts to about 60% of their prose (50% for posts 01, 13, 14), give each a memorise-ready end block, and turn 2 of each quiz's 8 sets into direct interview questions, keeping 40 questions.

**Architecture:** One small test/config change makes the 8-set quiz check accept a "DDIA interview" mix for opted-in posts. Then each post is reworked on its own branch by one owning agent: prose cut, end block, quiz sets 07–08 replaced, refs re-pointed, post opted in. Post 06 is the pilot that Khang reviews before the other 13.

**Tech Stack:** Astro 7 MDX, quiz JSON in `src/data/quiz/<slug>/set-NN.json`, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-10-ddia-series-condensed-design.md`

## Global Constraints

- Keep all 14 slugs and URLs; no redirects, no shared-component edits, no quiz UI changes.
- Prose target per post (EN + VI, `node scripts/go/prose-words.ts <post.mdx>`), ±10%: see the spec's Length table.
- No "Short answer." / "Trả lời ngắn." or any bold lead-in label.
- End block: `## Remember this` / `## Cần nhớ`, `## Check yourself` / `## Tự ôn`, `## Asked in interviews` / `## Câu hỏi phỏng vấn` (5 `<InterviewQ>`, 3 hints each); `Key takeaways` / `Review questions` / `Điểm rút ra` / `Câu hỏi ôn tập` removed. Model: `src/content/blog/arch-thinking-like-an-architect.mdx`.
- Quiz: 40 questions; sets 01–06 situation sets, sets 07–08 "Asked in interviews" sets, all `track: interview`, one-line `context.text` each.
- No quiz situation from the post or from the book DDIA. No stem cites the post.
- Tokens for colour, EN and VI both, works without JS, no chapter framing, no "illustrative" labels.
- Gate per task: `npm run build` and `node --test 'src/**/*.test.ts'` clean.
- Subagents: model `sonnet`.

## Review Focus

- A kept question whose `ref` names a heading the cut removed: the validator must flag it (it does, via `postAnchors`); owners re-point every ref.
- A cut that drops a concept the old quiz or old "Review questions" covered: owner lists old headings + old review questions and maps each to a kept section or a deliberate drop in the PR body.
- VI and EN halves cut unevenly (VI keeps a section EN dropped): reviewer compares `## ` headings EN vs VI (same count, same order).
- Interview-set questions that duplicate the 5 `<InterviewQ>` stems word for word: reviewer checks.
- Readers' saved progress pointing at replaced sets: bump `QUIZ_APPLIED[slug]` to 3 so progress starts fresh.

---

### Task 1: Quiz test accepts the DDIA interview mix

**Files:**
- Modify: `src/data/quiz/domains.ts` (add `QUIZ_DDIA_INTERVIEW`)
- Modify: `src/data/quiz/matrix.ts` (add `V1Targets`, `v1Targets`)
- Modify: `src/utils/quiz.test.ts` (8-set totals block ~312–331 uses `v1Targets`; new unit tests)

**Interfaces:**
- Produces: `export const QUIZ_DDIA_INTERVIEW: ReadonlySet<string>` (empty at first) in `domains.ts`.
- Produces in `matrix.ts`:
  `export interface V1Targets { levels: Record<Level, number>; tracks: Record<string, number>; multi: number; multiSets: string[] | null }`
  `export function v1Targets(domain: QuizDomain, ddiaInterview: boolean): V1Targets`
  - default (`ddiaInterview=false`): levels `{ remember: 3, understand: 7, apply: 14, analyze: 9, evaluate: 7 }`, tracks `{ interview: 20, case: 20 }` for `human` else `{ interview: 20, ai: 20 }`, multi 4, multiSets `['04','06','07','08']`.
  - `ddiaInterview=true`: levels `{ remember: 7, understand: 11, apply: 10, analyze: 7, evaluate: 5 }`, tracks `{ interview: 25, ai: 15 }`, multi 4, multiSets `null` (any).

- [ ] **Step 1: Write failing tests** in `quiz.test.ts`:
  - `v1Targets keeps the original mix for posts not opted in`: `v1Targets('code', false)` deep-equals the default above; `v1Targets('human', false).tracks` is `{ interview: 20, case: 20 }`.
  - `v1Targets gives the DDIA interview mix to opted-in posts`: `v1Targets('code', true)` deep-equals the interview values; level values sum to 40.
- [ ] **Step 2: Run** `node --test src/utils/quiz.test.ts` → FAIL (`v1Targets` not exported).
- [ ] **Step 3: Implement** `v1Targets` and `QUIZ_DDIA_INTERVIEW`; change the 8-set block to read `const t = v1Targets(domainOf(slug), QUIZ_DDIA_INTERVIEW.has(slug))` and assert levels, tracks, multi count, and `multiSets` only when non-null.
- [ ] **Step 4: Run** `node --test 'src/**/*.test.ts'` → all pass (same count + 2). `npm run build` → Complete.
- [ ] **Step 5: Commit** `test: let opted-in DDIA quizzes follow an interview mix`.

### Task 2: Pilot — post 06 `replication-when-copies-disagree`

Branch `feat/ddia-condensed-06-replication`, stacked on Task 1's branch (merge Task 1 first or together).

**Files:**
- Modify: `src/content/blog/replication-when-copies-disagree.mdx`
- Modify: `src/data/quiz/replication-when-copies-disagree/set-01.json` … `set-08.json`
- Modify: `src/data/quiz/domains.ts` (add slug to `QUIZ_DDIA_INTERVIEW`; `QUIZ_APPLIED[slug] = 3`)

**Interfaces:** consumes `QUIZ_DDIA_INTERVIEW` from Task 1.

- [ ] **Step 1: Inventory.** List the old `## ` headings (EN), the 6 old Review questions, and each quiz `topic`; map each to "kept in section X" or "dropped: reason". Goes into the PR body.
- [ ] **Step 2: Cut the prose** to ~8,900 words (now 14,413). Keep sections 1–8 as concepts (they are all interview topics: leader/follower, replica ≠ backup, failover, log formats, read-after-write / monotonic reads, multi-leader, quorums, concurrent writes / version vectors); one incident per idea; EN and VI cut in step.
  Run `node scripts/go/prose-words.ts src/content/blog/replication-when-copies-disagree.mdx --min 8000 --max 9800` → exit 0.
- [ ] **Step 3: End block** replacing Key takeaways / Review questions (EN + VI), per Global Constraints.
- [ ] **Step 4: Quiz.** Choose the 2 weakest sets among 01–08 (reason in PR body), drop them, renumber the kept 6 to set-01…06 (ids `s01q1`…), write set-07 and set-08 (5 direct interview questions each, `track: interview`, one-line context). Re-point every `ref` to a surviving heading. Re-check the kept situations against "not from the post or the book". Adjust levels / tracks / multi to the interview mix (swap `level` labels only where honest; otherwise rewrite the question).
- [ ] **Step 5: Opt in** the slug in `QUIZ_DDIA_INTERVIEW`, set `QUIZ_APPLIED[slug] = 3`.
- [ ] **Step 6: Verify.** `node --test 'src/**/*.test.ts'` → 0 fail; `npm run build` → Complete; `grep -c "Short answer\|Trả lời ngắn" <post>` → 0; EN and VI `## ` heading counts equal.
- [ ] **Step 7: Fact-only review** by a fresh agent: answers match `whyRight`/`whyWrong`, VI reads natively, no situation from post/book, no lost interview topic. Fix confirmed findings.
- [ ] **Step 8: Commit, push, open PR**; stop for Khang's review. His feedback freezes the shape for Task 3.

### Task 3: Remaining 13 posts (after the pilot is approved)

One branch per post `feat/ddia-condensed-<NN>-<short>` from `main` (after Tasks 1–2 merge), same steps as Task 2 with that post's target from the spec. Waves of at most 8 owning agents; each owner gets the spec, this plan, the pilot PR diff as the model, and its own post only. Posts 01, 13, 14 cut to ~50%. Posts 05 and 06 are not yet in `QUIZ_APPLIED`; add them at 3.

- [ ] Wave 1: 02, 03, 04, 05, 07, 08, 09, 10
- [ ] Wave 2: 01, 11, 12, 13, 14
- [ ] Each PR: gate green, inventory in PR body, fact-only review done.

### Task 4: Wrap-up

- [ ] `src/data/series.ts` DDIA tagline/pitch: change only phrases that state length, if any.
- [ ] `AGENTS.md`: note DDIA condensed + interview quiz sets; `CHANGELOG.md` entry (VI); work-log entry.
- [ ] Dark mode, 360px, no console errors on the 14 posts and quiz pages (browser check when available; say so if skipped).
