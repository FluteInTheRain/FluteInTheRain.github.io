# Software Architecture quizzes: 5 sets and system-map figures

**Goal.** Every Software Architecture quiz grows from 4 sets / 20 questions to 5 sets / 25. Each set opens with a
system map of its situation, and about 5 questions per quiz read their own figure, so roughly 10 of 25 questions
(~40%) are visual, up from 43 of 420 (10%) today. The 5-set size becomes the standard in the template spec for every
series reworked later.

**Decisions (Khang, 2026-12-04).** 5 sets as the standard for all series; figures mean quiz figures, not post-body
diagrams; one set map per set plus ~5 question figures; pilot one post first, then roll out.

## Architecture

- `src/data/quiz/matrix.ts`: add `MATRIX_V2[25]` = the 20-question table plus a fifth slot row
  `[U basic I, A predict X, N why X, N diagnose I multi, E why X]`. Targets: levels 3/5/7/6/4, kinds
  basic 5 why 6 predict 4 diagnose 6 whatif 4, multi 3, tracks interview 12 / second 13. `perTrack` becomes
  `tracks: { interview, second }` because 25 is odd.
- Existing sets 01–04 keep their slots; the new `set-05` takes row 5. `orderSets` still orders sets by difficulty.
- `src/utils/quiz.test.ts`: accept 20, 25 or 40 questions for v2; loop the slot-table test over `[40, 25, 20]`.
- `QUIZ_APPLIED` stays at version 2: the 20 old questions keep their ids, so readers keep their progress.
- Set maps: `context.media` (already rendered by `QuizSet.astro`) holds a `Saq<NN>Ctx<Name>.astro` figure: the
  company's parts as boxes, arrows labelled, `DiagramIcon` icons, CSS tokens only, EN/VI `tspan`s. A map shows the
  setup, never the fault or the answer; its alt describes shape only.
- Question figures: as today (`media` on the question), chosen for diagnose/predict questions that are clearer with a
  drawing. Top up to about 5 per quiz, counting figures already there.

## Global constraints

- All rules of `docs/superpowers/specs/2026-12-04-review-block-and-applied-quiz-template.md` hold: situations outside
  the post and series, no renamed post examples, answer matches `whyRight`/`whyWrong`, VI written natively, set
  domain not used by another set of the post, no "illustrative / minh họa".
- Figures: no hardcoded colours, light and dark both right, 13+ text in a ~600 viewBox, readable at 360px, no text
  overlap in VI.
- One commit per post; `npm run build` + `node --test` clean before each commit.

## Steps

- [x] 1. Matrix and tests: add `MATRIX_V2[25]`, update `quiz.test.ts`, `scripts/quiz/mix.ts` if needed; build + test.
- [x] 2. Spec and docs: template spec §2 (5 sets, set map + ~5 question figures), `AGENTS.md`,
      `.claude/skills/book-to-post/SKILL.md`, `style-guide.md`, `_TEMPLATE.md.txt` where they say 4 sets / 20.
- [x] 3. Pilot `arch-service-based`: write `set-05`, draw 5 set maps, top question figures up to ~5, full review,
      screenshots (EN light, VI dark, 360px). **Stop for Khang's review of the figure style.** Approved by Khang 2026-12-04 (commits 30bed3e, efac0c5, 0b89f78).
- [x] 4. Roll out the other 20 posts in waves of ≤7 (one author + one full reviewer per post, Sonnet), gate and commit
      per post, screenshot every new figure. Done 2026-12-11 on `feat/arch-quiz-5-sets-rollout` (one worktree and branch
      per post, merged into the rollout branch). Parallel authors picked the same set-05 domain three times, so later
      posts got a pre-assigned domain. Reviewers often found set-05 replaying the post's own example. Figures were
      checked by an automated SVG overflow scan (EN and VI) rather than per-figure screenshots.
- [x] 5. CHANGELOG, push, PR to `main`, wait for Khang to merge.

## Cost estimate

The 4 existing sets of each post stay. New work: 105 questions (one set per post), ~105 set maps and ~60 question
figures. Waves keep it to ≤7 parallel agents.

## Status and handover (2026-12-04)

- Done on branch `feat/arch-quiz-5-sets` (pushed): `MATRIX_V2[25]` (levels 3/4/7/6/5, kinds basic 4 why 6 predict 4
  diagnose 6 whatif 5, multi 3, interview 12 / second 13; row 5 is the hardest set so sets stay sorted easy to hard);
  tests and `scripts/quiz/mix.ts` accept 20/25/40; spec § 2, `AGENTS.md`, book-to-post skill say 5 sets;
  quiz page intro paragraph removed; set titles are plain names (no ": subtitle") for all 45 titled arch sets.
- Pilot `arch-service-based` (position 11): set-05 (city museum), 5 set maps, 5 question figures, `QUIZ_MATRIX` comment
  `// 25 questions`. Figure kit to copy for other posts: `Saq11Frame` (tokens + sr-only label), `Saq11Node` (box + 28px
  `DiagramIcon` + bold name, throws at build if a name is too long), `Saq11Edge` (one grey arrow style + optional label).
- Style choices Khang approved: boxes + icons + grey arrows; set map in the left column under the scenario. Open: the red
  word "error" in `Saq11PurchaseLog` may hint at the answer.
- **Next (step 4):** the other 20 posts in waves of ≤7, Sonnet. Per post: one author with
  `docs/superpowers/plans/tools-arch-quiz/brief-v4.md` (copies of gate.sh, review-fix.md and the check scripts sit beside it; the briefs mention a scratchpad `<tools>` folder, use this one) (slug, position NN, `Saq<NN>` prefix, domains to avoid = the post's 4 existing sets plus
  its series neighbours), then one full reviewer (all 25 questions, every figure, `review-fix.md` checks, answer vs
  `whyRight`/`whyWrong`). Then `gate.sh`, `QUIZ_MATRIX` comment `// 25 questions`, build + `node --test`, one commit per
  post, screenshots of the new figures (EN light, VI dark, 360px; `astro dev` because drafts 404 in preview).
  Posts 13-15 stay drafts. Then step 5: CHANGELOG, push, PR, wait for Khang to merge.
- Figure positions come from `src/data/series.ts` order (01 thinking-like-an-architect ... 21 summary).
