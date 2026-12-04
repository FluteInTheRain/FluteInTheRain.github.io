# Applied UI/UX quiz: rollout to the other 8 posts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the quizzes of the 8 remaining `refactoring-ui` posts the way the `spacing-is-a-system` pilot was rewritten (PR #104): situations outside the post, theory only in `remember` slots.

**Architecture:** Same data and checks as the pilot: JSON sets under `src/data/quiz/<slug>/`, `QUIZ_APPLIED` turns on the post-reference guard and moves progress to `quizProgressId(slug, 2)` = `<slug>--v2`. Before authoring, the guard is tightened against the false positives the pilot review found (UI quizzes talk about "the post title" and "thẻ bài viết") and `validateSet` gets a per-slug AI-mention allowance for `design-before-you-prompt`. Then 8 authoring agents run in parallel (one per post, same working tree, each owns only its files), 8 fact reviewers check them, the authors fix, the lead gates and commits per post.

**Tech Stack:** Astro 7, TypeScript under `node --test`, inline-SVG Astro figures, headless Chrome via `scripts/quiz/shot.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-03-uiux-quiz-applied-design.md` (brief: `docs/superpowers/specs/2026-12-03-uiux-quiz-applied-brief.md`, pilot plan: `docs/superpowers/plans/2026-12-03-uiux-quiz-applied-pilot.md`)

## Global Constraints

- Posts, sizes and figure prefixes (from `src/data/series.ts` order and `QUIZ_MATRIX` comments):

  | # | Slug | Questions | Sets | Kind A + B | Figure prefix |
  |---|---|---|---|---|---|
  | 01 | `design-before-you-prompt` | 20 | 4 | 3 + 1 | `Uxq01` |
  | 02 | `visual-hierarchy-rank-before-you-style` | 40 | 8 | 6 + 2 | `Uxq02` |
  | 04 | `typography-is-a-scale-not-a-slider` | 40 | 8 | 6 + 2 | `Uxq04` |
  | 05 | `color-is-a-palette-not-a-picker` | 40 | 8 | 6 + 2 | `Uxq05` |
  | 06 | `depth-is-light-not-drop-shadow` | 40 | 8 | 6 + 2 | `Uxq06` |
  | 07 | `images-need-containers-not-hope` | 40 | 8 | 6 + 2 | `Uxq07` |
  | 08 | `finishing-touches-that-make-ui-feel-real` | 20 | 4 | 3 + 1 | `Uxq08` |
  | 09 | `leveling-up-your-design-eye` | 20 | 4 | 3 + 1 | `Uxq09` |

