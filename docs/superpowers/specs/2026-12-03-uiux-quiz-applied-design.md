# UI/UX quizzes: from recall to applied judgement (design)

Date: 2026-12-03. Branch: `feat/uiux-quiz-applied`. Decided with Khang in conversation the same day.

## Intent

The nine `refactoring-ui` quizzes (300 questions, 60 sets, matrix v2, domain `human`) mostly test whether the reader
remembers the post. Khang wants them to test whether the reader can **use** what the post teaches on screens and
situations they meet in real work.

Today's questions lean on the post in three ways (examples from `spacing-is-a-system` and `color-is-a-palette-not-a-picker`):

| Pattern | Example |
|---|---|
| Recalling a detail of the post | "How many shades does the post recommend?", "How many voters did the study in the post estimate…" |
| Set scenario = the post's own example | the Palm Beach ballot, this blog's stylesheet, "Mai" picking blues |
| Asking what the post prefers | "The post prefers label 3. Why?" |

Khang's rule (his words, paraphrased): use the post only for the theory a learner must hold; everything else puts that
theory to work in a situation outside the post.

## Goals

- Every set opens with a situation that is **not in the post**.
- Questions tied to the post exist only to check core theory (a principle, a definition, a rule of thumb a practitioner must
  know), and only in the `remember` / `basic` slots of matrix v2.
- A reader who understood the principles but forgot the post's stories can still answer every question.

## Non-goals

- The posts themselves do not change.
- Other `human` quizzes (stocks-basics) are not touched. Whether they follow later is Khang's call after this series.
- Matrix v2 (`src/data/quiz/matrix.ts`), the validator's existing rules and the quiz page UI do not change.

## Anti-goals (a failure even if `node --test` passes)

- A question that can only be answered by remembering a number, name or story from the post.
- A stem or scenario that says "the post says / the post prefers / in the post" ("bài nói / bài khuyên / trong bài").
- A made-up fact about a real product or company (a screen value, a redesign, a metric that the source does not show).
- AI-output questions or any mention of AI in stems and options (the `human` domain rule still holds), with one
  exception decided by Khang on 2026-12-03: `design-before-you-prompt` is about briefing an AI that builds UI, so its
  situations and stems may mention AI ("you are about to have a tool build a landing page; what do you settle first?").
  Its questions still judge the reader's design decisions, never the AI's output, and types `ai-review` / `ai-advice`
  stay banned. The validator gets a small per-slug allowance for the AI-mention check (stems/options) for that post only.

## Situations: two kinds, mixed (Khang chose the mix)

**A. The reader's own work.** The reader is a developer building or reviewing UI: a checkout page a PM calls cluttered,
a settings form users fill in wrong, a dashboard card a teammate built, two mocks to choose between, a bug report
("users miss the cancel link"). Any number is invented and says so in the sentence ("Assume the card has 12px padding…").
A situation is concrete: real px / rem / HSL / contrast values, or a drawn mock in a figure.

**B. A real product or public design system.** A screen or component from a real product, or values from a public
design system (Material Design, Apple HIG, GitHub Primer, Shopify Polaris, Atlassian, IBM Carbon, Tailwind, a well-known
app screen). Rules:
- Every fact about the product comes from a public source the author actually opened; the set's question `ref` is that URL.
- The figure is a re-drawing of the relevant part (no screenshots, no logos beyond the product name in text).
- If the source cannot be opened or does not show the value, the set becomes kind A.

**Mix per post:** 40-question post: 6 sets A + 2 sets B. 20-question post: 3 sets A + 1 set B.

## Question rules (on top of the existing brief and validator)

- **Theory slots** are the `remember`-level slots only (AI's call: matrix v2 has 5 in a 40-question quiz, 3 in a
  20-question one; the `understand`/`basic` slots in sets 2 and 5 of the slot table are applied questions like the rest). They ask the principle,
  not the post's wording or story. "When nothing else separates two groups, what does the eye use to group items?" is fine;
  "What did the post's ballot example show?" is not. They may still sit inside the set's new situation.
