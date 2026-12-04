# Template: end-of-post review block and 5-set applied quiz (all series)

Date: 2026-12-04. Decided by Khang after the Software Architecture rollout (PR #108, posts 01 to 15). This is the
standard for every new post and for every existing series when it is reworked. Worked example:
`src/content/blog/arch-thinking-like-an-architect.mdx` (end block) and `src/data/quiz/arch-thinking-like-an-architect/`.
Full history and lessons: `2026-12-04-arch-quiz-applied-design.md` (§ Revision, § Rollout notes).

## 1. The post ends with three sections (EN and VI)

They replace "Key takeaways" and "Review questions". Exact headings, in this order:

| EN | VI | Content |
|---|---|---|
| `## Remember this` | `## Cần nhớ` | A table `\| Idea \| In one line \|` / `\| Ý \| Một dòng \|` of the post's 6 to 9 core terms, one plain line each, agreeing with how the post defines them. Then `**Rules of thumb**` / `**Quy tắc ngón tay cái**` and a short list of the post's takeaways. |
| `## Check yourself` | `## Tự ôn` | About 5 questions that may use the post's own cases, examples and numbers (recall belongs here, not in the quiz). Each ends with a link to the section that answers it: `([Heading](#slug))`. VI links point at VI headings; slugs keep accents (`#hai-loại-câu-hỏi`). |
| `## Asked in interviews` | `## Câu hỏi phỏng vấn` | 5 questions an interviewer commonly asks on the topic (no sources, no company names), each `<InterviewQ q="…">` (VI: `<InterviewQ q="…" label="Gợi ý trả lời">`) with exactly 3 bullets: what to say first, an example to give, the trade-off or pitfall to name. Hints, not model answers. |

- Import: `import InterviewQ from '../../components/mdx/InterviewQ.astro';` (a `<details>`; works without JavaScript).
- Interview hints must be correct on their own: check every factual claim and every ordered procedure (a saga's undo
  order, what pinning a version protects against). Do not retell the post's case or kata as the hint's example.
- VI is written natively, not word for word. Keep the headings exactly as above.

## 2. The quiz: 5 sets, 25 questions, applied situations, with system maps

- Size (Khang, 2026-12-04: 4 → 5 sets): `MATRIX_V2[25]` (5 sets of 5). Mark the post `'v2', // 25 questions` in `QUIZ_MATRIX` and check with
  `npm run check:quiz-mix <slug>` ("on target"). This replaces the old "important posts get 40" rule.
- Every set starts from a situation the reader meets at work, outside the post and outside its series:
  - no case, worked example, demo or Check-yourself question of the post with new names (same trigger, same failure
    shape, same fix), no real case any post of the series tells, no series-wide running example (katas);
  - no question asks what the post, the book or its authors say; a `remember` question asks a concept in plain words;
  - numbers differ from the post's demos, so recall cannot answer a computed question;
  - the quickest route to a new scenario: one where the post's own fix is the wrong answer.
- Scenario kinds: A, invented and concrete, every invented number stated as an assumption in the sentence; B, a real
  public write-up no post of the series uses, every fact from the opened page, that URL as `ref`. At most half kind B.
- The 5 sets use 5 different domains, and avoid domains other posts of the series already use.
- Figures (Khang, 2026-12-04: architecture quizzes need system diagrams): every set whose scenario has parts that talk to
  each other opens with a **set map** in `context.media`, a `Saq<NN>Ctx<Name>.astro` drawing of the company's setup (boxes,
  labelled arrows, `DiagramIcon` icons). It shows the setup, never the fault or the answer; its `alt` describes shape only.
  On top of the maps, about 5 questions per quiz carry their own figure (spot the fault, predict the flow, read a chart),
  counting those already there: ~10 of 25 questions visual. Posts about people or process, not systems, may use a
  different visual (a table, a timeline, a chart) as the set map.
- A set's `title` is the plain name of the situation ("A city museum"), with no ": subtitle" and no hint of the topic. The quiz page has no intro paragraph.
- Domain rules stay: `code` posts keep the AI track, `human` posts use `case` and never mention AI
  (`2026-11-24-quiz-ai-track-by-domain.md`). Existing quiz rules stay (key not visibly the longest, letters spread,
  each `whyWrong` names a real misconception, difficulty never drops inside a set, `verifiedBy` for computed values,
  no "illustrative / minh họa", figure `alt` describes shape and axes because it prints as a caption).
- A reworked post goes into `QUIZ_APPLIED` (version 2), which turns on the `mentionsPost` guard and gives readers a
  fresh progress id `<slug>--v2`.

## 3. Checks before a post is committed

- `node scripts/quiz/validate.ts src/data/quiz/<slug>/set-*.json`, `npm run check:quiz-mix <slug>`, `node --test`,
  `npm run build`.
- Every `](#…)` link in the end block resolves to a heading id.
- No figure left unreferenced (a figure imported by another figure counts as used).
- A fact review of **all 25 questions and the whole end block**, never only flagged items. Read the option texts:
  `answer` must be the option `whyRight` explains and each `whyWrong[x]` must discuss option x. Reshuffling options can
  break this while the id test still passes.
- Screenshots of new or changed figures (light EN, dark VI) and of the end block at 1280 and 360 px.

## 4. Process for reworking a whole series

One branch per series cut from `main`, its own worktree. Audit first (per set: clean, partial, replay). Pilot one post,
Khang reads it. Then waves of at most 7 posts: one writer agent and one review-and-fix agent per post (Sonnet), each
writer given its own pool of domains so parallel writers do not collide, the controller gates and commits per post.
CHANGELOG entry and one PR per series.