- Theory questions only in `remember` slots (5 of 40, 3 of 20), asking a principle, never a story, number or name from the post.
- Every set opens with a situation outside the post; no post example, demo or figure reused as a scenario (the pilot's set 06 failed exactly this way).
- Kind B: facts only from pages the author opened; URL in `ref`; figure re-drawn, no screenshots or logos. Different products across posts where possible (the pilot used Atlassian spacing and Android window size classes; do not reuse those two).
- Domain `human`: no AI mention in stems/options, except `design-before-you-prompt` (Khang, 2026-12-03): its situations and stems may mention AI; questions still judge the reader's design decisions; `ai-review` / `ai-advice` stay banned.
- Matrix v2 mix enforced; correct option the longest in at most about a quarter of the questions; no option more than 10 characters longer than the longest other.
- Computed values: `verifiedBy` = `node scripts/quiz/verify/<slug>.js` plus its real output; the script lives in the repo.
- No "illustrative / minh họa"; every string `{ en, vi }`; `humanizer` run on reader-facing text.
- Each task ends with `npm run build` and `node --test` clean; commit messages end with the `Co-Authored-By` line.

## Review Focus

1. A UI quiz that legitimately says "the post title", "a blog post card" or "thẻ bài viết" must pass the guard; "the post says", "bài viết này", "bài này", "theo bài" must still fail. Pinned in Task 1.
2. `design-before-you-prompt` may mention AI; any other human post that mentions AI still fails. Pinned in Task 1.
3. Eight agents in one tree: an agent touching another post's files or a shared file (`domains.ts`, `quiz.ts`) silently breaks a neighbour. Covered by the file ownership rules in Task 2 and `git status` checks in Task 4.
4. A returning reader of any rewritten post sees a fresh quiz and the series page count starts at 0 for it. Covered by `quizProgressId` (tested in the pilot) once the slug is in `QUIZ_APPLIED` (Task 4 gate checks `data-progress="<slug>--v2"` in `dist`).
5. A kind B fact that its source does not show. Covered by the Task 3 fact reviewers re-opening every URL.

---

### Task 1: Tighten the guard and add the AI-mention allowance

**Files:**
- Modify: `src/utils/quiz.ts` (`POST_EN`, `POST_VI`, `validateSet` signature)
- Modify: `src/data/quiz/domains.ts` (new export)
- Modify: `scripts/quiz/validate.ts:26`, `src/utils/quiz.test.ts:248`
- Modify: `scripts/quiz/verify/spacing-is-a-system.js:8` (drop unused helper `f`)
- Modify: `docs/superpowers/specs/2026-12-03-uiux-quiz-applied-design.md` ("Saved progress": key is `quizProgressId`, `<slug>--v2`, also used by the progress Worker and series counts)
- Test: `src/utils/quiz.test.ts`

**Interfaces:**
- Produces: `QUIZ_AI_MENTION_OK: ReadonlySet<string>` in `domains.ts`, containing `'design-before-you-prompt'`.
- Produces: `validateSet(set, postAnchors, domain = 'code', allowThreeOptions = false, allowAiMention = false): string[]`; with `allowAiMention` the "mentions AI" check is skipped, every other human-domain check stays.

- [ ] **Step 1: Write the failing tests**

```ts
// extend the mentionsPost test lists
// must be true:  'The post says 16px', 'This post prefers a scale', 'Bài viết này cho rằng', 'Bài viết nói gì',
//                'Bài này cho rằng thang 4px là đủ', 'Theo bài, khoảng cách quyết định nhóm'
// must be false: 'The post title sits 8px above the excerpt', 'A blog post card has 12px padding',
//                'The post-launch review found 3 issues', 'Thẻ bài viết trên blog có padding 12px',
//                'Theo bài báo của Nielsen Norman Group', 'Một bài nói chuyện ở hội thảo',
//                'Trong bài toán này, thẻ rộng 320px'

test('allowAiMention lets a human post mention AI but keeps the other human-domain checks', () => {
  // take the human fixture used by the existing "mentions AI" test (quiz.test.ts:208)
  // validateSet(s, anchors(), 'human', false, true) has no /mentions AI/ problem
  // a question with type 'ai-review' still reports /judges AI output/ with allowAiMention = true
});

test('only design-before-you-prompt may mention AI', () => {
  assert.deepEqual([...QUIZ_AI_MENTION_OK], ['design-before-you-prompt']);
});
```

- [ ] **Step 2: Run** `node --test src/utils/quiz.test.ts`. Expected: FAIL (new false-positive cases match; `QUIZ_AI_MENTION_OK` not exported).

- [ ] **Step 3: Implement.**
  - `POST_EN`: match the post only as the thing that speaks or is read: `this (post|article)`, `in the (post|article)`, `the (post|article) (says|said|argues|recommends|prefers|shows|suggests|claims|explains)`. "the post title", "a blog post card", "post-launch" do not match.
  - `POST_VI`: keep `trong bài`, `theo bài` (not followed by ` báo`), `bài này`, `bài đã`, `bài đăng`, `bài khuyên`, `bài cho rằng`; replace bare `bài viết` with `bài viết (này|nói|khuyên|cho rằng)`; drop bare `bài nói` in favour of `bài nói (rằng|là)`; treat ` ` like a space before the `toán|tập|kiểm|học|thi` exclusion.
  - `validateSet`: new 5th parameter; wrap the `mentionsAi` check in `if (!allowAiMention)`.
  - Pass `QUIZ_AI_MENTION_OK.has(slug)` at `quiz.test.ts:248` and `scripts/quiz/validate.ts:26`.

- [ ] **Step 4: Run** `node --test` → all pass; `npm run build` → clean; `node scripts/quiz/verify/spacing-is-a-system.js` output unchanged.

- [ ] **Step 5: Commit** `feat: quiz guard ignores UI words like "post title", AI-mention allowance for design-before-you-prompt`.

---

### Task 2: Generalize the brief and launch the 8 authors

**Files:**
- Modify: `docs/superpowers/specs/2026-12-03-uiux-quiz-applied-brief.md`

- [ ] **Step 1: Generalize the brief** (keep everything the pilot proved; it is the agent's only context):
  - Parameters at the top: slug, size (20/40), sets, A+B split, figure prefix, verify script `scripts/quiz/verify/<slug>.js`.
  - "Banned as scenarios": the agent lists the post's own examples, stories, demos and figures itself after reading the post, and puts that list in its report.
  - "Principles to apply": the agent gets the anchor list with `node -e "import('./src/utils/quiz.ts').then(m=>console.log([...m.englishAnchors(require('fs').readFileSync('src/content/blog/<slug>.mdx','utf8'))].join(' ')))"` and covers every teaching section.
  - Lessons from the pilot review, as rules: mis-taps are motor as well as visual; don't call a difference "invisible" (say "hard to tell apart in use"); a stem must not restate the answer (pilot s06q1); a scenario line no question uses is cut; every context bullet earns its place.
  - Guard notes: which wordings fail and which pass (Task 1 lists).
  - AI rule: general ban, plus the `design-before-you-prompt` exception (the 20-question post on briefing an AI before it builds UI: situations may be "you are about to have a tool build X"; questions judge what the reader decides).
  - Kind B: do not reuse Atlassian spacing or Android window size classes; prefer a source that fits the post (type scale → Material 3 type scale or Apple HIG; colour → Radix, Tailwind or Primer palettes; depth → Material elevation; images → a CDN or design system image guidance).
  - Ownership: only `src/data/quiz/<slug>/set-*.json`, `src/components/quiz/figures/<prefix>*.astro`, `scripts/quiz/verify/<slug>.js`; never `domains.ts`; seven other agents write in the same tree.
  - Self-check of the guard with `mentionsPost` (the pilot's one-liner) since the slug is registered only after the author finishes.

- [ ] **Step 2: Commit** `docs: rollout brief for applied UI/UX quizzes`.

- [ ] **Step 3: Dispatch 8 authoring agents in one message** (model `sonnet`, background), one per row of the Global Constraints table, each given the brief path, its parameters and the KB note `~/Downloads/knowledge-personal/general/portfolio-uiux-quiz-applied-situations.md`.

---

### Task 3: Fact review and fixes, per post as authors finish

- [ ] **Step 1:** For each finished post, dispatch one fresh review agent with the pilot's review prompt (answers, `verifiedBy` re-run, every kind B URL re-opened, remember questions ask principles, no post story needed, EN = VI, figures do not leak answers, longest-correct count), adapted to the slug. It returns findings only.
- [ ] **Step 2:** Send each review's High and Medium findings, plus any Low that a reader would notice, back to that post's author agent to apply; it reruns its checks.

---

### Task 4: Register, gate and commit each post

- [ ] **Step 1:** Add the slug to `QUIZ_APPLIED` with value `2`.
- [ ] **Step 2: Gates** (per post):
  - `node scripts/quiz/validate.ts src/data/quiz/<slug>/set-*.json` → clean
  - `npm run check:quiz-mix <slug>` → "on target"
  - `node --test` → all pass (guard active for the slug)
  - `npm run build` → clean, and `dist/blog/<slug>/quiz/index.html` contains `data-progress="<slug>--v2"`
  - `git status --short` shows only that post's files plus `domains.ts`
- [ ] **Step 3:** Screenshots of every set with a figure: `node scripts/quiz/shot.mjs 4391 <slug> set-NN <scratchpad>/shots` (light EN, light VI, dark VI); read them; no clipped text, no answer leak.
- [ ] **Step 4: Commit** `content: applied-situation quiz for <slug>` (one commit per post).

---

### Task 5: Close out

- [ ] **Step 1:** CHANGELOG entry (VI): what changed, who decided, the per-post kind B sources, what is open.
- [ ] **Step 2:** Update the KB note `portfolio-uiux-quiz-applied-situations` (series done, progress id gotcha).
- [ ] **Step 3:** Whole-branch review, then push `feat/uiux-quiz-applied-rollout` and open the PR to `main`; wait for Khang to merge.
