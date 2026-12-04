# Brief v4: add the 5th quiz set and system figures to one Software Architecture post

Repo/worktree: `/Users/nguyennhatkhang/Downloads/learning/FluteInTheRain.github.io`, branch `feat/arch-quiz-5-sets` (do not switch branches; do not stage or commit).
Plan: `docs/superpowers/plans/2026-12-04-arch-quiz-5-sets-and-figures.md`. Binding spec:
`docs/superpowers/specs/2026-12-04-review-block-and-applied-quiz-template.md` (§ 2 incl. the Figures bullet).
Tools: `/private/tmp/claude-502/-Users-nguyennhatkhang-Downloads-learning-FluteInTheRain-github-io/498e0b60-84d1-4185-a60b-78916711a07c/scratchpad/tools/`
(`gate.sh`, `mp.ts`, `longest.py`, `anchors.mjs`, `review-fix.md`: read `review-fix.md` for the checks; ignore its worktree path and use this repo).

## Your job (one post: slug `<SLUG>`, series position `<NN>`, figure prefix `Saq<NN>`)

1. Read the post EN (`src/content/blog/<SLUG>.mdx`), its 4 sets `src/data/quiz/<SLUG>/set-01..04.json`, and one good figure
   (`src/components/quiz/figures/Saq21SharedBerths.astro`, `Saq18Mixed.astro` and the `Saq<NN>Frame.astro` of your post if present).
2. **set-05.json**: new set, id `set-05`, slots = row 5 of `MATRIX_V2[25]` in `src/data/quiz/matrix.ts`
   (apply/predict/case, analyze/diagnose/interview, analyze/why/case, evaluate/whatif/case, evaluate/why/interview multi).
   A 5th domain no other set of the post uses (and no other post of the series), situation outside the post and the series,
   same quality rules as the other sets (key not visibly longest, `verifiedBy` for computed values, whyWrong per option names
   a real misconception, EN/VI native, `context.text` in short lines with `• `, no "illustrative / minh họa", no AI mention
   in `human` posts). Mirror the JSON shape of set-04.
3. **Set maps**: for each of the 5 sets, add `context.media` = `[{ "kind": "figure", "component": "Saq<NN>Ctx<Name>", "alt": {en, vi} }]`
   (same media shape as question figures). A map draws the company's setup from the set's context: boxes, labelled arrows,
   `DiagramIcon` icons (only from `src/data/diagram-icons.ts`), a title. It must show only what the context text states: no
   fault, no answer, no numbers the questions ask for. `alt` describes shape only (it prints as a caption).
   If a set's scenario is not about parts that talk to each other (people, process), draw a table/timeline/chart instead.
4. **Question figures**: count the figures the quiz already has on questions. Top up to about 5 across the quiz (set maps do not
   count) by adding `media` to diagnose/predict/analyze questions that are clearer with a drawing (a topology to spot a fault
   in, a flow to trace, a chart to read). The drawing must not give the answer and must agree with the text. Do not change a
   question's meaning unless the figure needs the stem to say something new (then keep EN/VI parity).
5. Figures: Astro components `src/components/quiz/figures/Saq<NN><Name>.astro`, inline SVG, only CSS tokens
   (`var(--text)`, `var(--border)`, `var(--act-3)`...; copy the class/token usage from the reference figures), bilingual
   `<tspan data-lang-en>` / `<tspan data-lang-vi>`, text 13+ in a viewBox ~600 wide, never overlapping at VI length, braces as
   `&#123;`/`&#125;`. Reuse the post's `Saq<NN>Frame` if it exists, else copy the frame structure from a reference figure and name it
   `Saq<NN>Frame`. Run `grep -rn "<Name>" src` so every figure you create is referenced.
6. Only touch: `src/data/quiz/<SLUG>/`, `src/components/quiz/figures/Saq<NN>*.astro`. Not the post, not `domains.ts`.
7. Update `QUIZ_MATRIX` comment: not your job (controller does it).

## Checks (all clean), then a short report

`WT=$PWD bash <tools>/gate.sh <SLUG> <NN>` (mp ok, on target = 25 questions OK, anchors ok, no MISSING/UNUSED figure) and
`node --test src/utils/quiz.test.ts`. Then re-read every question of set-05 and every changed question: `answer` must be the
option `whyRight` explains and each `whyWrong[x]` must discuss option x. Report in under 15 lines: set-05 domain and
situation, figures created (name, what it shows), questions given a figure, anything unsure.

8. Set `title` is a plain name of the situation (e.g. "A city museum", "Một chuỗi nha khoa"): no ": subtitle", no clue about the topic.
