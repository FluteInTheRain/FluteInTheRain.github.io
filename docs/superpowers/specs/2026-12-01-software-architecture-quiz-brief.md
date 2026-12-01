# Quiz design and authoring brief: Software Architecture series

Date: 2026-12-01. Series spec: `docs/superpowers/specs/2026-12-01-software-architecture-series-design.md`.
Every post of the `software-architecture` series gets a review quiz when the post itself is written (not before).
One agent owns one post's quiz, working in `/Users/nguyennhatkhang/Downloads/learning/FluteInTheRain.github.io`, branch `feat/software-architecture-series`.

## Design (decided 2026-12-01)

| Decision | Choice | Why |
|---|---|---|
| Matrix | **v2** for every post (`QUIZ_MATRIX` entry `'v2'`) | New series; v2 is the rule for new series (AGENTS.md) |
| Domain | **`human`** for every post (`QUIZ_DOMAIN`); tracks `interview` + `case` | Changed 2026-12-01 by Khang: architecture is human judgement on trade-offs. The first draft (`code`, AI track) forced every second-track question into an "the AI says X" mould that real architecture questions never use. No AI anywhere in stems or options (the validator rejects it in a `human` quiz) |
| Size | Decided per post with the 5 criteria of the matrix spec (breadth, consequence, dependency, several things to judge, work relevance): 3+ true → 40, else 20 | Spec rule; a padded 40 is worse than a sharp 20 |
| `arch-big-picture` | **40 questions, 8 sets** | Re-scored 2026-12-01 on the revised post: breadth (2,428 English words > 2,000), dependency (all 20 posts build on it) and several things to judge hold = 3 → 40. First draft had 20; Khang chose 40 over the "an introduction is normally 20" note |
| Scenario source | The three katas first (Silicon Sandwiches, Going Green, Going, Going, Gone), as the post uses them; then the post's real-world case (e.g. Prime Video) | Same cast as the posts, so the quiz reviews the post instead of inventing new companies |
| Case track | A real situation judged with the post's skill: a real-world case the post tells (e.g. Prime Video), or a working day at one of the katas. A person's proposal, ADR, component list or diagram may contain the flaw; never an AI | Same as the stocks and UI/UX series |
| Question shapes | Modelled on how architecture is really asked in interviews and kata judging (research below). Every set mixes at least four of the six shapes; no shape repeats more than twice in a set; stems never start with the same template | Khang: "câu hỏi phải phù hợp, không rập khuôn" |

### The six question shapes

| Shape | What it asks | Example stem (intro post) | Fits kinds |
|---|---|---|---|
| **Name the cost** | A choice is made; which trade-off does it accept? Senior answers tie the cost to a stated requirement | "Silicon Sandwiches puts every shop's local promotions in one shared program. What does the company give up?" | why, predict |
| **Does it still hold?** | A follow-up changes one condition (traffic, team size, budget, timing); does the earlier choice still earn its cost? | "You put `Payment` behind a queue because many auctions end together. The site changes its rules: one auction ends at a time. Is the queue still worth it?" | whatif |
| **What drives the design?** | From requirements and constraints, which one actually shapes the architecture (vs a plain feature)? | "Which line in the Silicon Sandwiches brief should most change how the system is built?" | basic, why |
| **Why did it seem right then?** | Look back at a decision that later changed: why was it reasonable at the time, and what changed? | "Why could many small cloud functions have been a sensible first design for the Prime Video monitor?" | why, diagnose |
| **What's missing?** | Review a proposal, decision note or component list (written by a teammate) for the gap: missing cost, missing reason, missing check | "A teammate's decision note says what was chosen and how, but nothing else. What will the next person on the team miss?" | diagnose (multi fits) |
| **Head to head** | Two options under stated constraints; pick and say what is traded | "For a three-person team with one shop launching next month: one program or several services?" | predict, whatif |

