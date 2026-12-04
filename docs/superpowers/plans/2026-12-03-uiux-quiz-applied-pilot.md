# Applied UI/UX quiz: pilot (`spacing-is-a-system`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the 40-question quiz of `spacing-is-a-system` so every set opens with a situation outside the post, and add the small guards (post-reference check, fresh storage key) the other eight UI/UX posts will reuse.

**Architecture:** Quiz content stays JSON in `src/data/quiz/spacing-is-a-system/set-NN.json`, checked by `validateSet` and `node --test`. A new registry `QUIZ_APPLIED` in `src/data/quiz/domains.ts` (slug → content version) drives two things: a test that rejects "the post / trong bài" wording in stems and contexts, and a versioned `localStorage` key so returning readers start fresh. One authoring agent writes the 8 sets from a new brief; one review agent checks facts; Khang reads the result on the dev server.

**Tech Stack:** Astro 7, TypeScript run directly by `node --test`, inline-SVG Astro figures, headless Chrome via `scripts/quiz/shot.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-03-uiux-quiz-applied-design.md`

## Global Constraints

- Matrix v2, 40 questions = 8 sets × 5; levels remember 5 / understand 8 / apply 12 / analyze 9 / evaluate 6; kinds basic 7 / why 10 / predict 7 / diagnose 9 / whatif 7; 20 per track (`interview`, `case`); 4 multi (5 options, 2 answers). `npm run check:quiz-mix spacing-is-a-system` must say "on target".
- Theory slots = the 5 `remember`-level questions only; they ask a principle, never a story, number or name from the post.
- Situation mix: 6 sets kind A (reader's own work, invented numbers stated as assumptions in the sentence) + 2 sets kind B (real product or public design system, every fact from a source actually opened, that URL in `ref`; figure is a re-drawing, no screenshots or logos).
- No two sets use the same kind of screen.
- Domain `human`: no AI mention in stems/options, no `ai-review` / `ai-advice` types.
- No "illustrative / minh họa" labels; `context.text` in short lines, `• ` bullets.
- Every string `{ en, vi }`, VI written natively using the post's own VI terms; humanizer voice (run the `humanizer` skill on all reader-facing text before reporting).
- Figures: `src/components/quiz/figures/Uxq03<Name>.astro`, inline SVG, CSS tokens for chrome (`var(--act-3)` for accent; `var(--accent)` does not exist), bilingual `<tspan data-lang-en/vi>`, viewBox about 600 wide with text 13+, the figure never prints the answer, `{`/`}` in SVG text written as `&#123;`/`&#125;`.
- Do not edit the post, `matrix.ts`, other posts' quizzes or shared mdx components.
- Each task ends with `npm run build` and `node --test` clean, then one commit (message ends with the `Co-Authored-By` line).

## Review Focus

1. A reader who answered the old spacing quiz opens the new one: they must see a fresh quiz, not old answers graded against new questions. Pinned by `quizStorageKey` tests in Task 1.
2. Vietnamese everyday words that contain "bài" ("bài toán", "bài tập", "bài kiểm tra") must not trip the post-reference guard. Pinned in Task 1.
3. The guard must check VI as well as EN: a VI stem saying "bài khuyên" while EN is clean still fails. Pinned in Task 1.
4. A deleted old `Uxq03*` figure still referenced by some JSON breaks the build. Covered by Task 2 Step "delete unused figures" plus build.
5. A kind B fact that the source does not actually show (a made-up Material/Polaris value). Covered by the Task 3 fact review, which re-opens every kind B URL.

---

### Task 1: Applied-quiz registry, post-reference guard, versioned storage key

**Files:**
- Modify: `src/data/quiz/domains.ts` (new export after `QUIZ_MATRIX`)
- Modify: `src/utils/quiz.ts` (two new exports)
- Modify: `src/scripts/quiz.ts:11`
- Modify: `src/pages/blog/[id]/quiz.astro:32`
- Test: `src/utils/quiz.test.ts`

**Interfaces:**
- Produces: `QUIZ_APPLIED: Record<string, number>` in `domains.ts` (slug → content version, ≥ 2; starts empty in this task, Task 2 adds `'spacing-is-a-system': 2`).
- Produces: `mentionsPost(text: string): boolean` in `src/utils/quiz.ts`.
- Produces: `quizStorageKey(slug: string, version?: number): string` in `src/utils/quiz.ts`.

- [ ] **Step 1: Write the failing tests** in `src/utils/quiz.test.ts`

```ts
test('quizStorageKey keeps the old key for v1 and versions rewritten quizzes', () => {
  assert.equal(quizStorageKey('spacing-is-a-system'), 'quiz:spacing-is-a-system');
  assert.equal(quizStorageKey('spacing-is-a-system', 1), 'quiz:spacing-is-a-system');
  assert.equal(quizStorageKey('spacing-is-a-system', 2), 'quiz:spacing-is-a-system:v2');
});

test('mentionsPost catches references to the post in EN and VI, not everyday words', () => {
  for (const t of ['As the post says, spacing groups items', 'This post prefers 16px', 'In the article',
    'Theo bài, khoảng cách quyết định nhóm', 'Bài khuyên dùng thang', 'Trong bài, tác giả đo', 'Bài viết nói gì']) {
    assert.equal(mentionsPost(t), true, t);
  }
  for (const t of ['Trong bài toán này, thẻ rộng 320px', 'Làm bài tập về lưới', 'Một bài kiểm tra người dùng',
    'A blog post card has 12px padding', 'Post the form twice']) {
    assert.equal(mentionsPost(t), false, t);
  }
});

test('applied quizzes never point the reader back at the post in stems or scenarios', () => {
  // for each slug in QUIZ_APPLIED: every set's context.text.{en,vi} and every question's stem.{en,vi}
  // must give mentionsPost(...) === false; the failure message names slug, set id and question id
});
```

The third test reads the JSON the same way the existing per-folder tests in this file do.

- [ ] **Step 2: Run** `node --test src/utils/quiz.test.ts`. Expected: FAIL (`quizStorageKey` / `mentionsPost` not exported).

- [ ] **Step 3: Implement** in `src/utils/quiz.ts`:
  - `quizStorageKey(slug, version)` → `quiz:${slug}` when `version` is missing or ≤ 1, else `quiz:${slug}:v${version}`.
  - `mentionsPost(text)`: EN `/\b(the|this) post\b|\bthe article\b/i` ("a blog post" must not match); VI with `\p{L}` lookarounds instead of `\b`, phrases `trong bài`, `theo bài`, `bài viết`, `bài nói`, `bài khuyên`, `bài cho rằng`, with `bài` not followed by ` toán`, ` tập`, ` kiểm`, ` học`, ` thi`.
  - Add `export const QUIZ_APPLIED: Record<string, number> = {};` to `domains.ts` with a comment pointing to the spec.

- [ ] **Step 4: Wire the key.** `quiz.astro`: add `data-version={QUIZ_APPLIED[post.id] ?? 1}` on the `[data-quiz]` div. `src/scripts/quiz.ts:11`: `const key = quizStorageKey(slug, Number(root.dataset.version) || 1);`.

- [ ] **Step 5: Run** `node --test src/utils/quiz.test.ts` → all pass; `npm run build` → clean.

- [ ] **Step 6: Commit** `feat: applied-quiz registry, post-reference guard and versioned progress key`.

---

### Task 2: Author the pilot quiz (8 new sets + figures)

**Files:**
- Create: `docs/superpowers/specs/2026-12-03-uiux-quiz-applied-brief.md`
- Replace: `src/data/quiz/spacing-is-a-system/set-01.json` … `set-08.json`
- Create: `src/components/quiz/figures/Uxq03<Name>.astro` (about 4–6)
- Delete: old `Uxq03*.astro` figures no set uses any more (today: `Uxq03ArticleHeads`, `Uxq03BallotRows`, `Uxq03BulletLists`, `Uxq03FormGaps`, `Uxq03RowPairs`, unless reused)
- Modify: `src/data/quiz/domains.ts` (`QUIZ_APPLIED['spacing-is-a-system'] = 2`)

**Interfaces:**
- Consumes: `QUIZ_APPLIED`, `mentionsPost` (Task 1).

- [ ] **Step 1: Write the brief.** Start from `docs/superpowers/specs/2026-11-27-uiux-quiz-authoring-brief.md` (file rules, mix, figure rules, checks, report format) and replace its "Real cases first" and "Design questions must be about seeing" rules with the spec's Situations, Question rules and Anti-goals sections. Add: the eight principle areas of the post (headings `start-with-too-much-space`, `a-scale-not-a-pixel-count`, `dont-fill-the-screen`, `grids-are-overrated`, `relative-sizing-doesnt-scale`, `avoid-ambiguous-spacing`, `keep-ai-written-css-on-the-scale`, plus the grouping idea under the ballot section) as the theory to apply; the post's stories (Palm Beach ballot, this blog's stylesheet and its commit counts) are banned as scenarios. Fix the scratchpad path to this machine's. Ask the agent to invoke the `humanizer` skill on its text. Note the KB pointer `~/Downloads/knowledge-personal/general/portfolio-blog-post-quiz-case-sets.md`.

- [ ] **Step 2: Dispatch one authoring agent** (Sonnet) with the brief, owning only the files listed above. It reports per set: title, situation kind (A/B), screen type, principle tested; the kind B source URLs; the figures and the question ids that use them.

- [ ] **Step 3: Add** `'spacing-is-a-system': 2` to `QUIZ_APPLIED`.

- [ ] **Step 4: Gates.**
  - `node scripts/quiz/validate.ts src/data/quiz/spacing-is-a-system/set-*.json` → clean
  - `npm run check:quiz-mix spacing-is-a-system` → "on target"
  - `node --test` → all pass (includes the Task 1 guard on this post)
  - `grep -rn "Uxq03" src/data/quiz` lists only figures that exist; `npm run build` → clean
  - Count: 6 sets with no external `ref` URL, 2 sets whose questions cite an external URL.

- [ ] **Step 5: Commit** `content: applied-situation quiz for spacing-is-a-system (pilot)`.

---

### Task 3: Fact review and visual check

**Files:**
- Modify (fixes only): `src/data/quiz/spacing-is-a-system/set-*.json`, `src/components/quiz/figures/Uxq03*.astro`

- [ ] **Step 1: Dispatch one review agent** (fresh, not the author). It checks, per question: the marked answer is right and each wrong option is really wrong; any computed value matches a re-run of its `verifiedBy`; every kind B fact appears at its `ref` URL (re-open each); the 5 `remember` questions ask a principle, not a post detail; no other question needs the post's stories to answer. It returns findings, it does not edit.

- [ ] **Step 2: Fix** each confirmed finding in the JSON/figures; rerun the Task 2 gates.

- [ ] **Step 3: Screenshots.** `npx astro dev --port 4391` then `node scripts/quiz/shot.mjs 4391 spacing-is-a-system set-0N <scratchpad>/shots` for all 8 sets, plus `--questions` for sets that carry figures. Read the PNGs: light EN, light VI, dark VI correct; no text outside figure frames; nothing in a figure reveals an answer. Also one 360px check per figure (see KB note `chrome-headless-narrow-width-via-iframe`).

- [ ] **Step 4: Commit** `fix: review fixes for the spacing pilot quiz` (skip if nothing changed).

---

### Task 4: Khang's read, then PR

- [ ] **Step 1:** Start the dev server, give Khang `http://localhost:4321/blog/spacing-is-a-system/quiz/` and a one-table summary (set → situation, kind A/B, principle).
- [ ] **Step 2:** Apply his notes to the JSON and, where they are about taste, to the brief (they carry into the rollout).
- [ ] **Step 3:** CHANGELOG entry (VI, newest on top): what changed, who decided, what is open (rollout of the other 8 posts; the `design-before-you-prompt` AI allowance is part of the rollout plan, not this one).
- [ ] **Step 4:** Push `feat/uiux-quiz-applied`, open the PR to `main`, wait for Khang to merge.

## Out of scope (rollout plan, written after the pilot)

- The other 8 UI/UX quizzes, each added to `QUIZ_APPLIED`.
- Per-slug AI-mention allowance in `validateSet` for `design-before-you-prompt` (decided by Khang, spec Anti-goals).
