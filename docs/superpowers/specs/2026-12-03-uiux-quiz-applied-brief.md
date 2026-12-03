# Authoring brief: applied UI/UX quiz (one agent owns one post's quiz)

You rewrite the review quiz of one `refactoring-ui` post so it tests whether the reader can **use** what the post teaches
on screens and situations outside the post, not whether they remember the post. Working directory
`/Users/khang/Downloads/portfolio`, branch `feat/uiux-quiz-applied-rollout`. Design:
`docs/superpowers/specs/2026-12-03-uiux-quiz-applied-design.md` (read it first; it is the authority).

The pilot is done and merged: `spacing-is-a-system` (40 questions, 8 sets, figures `Uxq03*`, script
`scripts/quiz/verify/spacing-is-a-system.js`). Read two or three of its sets before you write: they show the voice,
the context format and the level of detail Khang approved.

## Your parameters (the lead gives you these)

- `<slug>`: the post, `src/content/blog/<slug>.mdx`
- size: 40 questions (8 sets) or 20 questions (4 sets)
- mix of situations: 6 A + 2 B (40) or 3 A + 1 B (20)
- figure prefix `<prefix>` (for example `Uxq05`)
- verify script `scripts/quiz/verify/<slug>.js`
- scratch folder: the path the lead gives you (keep temporary files there, not in the repo)

## Your files (touch ONLY these)

- Replace `src/data/quiz/<slug>/set-NN.json` (all new content; keep the file names and set ids).
- Create `src/components/quiz/figures/<prefix><Name>.astro` for the new situations (about 4–6 for a 40-question post,
  2–3 for a 20-question one). Names must not collide with the post's existing `<prefix>*` figures.
