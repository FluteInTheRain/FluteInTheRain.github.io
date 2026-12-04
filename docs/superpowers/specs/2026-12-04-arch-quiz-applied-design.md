# Software Architecture quizzes: applied situations instead of the post's cases (design)

Date: 2026-12-04. Branch: `feat/arch-quiz-applied` (worktree `../portfolio-arch-quiz`). Decided with Khang the same day.

## Why

Khang wants review quizzes that start from situations the reader meets at work, not ones that check the reader
remembers the post. UI/UX (9 posts) and DDIA (12 posts) were reworked on 2026-12-03. This spec does the same for the
Software Architecture series, posts 01 to 15 (the ones on `main`; matrix v2, domain `human`, 40 questions, 8 sets each).

A read-only audit of all 120 sets (`2026-12-04-arch-quiz-applied-audit.md`, one row per set) found the series much
worse than DDIA:

| Verdict | Sets | Meaning |
|---|---|---|
| CLEAN | 19 | Scenario is outside the post and the series; a reader who understood the ideas but forgot every story can answer. |
| PARTIAL | 48 | Fresh scenario, but 1 to 3 questions replay a post example, ask what "the post" / "the book" says, or need a name, number or story from the post. |
| REPLAY | 53 | The set is built on a series case: the three katas (Going, Going, Gone; Silicon Sandwiches; Going Green), a real case the post tells (Pokémon GO, Shopify 2019, Uber 2020, left-pad, Slack 2017, Netflix 2015, Unix pipes, Basecamp, China Railways, Segment, Prime Video, GitLab, Datadog), or a post example renamed (same trigger, same failure shape, same fix). |

The counts are low in a first context-only scan because from post 12 on the context reads "Four small situations" and
the case sits in each stem.

## Decisions (Khang, 2026-12-04)

1. **Scope: rewrite the 53 REPLAY sets, patch the 48 PARTIAL sets.** In a PARTIAL set only the flagged questions change
   and the scenario stays. CLEAN sets are not touched. About 265 + ~100 questions.
2. **"What the book says" counts as recall.** Stems that ask what the book / Richards and Ford / the authors advise,
   list, rank or name become questions about the scenario. A `remember` question may still ask a concept in plain words
   ("what makes two modules connascent by timing"), never what a source says about it.
3. **Pilot first:** post 02 `arch-thinking-like-an-architect` (7 REPLAY + 1 PARTIAL). Khang reads it on the dev server;
   his notes go into this spec before the other 14 posts.

## Scope

| # | Post | REPLAY (rewrite) | PARTIAL (patch) | CLEAN |
|---|---|---|---|---|
| 01 | `arch-big-picture` | 01 02 03 07 | 05 06 08 | 04 |
| 02 | `arch-thinking-like-an-architect` | 01 02 03 04 06 07 08 | 05 | |
| 03 | `arch-modularity-cohesion-coupling-connascence` | 03 05 06 07 08 | 01 04 | 02 |
| 04 | `arch-characteristics-defining-and-finding` | 03 05 08 | 01 02 04 07 | 06 |
| 05 | `arch-fitness-functions-governance` | 03 04 07 | 01 02 05 08 | 06 |
| 06 | `arch-quantum-scope` | 01 02 04 07 08 | 03 05 06 | |
| 07 | `arch-component-based-thinking` | 02 04 05 06 07 08 | 01 03 | |
| 08 | `arch-monolith-or-distributed` | 03 05 06 07 | 01 04 08 | 02 |
| 09 | `arch-layered-and-modular-monolith` | 01 02 04 07 | 03 05 08 | 06 |
| 10 | `arch-pipeline-and-microkernel` | 04 06 | 03 07 08 | 01 02 05 |
| 11 | `arch-service-based` | 05 06 | 01 02 07 08 | 03 04 |
| 12 | `arch-event-driven-broker-mediator` | 07 | 01 02 03 04 08 | 05 06 |
| 13 | `arch-space-based-load-spikes` | 08 | 02 03 07 | 01 04 05 06 |
| 14 | `arch-soa-and-microservices` | 01 06 08 | 02 03 05 | 04 07 |
| 15 | `arch-choosing-a-style-and-patterns` | 05 06 08 | 01 02 03 04 07 | |

`#` is the post's place in the series and the figure prefix `Saq<NN>`. Borderline calls from the audit (pipeline 04,
space-based 08, choosing 04) stay as listed; the authoring agent may argue a different call in its report.

### Out of scope