Research behind the shapes (2026-12-01): interviewers weigh trade-off reasoning most and probe it with follow-ups that change a condition ([Educative](https://www.educative.io/blog/the-role-of-trade-offs-in-system-design-interview-answers), [Hello Interview](https://hellointerview.substack.com/p/what-your-system-design-interviewer), [Design Gurus](https://designgurus.substack.com/p/how-interviewers-evaluate-trade-offs)); "a decision that later proved wrong: why was it reasonable then" is a common onsite question ([Prachub](https://prachub.com/interview-questions/revisit-a-technical-decision-that-turned-out-wrong)); kata judges look at clarity of the narrative and what is missing ([2021 kata kick-off](https://tekiegirl.github.io/Archangels/assets/docs/2021-fall-kick-off.pdf)).
| Figures | **At least 8 figure questions in a 40-question quiz (4 in a 20), at least one per set** (Khang, 2026-12-01: the first quizzes had none, and architecture questions are naturally about a diagram). A figure question cannot be answered without looking at the drawing: a component/box-and-arrow diagram with a flaw, a dependency graph, quantum boundaries, a layer stack, a request timeline, a latency or load chart, a risk matrix. Use `type: "diagram"` (or `multi`/`scenario` with a figure in `media`); a set may also put a figure in `context.media`. Files: `src/components/quiz/figures/Saq<NN><Name>.astro`, `<NN>` = the 1-based post number (`01` = intro) | Same pattern as `Bq*`/`Gq*`; 20% visual keeps the quiz close to how architecture is discussed |

## Your files (create ONLY these)

- `src/data/quiz/<slug>/set-01.json` … (`set-04` for 20, `set-08` for 40).
- `src/components/quiz/figures/Saq<NN><Name>.astro` if a question needs to be seen.
- The lead adds the `domains.ts` entries; do not edit it. Do not commit.

## Read first

1. `AGENTS.md` (quiz rules; no "illustrative"/"minh họa" labels; invented numbers state the assumption in the sentence; `context.text` short lines, bullets `• `).
2. `docs/superpowers/specs/2026-11-26-quiz-matrix-v2.md`, `src/data/quiz/matrix.ts` (targets, slot tables, `typeHint`), `src/data/quiz/types.ts`.
3. The post `src/content/blog/<slug>.mdx` in full. Questions come from what the post teaches. `reread.anchor` is a real English heading slug of the post; `ref` is a post section name.
4. Book skill for facts the post relies on: `~/.agents/skills/fosa/` (chapter files, `style-ratings.md`). The quiz may only test what the post teaches; the book is for checking, not for new material.
5. Format examples: `src/data/quiz/what-is-a-stock-ownership-dividends/set-01.json` (v2, `human` domain, `case` track), `src/data/quiz/go-first-program-modules-packages/set-01.json` (v2, 20 questions), `src/components/quiz/figures/Bq*.astro` for figures. Case-track rules: `docs/superpowers/specs/2026-11-24-quiz-ai-track-by-domain.md`.

## Rules

- Mix per `MATRIX_V2[20|40]`: levels, kinds, tracks to one question either way; multi count; `kind` on every question; 5 questions per set, difficulty never decreasing inside a set; every set mixes at least three kinds.
- Single-answer: 4 options (3 only when no real third misconception exists); multi: 5 options, 2 answers. Wrong options are real misconceptions with `whyWrong`; correct option not visibly the longest; vary answer position; no "all/none of the above"; no letter references in explanations; no interviewer framing.
- **Test the idea, not the example (Khang, 2026-12-01).** Questions do not have to reuse the post's own examples. Most should move the post's rule to a new situation: another part of the same kata, a different kata, or a believable working day at another kind of company (a clinic booking app, a school timetable system, a small online shop). A reader who only memorised the post's example should not be able to answer; a reader who understood the rule should. Keep at most about a quarter of the questions on the post's exact examples (e.g. the Prime Video facts). New real-world cases from outside the post are allowed only with facts you can source (put the URL in `explain`); otherwise make it a plain scenario and state assumptions inside the sentence.
- **Drawing on the book (Khang, 2026-12-01).** The appendix "Discussion Questions" (`books/fosa/full_text.txt`, lines 20399–20760, gitignored) gives per-chapter questions: use them as seeds, rewritten in your own words and moved into a kata or new situation; never paste their wording. The book's figures show which kind of diagram fits an idea (see captions, or render the page per the KB note `book-pdf-figure-tables-read-as-images`): draw your own diagram of that kind with different content, data, labels and layout; never redraw a book figure.
- Readers include people in their first jobs: stems say the situation in plain words before using a term; a term the post defines may be used, a term it does not define may not.
- Never copy book sentences, figures or tables; paraphrase katas; never invent a company event or a real person's quote.
- Every string `{ "en", "vi" }`. **Vietnamese is written from the meaning in clear, normal tech-writing Vietnamese**: not a sentence-by-sentence mirror of the English, no forced slang, no calques (e.g. "luồng xử lý chính", not "đường nóng"). Keep English technical keywords the post keeps.
- Figures: inline SVG, CSS tokens only, light and dark, bilingual `<tspan data-lang-en>/<tspan data-lang-vi>`, readable at 360 px; the `alt` is printed as a caption, so it describes what is drawn, never the answer.

## Check before you report

- `node scripts/quiz/validate.ts src/data/quiz/<slug>/set-*.json` clean.
- `node scripts/quiz/mix.ts <slug>` says "on target".
- `node --test src/utils/quiz.test.ts` passes.

## Report (short)

Per set: title and topic. Final mix numbers. Figures and the question ids using them. Anything unverifiable, and any place the post looks wrong (do not edit the post).
