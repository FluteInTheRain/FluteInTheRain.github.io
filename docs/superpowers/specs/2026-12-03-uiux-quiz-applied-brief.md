# Authoring brief: applied UI/UX quiz (one agent owns one post's quiz)

You rewrite the review quiz of one `refactoring-ui` post so it tests whether the reader can **use** what the post teaches
on screens and situations outside the post, not whether they remember the post. Working directory
`/Users/khang/Downloads/portfolio`, branch `feat/uiux-quiz-applied`. Design: `docs/superpowers/specs/2026-12-03-uiux-quiz-applied-design.md`
(read it first; it is the authority). Pilot post: `spacing-is-a-system` (40 questions, 8 sets, figure prefix `Uxq03`).

## Your files (touch ONLY these)

- Replace `src/data/quiz/<slug>/set-01.json` ... `set-08.json` (all new content; keep the file names and set ids).
- Create `src/components/quiz/figures/Uxq03<Name>.astro` for the new situations (about 4–6). Pick names that do not
  collide with the existing `Uxq03ArticleHeads`, `Uxq03BallotRows`, `Uxq03BulletLists`, `Uxq03FormGaps`, `Uxq03RowPairs`.
- Delete those five old figures if no new set uses them (check with `grep -rn "Uxq03" src/data/quiz`).

Do NOT edit anything else (not the post, `domains.ts`, `matrix.ts`, `quiz.ts`, tests, shared components). Do not commit,
stage, stash, checkout or reset. You may run `npm run build` once at the end.

## The core rule

The post is the theory. The quiz is practice.