- The posts themselves, the quiz page UI, matrix definitions, CLEAN sets.
- Posts 16 to 21 (not on `main`: 16 to 18 in PR #103, 19 to 21 being written). Their quizzes follow these rules when
  written or before they publish; a follow-up audit runs once they are merged.
- Other series (Go, Backend, AI trading, Stocks): later, one series at a time.

## Rules

Same as the DDIA spec (`2026-12-03-ddia-quiz-applied-design.md`, "Rules for a rewritten set" and "Pilot notes"), with
these changes for this series:

**Slots are frozen.** Per question: `id`, `level`, `track`, `type`, `difficulty`, `kind` (v2) and answer count. Per set:
`id`. `npm run check:quiz-mix <slug>` must give the same result as on `main`.

**Outside the post and outside the series.** Banned as a scenario or inside a stem: the three katas under any name, any
real case told in *any* Software Architecture post (check `grep -il "<name>" src/content/blog/arch-*.mdx` in this
worktree, plus posts 16 to 21: `git show origin/feat/arch-posts-16-18:src/content/blog/<slug>.mdx` and the untracked
`../FluteInTheRain.github.io/src/content/blog/arch-{teams-negotiation-leadership,intersections-and-laws,summary}.mdx`),
and any worked example, demo or review question of the post renamed. The audit row lists the cases per post.

**A new scenario changes the trigger, the failure shape and the fix.** The quickest way, learnt on DDIA: pick a
situation where the post's own fix is the wrong answer, or where the principle points the other way.

**Two kinds of scenario**, author's choice per set:
- **A. A system the reader works on**, invented and concrete; every invented number is stated as an assumption in the
  sentence ("Suppose the queue holds 2,000 jobs…" / "Giả sử hàng đợi có 2.000 job…").
- **B. A real public engineering write-up or incident no Software Architecture post uses.** Every fact from a page the
  author opened; that URL is the `ref`. At most half of a post's rewritten sets are kind B.

**Human domain.** The series is `human`: the 20 `case` questions stay `case`, no AI-judging questions, and AI is not
mentioned in scenarios or stems.

**Wording.** No "the post / this post / this series / post N / the book / Richards and Ford / the authors" and no
"trong bài / theo bài / bài viết / series này / sách khuyên" in `context.text`, stems or options. Explanations may name
the principle and `reread.anchor` points at the post section that teaches it.

**Patching a PARTIAL set.** Replace only the flagged questions; the new question uses the set's existing scenario
(extend the context by a line if it needs a fact), keeps its slot, and must not repeat another question of the set.
A context line that says "from the post / this series / post 1" is reworded too.

**Variety.** The current sets lean hard on clinics, school timetables, online shops and ticket sites. A rewritten set
must not reuse a domain already used by another set of the same post (rewritten or kept), and should avoid those four
unless the post has none of them left.

Everything else as the existing quiz rules: correct option not visibly the longest (at most a third per language, and
the two keys of a multi are not the two longest), answer letters spread, each wrong option has a `whyWrong` naming a real
misconception, difficulty never drops inside a set, `verifiedBy` for computed values, VI written natively with the
post's VI terms, `context.text` in short lines with `• `, no "illustrative / minh họa", humanizer voice.

## Figures

A rewritten set whose questions carry `media` gets new `src/components/quiz/figures/Saq<NN><Name>.astro` (inline SVG,
CSS tokens, bilingual `tspan`, text 13+ in a ~600 viewBox, never prints the answer, `DiagramIcon` positioned by its
centre). A figure no longer referenced after the rewrite is deleted in the same commit. Patched questions keep or drop
their figure as the slot needs.

## Registration

When a post is done its slug goes into `QUIZ_APPLIED` with version `2`: the `mentionsPost` guard runs on its whole quiz
and readers get a fresh progress id (`<slug>--v2`). Readers lose saved answers on unchanged sets too; accepted on
UI/UX and DDIA.

## Process

1. Pilot post 02: one authoring agent, gates, one fact-review agent, screenshots. Khang reads it.
2. Rollout: the other 14 posts in waves of at most 7 authoring agents (one per post, own files only), then one
   fact-review agent per post.
3. Gates per post: slot check, post-reference check (EN + VI, including "the book"), `node scripts/quiz/validate.ts`,
   `npm run check:quiz-mix <slug>`, `node --test`, `npm run build`, screenshots of new figures (light EN, light VI,
   dark VI, one at 360px).
4. One PR for the branch; CHANGELOG entry.

## Pilot notes (2026-12-04)

Post 02 shipped as `fd0a5b7`: 7 sets rewritten (bike-share cache, Etsy's feed via boringtechnology.club, e-book
lending costs, vineyard irrigation, marathon results, game-studio build farm, airline roster cutover), set 05 patched.
Khang read it and approved without changes. What the fact review caught, now in the authoring brief:

- **Scenario and key must agree to the letter.** "A retry passes" in the context while the key computed 1/0.8 builds
  per merge; controllers "offline all week" that still sent reports; "loans start at 20,000" while the formula made
  month 1 = 25,000. State every assumption a computed key relies on, exactly.
- **Each `whyWrong` must answer its own option.** Two were swapped in one question.
- **Alt text prints as a visible caption.** An alt that lists every value gives away a computed answer; describe the
  figure's shape and axes instead.
- **VI must not add meaning.** Four VI options carried an extra clause the EN lacked.
- **A kind B `ref` only on questions the page supports.** A habit question carried the Etsy URL; "installs in
  minutes" and "monitoring, backups" were not on the page.
- **Spread long keys across sets.** The quiz-wide third held, but one set had the longest key in 3 of 5 questions.

## Revision (2026-12-04, Khang): 4 sets per quiz, recall moves into the post

Khang changed the plan after the pilot, before wave 1 ran (the 7 wave-1 agents were stopped before writing anything):

1. **Every Software Architecture quiz drops to 4 sets (20 questions)**, matrix v2 size 20 (`MATRIX_V2[20]`). Pick the
   best 4 per post: CLEAN sets first, then PARTIAL sets that can be patched, then write new ones to fill. Slots are no
   longer frozen against `main`: the 4 kept sets are renumbered `set-01`…`set-04` (question ids follow) and their
   `level` / `kind` / `track` are adjusted so `npm run check:quiz-mix <slug>` is on target. Figures used only by dropped
   sets are deleted. The `QUIZ_MATRIX` comment says `// 20 questions`.
2. **Each post ends with a three-part review block**, replacing "Key takeaways" and "Review questions" (EN and VI):
   - `## Remember this` / `## Cần nhớ`: a two-column table of the post's core terms, one line each, then a bold
     "Rules of thumb" / "Quy tắc ngón tay cái" list (the old takeaways).
   - `## Check yourself` / `## Tự ôn`: about 5 questions that may use the post's own cases and examples (this is where
     recall belongs now), each ending with a link to its section (`[Heading](#slug)`; VI headings keep their accents
     in the slug, e.g. `#hai-loại-câu-hỏi`).
   - `## Asked in interviews` / `## Câu hỏi phỏng vấn`: about 5 common interview questions on the post's topic, no
     source needed, each in `<InterviewQ q="…">` (VI: `label="Gợi ý trả lời"`) with a 3-bullet hint: what to say first,
     an example to give, the trade-off to name. No full model answers.
   `src/components/mdx/InterviewQ.astro` is a `<details>` element (works without JavaScript), styled in
   `src/styles/style.css` next to `.concepts` with tokens only.