- Delete the post's old `<prefix>*` figures that no set uses any more (check with `grep -rn "<prefix>" src/data/quiz`).
- Create `scripts/quiz/verify/<slug>.js` if any question quotes a computed value (pattern: the pilot's script).

Seven other agents are writing the other posts in the same working tree at the same time. Do NOT edit anything else:
not the post, `src/data/quiz/domains.ts`, `matrix.ts`, `src/utils/quiz.ts`, tests, shared components, another post's
files. Do not commit, stage, stash, checkout, reset or run `git clean`. Do not run `npm run build` (eight builds at once
collide on `dist/`; the lead builds after you finish).

## The core rule

The post is the theory. The quiz is practice.

- **Theory questions:** only the `remember`-level questions (5 of 40, 3 of 20). They ask a principle a practitioner must
  hold, in plain terms ("With no borders or backgrounds, what does the eye use to decide which items belong together?").
  Never a number, name, date or story from the post. They may sit inside the set's new situation.
- **Every other question** asks the reader to predict, diagnose, choose, or argue about the situation in front of them.
  A reader who understood the principles but forgot every story in the post must be able to answer.
- **Banned as scenarios:** the post's own examples, stories, demos and figures, and the old quiz's scenarios. Read the
  post (EN and VI halves) and the current `set-*.json` before you write, list them all, and put that list in your report.
  The pilot's first set 06 failed by re-using the post's sidebar example under new numbers; that counts as re-use.

## Wording the guard checks

Once the lead registers your slug, a test rejects stems and `context.text` that refer to the post as a source. Self-check
(no output = clean):

```
node -e "import('./src/utils/quiz.ts').then(m=>{for(const f of require('fs').readdirSync('src/data/quiz/<slug>').filter(x=>x.startsWith('set-'))){const s=require('./src/data/quiz/<slug>/'+f);for(const l of ['en','vi']){if(m.mentionsPost(s.context.text[l]))console.log(f,'context',l);for(const q of s.questions)if(m.mentionsPost(q.stem[l]))console.log(q.id,l)}}})"
```

- Fails: "The post says…", "This post prefers…", "in the article", "Bài viết này cho rằng…", "Bài viết nói gì",
  "Bài này…", "Theo bài, …", "trong bài", "bài khuyên".
- Passes (UI words are fine): "The post title sits 8px above the excerpt", "A blog post card has 12px padding",
  "post-launch review", "Thẻ bài viết trên blog có padding 12px", "Theo bài báo của Nielsen Norman Group",
  "một bài nói chuyện ở hội thảo", "Trong bài toán này…".
- Still caught although harmless, so reword: "this post card / this post title" (write "the card", "a post card"),
  "bài đăng" (write "bài viết trên mạng xã hội" or "tin đăng"), "thẻ bài này" (write "thẻ này").
- Do not ask what "the post prefers" even in words the guard misses. Explanations point back to the post through
  `reread` only.

## AI

Domain `human`: no mention of AI, LLM, ChatGPT, Copilot, "the model" etc. in stems or options, and no `ai-review` /
`ai-advice` types.

**Exception, `design-before-you-prompt` only** (Khang, 2026-12-03): that post is about deciding a design before you have
an AI tool build the UI, so its situations and stems may say "you are about to have a tool build X" or mention a prompt.
Every question still judges what the reader decides (what to settle first, what the brief is missing, which of two
briefs leads to a better screen), never the quality of an AI's output. `ai-review` / `ai-advice` stay banned there too.

## Situations: two kinds

**A. The reader's own work.** The reader is a developer building or reviewing UI. Examples of the *kind* of situation
(do not copy them; the pilot already used checkout, action sheet, form review, pricing card, settings card, invoice
table): a PM screenshot that "feels off", a user complaint, a teammate's PR to review, two mocks to choose between, a
client request to push back on. Every set a different kind of screen. Every number is concrete (px, rem, HSL, contrast
ratio, ms) and invented numbers are stated as assumptions in the sentence ("Assume the card has 16px padding…" /
"Giả sử thẻ có padding 16px…"). Never label anything "illustrative / minh họa".

**B. A real product or public design system.** Values or rules from a public design system or a real product's public
docs. Rules:
- Use WebFetch / WebSearch and open the page. Every fact (a scale, a palette step, an elevation level, an aspect ratio,
  a rule) must appear on a page you opened. Put that URL in the `ref` of every question that relies on it.
- The figure re-draws the relevant part in our style; no screenshots, no logos (product name in text is fine).
- The question applies a principle; it never asks the reader to recall the product's numbers: give them in the scenario.
- Do not reuse the pilot's sources (Atlassian spacing tokens, Android window size classes). Prefer a source that fits
  the post: type scale → Material 3 type scale or Apple HIG typography; colour → Radix Colors, Tailwind palette or
  Primer primitives; depth → Material 3 elevation or Carbon layering; images → a design system's image/aspect-ratio
  guidance or a CDN's resize docs; hierarchy → Polaris or Carbon button/emphasis guidance. Another public source is fine.
- If no source shows what you need, turn the set into kind A and say so in your report.

## Lessons from the pilot review (rules now)

- Mis-taps are motor as well as visual: small or crowded targets explain errors even when the layout looks clear.
- Do not call a difference "invisible"; say "hard to tell apart in use" when it is small but real.
- A stem must not restate or hint the answer (pilot s06q1 named the fix in the question).
- Every scenario line earns its place: a context bullet no question uses is cut.
- The correct option is the longest in at most about a quarter of the questions, and never more than 10 characters
  longer than the longest other option. Count with a script, EN and VI both; the VI half drifted longer in the pilot.
- Spread the correct position across a/b/c/d.

## Principles to apply

Get the post's section anchors:

```
node -e "import('./src/utils/quiz.ts').then(m=>console.log([...m.englishAnchors(require('fs').readFileSync('src/content/blog/<slug>.mdx','utf8'))].join(' ')))"
```

Every teaching section is tested somewhere across the sets; `reread.anchor` is one of these anchors; `ref` for kind A is
the section name.

## Mix (enforced)

Matrix v2. Start from the slot table in `src/data/quiz/matrix.ts` for your size; `npm run check:quiz-mix <slug>` must say
"on target". Exactly 5 questions per set, difficulty never decreasing. Single-answer: 4 options (3 only when no real third
wrong idea exists). Multi questions as the slot table says (5 options, 2 answers). No "all/none of the above". No letter
references like "(a)" in explanations. No interviewer framing ("An interviewer asks…").

## Writing

- Every string `{ "en", "vi" }`. VI written natively, not word for word; keep the post's own VI terms (read the VI half).
- `context.text`: short lines, one idea per line, `• ` bullets, open with the situation (who, what screen, what went wrong).
- Wrong options are mistakes people really make in that situation; each has a `whyWrong` naming the misconception.
- `whyRight` names the principle at work. `say` = one line the reader could say to a teammate or PM.
- Computed values (widths, scale steps, ratios, contrast) need `verifiedBy`: `node scripts/quiz/verify/<slug>.js` and the
  line of its real output that shows the value.
- When the JSON is done, invoke the `humanizer` skill on your stems, contexts and explanations (EN and VI) and apply what
  it finds without changing meaning.

## Figures

Pattern: the pilot's `Uxq03*.astro` figures. Media reference
`{ "kind": "figure", "component": "<file name without .astro>", "alt": { en, vi } }`. Inline SVG, width 100%, viewBox
about 600 wide, text 13px+. Colours only from CSS tokens that exist in `src/styles/style.css`: `--bg`, `--bg-alt`,
`--card-bg`, `--text`, `--text-body`, `--text-muted`, `--text-faint`, `--border`, `--red`, `--red-tint-bg`, `--gold`,
`--gold-tint-bg`, `--act-0`…`--act-4` (`var(--accent)` does NOT exist); a colour swatch that *is* the subject may use its
real value. Light and dark both correct. Bilingual labels via `<tspan data-lang-en>` / `<tspan data-lang-vi>`. Write
`{`/`}` in SVG text as `&#123;`/`&#125;`. A figure must not print or point at the answer; `alt` is neutral.

Look at your figures: a dev server runs on port 4391 (the lead started it; do not start another).
`node scripts/quiz/shot.mjs 4391 <slug> set-NN <scratch>/shots` writes light EN, light VI and dark VI PNGs; read them.

## Check before you report

- `node scripts/quiz/validate.ts src/data/quiz/<slug>/set-*.json` clean.
- `npm run check:quiz-mix <slug>` says "on target".
- `node --test src/utils/quiz.test.ts` passes (other posts may be mid-edit; if a failure names another post's files,
  ignore it and say so).
- The `mentionsPost` self-check prints nothing.
- `node scripts/quiz/verify/<slug>.js` output matches every `verifiedBy`.
- Screenshots of every set with a figure read: no clipped text, no answer leak, dark mode readable.
- `git status --short` shows only your files.

## Report (short, to the report file the lead names)

Table per set: id, title, kind (A/B), screen type, principles tested. Banned-scenario list. Kind B: the URLs you opened
and the exact facts taken from each. Figures and the question ids using them; old figures deleted. Final mix numbers and
longest-correct count (EN, VI). Anything you could not verify.

Background notes (clues, not truth): `~/Downloads/knowledge-personal/general/portfolio-blog-post-quiz-case-sets.md`,
`~/Downloads/knowledge-personal/general/portfolio-uiux-quiz-applied-situations.md`.