- **All other slots** ask the reader to predict, diagnose, choose or argue about the situation in front of them.
- Wrong options are mistakes people really make in that situation, each with a `whyWrong`.
- `explanation.whyRight` names the principle at work; `reread.anchor` still points to the post section that teaches it, so
  a reader who got it wrong knows where to go back.
- `ref`: the post section name for kind A, the source URL for kind B.
- Situations vary across a post: design from scratch, review someone's screen, fix a user complaint, choose between mocks,
  push back on a request ("the client wants everything bigger"). No two sets in a post use the same kind of screen.
- Everything else stays as in `docs/superpowers/specs/2026-11-27-uiux-quiz-authoring-brief.md`: matrix v2 mix, 5 questions
  per set, difficulty never drops, `verifiedBy` for computed values, bilingual strings written natively, short-line
  `context.text`, no "illustrative" labels, humanizer voice.

## Figures

New `Uxq<NN><Name>.astro` figures for the new situations, same rules as before (inline SVG, CSS tokens for chrome, a
swatch may use its real colour, bilingual `tspan`, readable at 360px, the figure must not print the answer). Old `Uxq*`
figures that no set uses any more are deleted in the same commit.

## Automatic check (AI's call)

A cheap guard in `src/utils/quiz.test.ts` (`mentionsPost` in `src/utils/quiz.ts`): for the slugs in `QUIZ_APPLIED`, stems
and `context.text` must not point the reader back at the post. The match is narrow so ordinary UI words pass ("the post
title", "a blog post card", "post-launch", "thẻ bài viết", "bài toán"). EN: `this post|article`, `in the post|article`,
`the post|article says|argues|recommends|...`. VI: `trong bài`, `theo bài` (not `theo bài báo`), `bài viết này|nói|khuyên|
cho rằng`, `bài nói rằng|là`, `bài này`, `bài đã`, `bài đăng`, and so on, minus `bài toán|tập|kiểm|học|thi`. Lookarounds on
`\p{L}` replace `\b` because `\b` does not treat Vietnamese letters like "ì" as word characters. It catches the wording,
not the intent; the human read of the pilot catches the rest.

## Saved progress (AI's call)

The quiz page stores answers in `localStorage` keyed by question id. The rewrite keeps ids `s01q1`…, so a returning
reader would see old answers marked against new questions. Fix: the progress key is `quizProgressId`, which gives
`<slug>--v2` for a rewritten post (version from `QUIZ_APPLIED`). The same id is used by the progress Worker and by the
series counts. Old keys are simply ignored.

## Approaches considered

1. **Rewrite everything, pilot one post first (chosen by Khang).** Rewrite `spacing-is-a-system` (40 questions, 8 sets);
   Khang reads it on the dev server and adjusts the taste; then the other 8 posts run in parallel, one agent per post,
   with the brief updated from what the pilot taught.
2. Rewrite all 9 at once. Fastest, but a wrong taste means redoing 300 questions.
3. Edit only the post-bound questions. Looks cheap, but most set scenarios *are* the post's examples, so nearly every set
   needs a new scenario anyway, and the result is patchy.

## Process

1. Pilot: one agent writes the 8 sets of `spacing-is-a-system` from a new brief
   (`docs/superpowers/specs/2026-12-03-uiux-quiz-applied-brief.md`, derived from this design), plus its figures.
2. A fact-only review agent checks: answers right, kind B facts match their sources, no post-recall outside theory slots.
3. Gates: `validate.ts`, `npm run check:quiz-mix spacing-is-a-system`, `node --test`, `npm run build`, screenshots of the
   figures (light/dark, 360px).
4. Khang reads the pilot. His notes go into the brief.
5. Rollout: the other 8 posts in parallel (5 × 40-question posts, 3 × 20-question posts), same gates, one PR or one
   PR per batch (builder's call).
6. CHANGELOG entry per merge.

## Left to the builder

- Exact situations and products for each set, within the rules above.
- Figure names and how many (roughly 4–6 per 40-question post, 2–3 per 20-question one).
- Whether the pilot and the rollout share one PR.