3. Scope: Software Architecture first (posts 01 to 15 here; posts 16 to 21 adopt the same block and 4-set quiz when
   written). Other series follow later on their own branches.

Pilot v2 (post 02): kept rewritten sets 01, 02, 06, 08 as 01 to 04 (bike-share, Etsy feed, marathon, airline roster);
their slots match the 20-question targets exactly. Five figures deleted. The review block is written in EN and VI.

## Rollout notes (2026-12-04)

All 15 posts now have the 4-set quiz and the end-of-post block, one commit each. What the reviews caught, for the
next series:

- **Renamed post examples** were the most common finding (1 to 4 per post): a stem that copies a demo with new nouns,
  or numbers that match the post's demo (3,000 queued / 10 s lag). Read every stem against the post's demos.
- **Key/explanation drift after a reshuffle:** in one post 4 questions had `answer` on one option while `whyRight` and
  `whyWrong` explained another. The id-set test passes on this; only reading the option texts catches it. A word-overlap
  heuristic was tried and gave mostly false positives.
- **A partial review is not a review:** one first pass checked only the flagged items; the full pass later found an
  unstated assumption. Ask for all 20 questions and the end block every time.
- **Pre-assigned domain pools** kept seven parallel authors from picking the same scenarios.
- **Interview hints** went wrong in ways a quiz never does: "pin exact versions" for left-pad (the pinned version was the
  one removed), a saga undo order that refunds a card never charged, an example that retold a series case.
- Review agents renamed the VI "Quy tắc ngón tay cái" heading twice; the heading stays as specified.
