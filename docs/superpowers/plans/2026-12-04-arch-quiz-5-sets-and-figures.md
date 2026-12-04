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

- [ ] 1. Matrix and tests: add `MATRIX_V2[25]`, update `quiz.test.ts`, `scripts/quiz/mix.ts` if needed; build + test.
- [ ] 2. Spec and docs: template spec §2 (5 sets, set map + ~5 question figures), `AGENTS.md`,
      `.claude/skills/book-to-post/SKILL.md`, `style-guide.md`, `_TEMPLATE.md.txt` where they say 4 sets / 20.
- [ ] 3. Pilot `arch-service-based`: write `set-05`, draw 5 set maps, top question figures up to ~5, full review,
      screenshots (EN light, VI dark, 360px). **Stop for Khang's review of the figure style.**
- [ ] 4. Roll out the other 20 posts in waves of ≤7 (one author + one full reviewer per post, Sonnet), gate and commit
      per post, screenshot every new figure.
- [ ] 5. CHANGELOG, push, PR to `main`, wait for Khang to merge.

## Cost estimate

The 4 existing sets of each post stay. New work: 105 questions (one set per post), ~105 set maps and ~60 question
figures. Waves keep it to ≤7 parallel agents.