- **Theory questions:** only the 5 `remember`-level questions. They ask a principle a practitioner must hold, in plain
  terms ("With no borders or backgrounds, what does the eye use to decide which items belong together?"). Never a number,
  name, date or story from the post ("How many voters…", "What did the ballot show…", "How many shades does the post
  recommend…"). They may sit inside the set's new situation.
- **Every other question** asks the reader to predict, diagnose, choose, or argue about the situation in front of them.
  A reader who understood the principles but forgot every story in the post must be able to answer.
- **Banned wording** in stems and `context.text` (a test enforces it, EN and VI): "the post / this post / the article",
  "trong bài / theo bài / bài viết / bài nói / bài khuyên / bài cho rằng". Do not ask what "the post prefers".
  Explanations may point back to the post through `reread` only.
- **Banned as scenarios:** the post's own examples. For spacing: the Palm Beach butterfly ballot, this blog's
  stylesheet and its commit counts, the GitHub login page, and any demo or figure from the post. Read the post to know
  them all.

## Situations: two kinds

**A. The reader's own work — 6 sets.** The reader is a developer building or reviewing UI. Examples of the *kind* of
situation (do not copy them, invent your own, each set a different kind of screen):
- a PM sends a screenshot of a checkout and says it "feels cramped";
- users keep tapping the wrong button in a mobile action sheet;
- a teammate's settings form uses 14, 18, 22, 26px gaps and the review is yours;
- you must pick between two mocks of a pricing table;
- a client wants a dashboard card "filled edge to edge" on a 1440px screen;
- a responsive sidebar that looks right at 1280px and wrong at 1920px.
Every number is concrete (px, rem, ratios) and invented numbers are stated as assumptions in the sentence
("Assume the card has 16px padding…" / "Giả sử thẻ có padding 16px…"). Never label anything "illustrative / minh họa".

**B. A real product or public design system — 2 sets.** A component or layout from a real product, or values from a
public design system (Material Design 3, Apple HIG, GitHub Primer, Shopify Polaris, Atlassian, IBM Carbon, Tailwind
CSS docs…). Rules:
- Use WebFetch / WebSearch and open the page. Every fact about the product (a spacing scale, a grid, a max width, a
  layout rule) must appear on a page you opened. Put that URL in the `ref` of every question that relies on it.
- The figure re-draws the relevant part in our style; no screenshots, no logos (product name in text is fine).
- The question still applies a principle ("Material's scale steps by 4dp/8dp… a teammate needs 20px here; what do you do?");
  it never asks the reader to recall the product's numbers from memory: give them in the scenario.
- If no source shows what you need, turn the set into kind A instead and say so in your report.

## Principles to apply (the post's sections; `reread.anchor` must be one of these slugs)

`the-ballot-that-grouped-the-wrong-things` (proximity decides grouping; space between groups > space within),
`start-with-too-much-space`, `a-scale-not-a-pixel-count`, `dont-fill-the-screen`, `grids-are-overrated`,
`relative-sizing-doesnt-scale`, `avoid-ambiguous-spacing`, `keep-ai-written-css-on-the-scale` (for this human-skill
quiz: the habit of checking values against a scale, with no mention of AI). Cover all of them across the 8 sets;
`ref` for kind A is the section name.

## Mix (unchanged, enforced)

Matrix v2, 40: levels remember 5 / understand 8 / apply 12 / analyze 9 / evaluate 6; kinds basic 7 / why 10 /
predict 7 / diagnose 9 / whatif 7; tracks `interview` 20 / `case` 20; 4 multi (5 options, 2 answers). Start from the
slot table in `src/data/quiz/matrix.ts`. Exactly 5 questions per set, difficulty never decreasing. Single-answer: 4
options (3 only when no real third wrong idea exists). The correct option is not visibly the longest (at most 10
characters longer than the longest other). Vary the answer position. No "all/none of the above". No letter references
like "(a)" in explanations. No interviewer framing ("An interviewer asks…"). Domain `human`: no mention of AI, LLM,
ChatGPT etc. in stems or options; no `ai-review` / `ai-advice` types.

## Writing

- Every string `{ "en", "vi" }`. VI written natively, not word for word; keep the post's own VI terms (read the VI half).
- `context.text`: short lines, one idea per line, `• ` bullets, open with the situation (who, what screen, what went wrong).
- Wrong options are mistakes people really make in that situation; each has a `whyWrong` naming the misconception.
- `whyRight` names the principle at work. `say` = one line the reader could say to a teammate or PM.
- Computed values (widths at a breakpoint, scale steps, ratios) need `verifiedBy`: the exact command you ran (node or
  python, in `/private/tmp/claude-501/-Users-khang-Downloads-portfolio/21383d4c-9aa2-4e89-b080-452ed8bc4083/scratchpad`)
  and its real output.
- When the JSON is done, invoke the `humanizer` skill on your stems, contexts and explanations (EN and VI) and apply
  what it finds without changing meaning.

## Figures

Pattern: `src/components/quiz/figures/Sbq08BandRuler.astro` and the old `Uxq03FormGaps.astro`; media reference
`{ "kind": "figure", "component": "<file name without .astro>", "alt": { en, vi } }`. Inline SVG, width 100%, viewBox
about 600 wide, text 13px+. Colours only from CSS tokens that exist in `src/styles/style.css`: `--bg`, `--bg-alt`,
`--card-bg`, `--text`, `--text-body`, `--text-muted`, `--text-faint`, `--border`, `--red`, `--red-tint-bg`, `--gold`,
`--gold-tint-bg`, `--act-0`…`--act-4` (`var(--accent)` does NOT exist). Light and dark both
correct. Bilingual labels via `<tspan data-lang-en>` / `<tspan data-lang-vi>`. Write `{`/`}` in SVG text as
`&#123;`/`&#125;`. A figure must not print or point at the answer; `alt` is neutral.

## Check before you report

- `node scripts/quiz/validate.ts src/data/quiz/<slug>/set-*.json` clean.
- `npm run check:quiz-mix <slug>` says "on target".
- `node --test` passes. Note: the lead adds the slug to `QUIZ_APPLIED` after you finish, which turns on the banned-wording
  test; self-check with
  `node -e "import('./src/utils/quiz.ts').then(m=>{for(const f of require('fs').readdirSync('src/data/quiz/<slug>').filter(x=>x.startsWith('set-'))){const s=require('./src/data/quiz/<slug>/'+f);for(const l of ['en','vi']){if(m.mentionsPost(s.context.text[l]))console.log(f,'context',l);for(const q of s.questions)if(m.mentionsPost(q.stem[l]))console.log(q.id,l)}}})"`
  (no output = clean).
- `npm run build` clean.
- Re-run every `verifiedBy` command and confirm the output matches.

## Report (short)

Table per set: id, title, kind (A/B), screen type, principles tested. Kind B: the URLs you opened and the exact facts
taken from each. Figures and the question ids using them. Final mix numbers. Anything you could not verify.

Background notes (clues, not truth): `~/Downloads/knowledge-personal/general/portfolio-blog-post-quiz-case-sets.md`,
`~/Downloads/knowledge-personal/general/portfolio-uiux-quiz-applied-situations.md`.
