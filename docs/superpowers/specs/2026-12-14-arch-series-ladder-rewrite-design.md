# Software Architecture series as a ladder: each post rests on the one before

Date: 2026-12-14. Status: **pilot (post 1) approved by Khang 2026-12-14; this document waits for Khang's review.**
Follows the shape of `2026-12-14-go-series-ladder-rewrite-design.md` (Go ladder). Everything in
`2026-12-01-software-architecture-series-design.md`, `2026-12-04-arch-quiz-applied-design.md` and the 5-set quiz standard
still holds unless this document changes it.

## Intent

Khang (2026-12-14): the Software Architecture series must be **systematic and logical**. Knowledge from an earlier post
is the base for the next one, concept after concept, so the reader climbs instead of reading 21 stand-alone essays.

What Khang asked for, in his words and answers (2026-12-14):

- **Rewrite = reorder, connect, fill gaps.** Put the posts in a logical order, link each to the one before, and add
  only what is missing. Not a new series.
- **Same chapter shape as the Go series** (he pointed at `go-first-program-modules-packages`): an opening paragraph that
  names the root idea, numbered sections that each start from the previous one, a one-sentence interview line per
  section, a numbered "Cần nhớ" list at the end, then "Câu hỏi phỏng vấn".
- **Delete the "Tự ôn / Check yourself" block**, keep "Câu hỏi phỏng vấn".
- **Shorter, plainer text, easy for a newcomer.**
- **Pilot on post 1 first** (done, approved). From now on **run at most 2 posts in parallel**.

## Goals

- Every post reads as one chapter: root idea first, each section's first sentence ties it to the previous section.
- Across the series **no concept is used before it is taught**. A concept is taught in exactly one post. Earlier posts
  either do not mention it or give it one plain clause.
- Each section ends with an interview line (English sentence, both halves).
- Each post ends with a numbered "Remember this / Cần nhớ" list and its 5 `<InterviewQ>`.
- A newcomer can follow the text: plain words first, the term second, short sentences.
- Nothing that carries meaning is lost: figures, demos, the real case, measured numbers, the kata thread.

## Non-goals

- New cases, new research, new demos or new figures. (A figure only if a new link between posts truly needs one.)
- Changing slugs, URLs, shared MDX components (except the figure `SwaSeriesMap`, already updated in the pilot), the quiz
  engine or the series page layout.
- Re-grading the quiz. The 25 questions per post stay; only anchors and any question that leaned on removed text change.
- Quoting the book's figures (public repo rule) or adding comparison with other fields.

## Anti-goals (a failure even if it builds)

- A post that is still 21 stand-alone essays with a sentence glued on top.
- A section whose explanation needs a concept the ladder teaches later.
- A real case, number or figure from today's post gone with nothing taking its place.
- EN and VI telling different stories or sections in a different order.
- A post made shorter by dropping the explanation a newcomer needs (shorter is for filler, not for the idea).
- "Prerequisites" or "next post" boxes (Khang rejected them for Go and the same rule applies).

## The ladder

Only one move: **Fitness functions go from post 5 to post 7**, after Quantum and Components. Evidence (2026-12-14, EN
half grep): the fitness-functions post uses "component" 7 times, with the book's auction components in its examples,
while Components is taught two posts later. Quantum becomes 5, Components 6. Posts 8–21 keep their numbers.

| New # | Slug | Root idea | Rests on |
|---|---|---|---|
| 1 | `arch-big-picture` | Architecture = decisions that are expensive to change (**done, pilot**) | root |
| 2 | `arch-thinking-like-an-architect` | An architect weighs options: breadth, trade-offs | 1 |
| 3 | `arch-modularity-cohesion-coupling-connascence` | Words for how parts depend on each other | 1 |
| 4 | `arch-characteristics-defining-and-finding` | What the system must be good at | 2, 3 |
| 5 | `arch-quantum-scope` (was 6) | Where one set of characteristics stops fitting | 3, 4 |
| 6 | `arch-component-based-thinking` (was 7) | The parts, found from who does what | 3, 5 |
| 7 | `arch-fitness-functions-governance` (was 5) | Automated checks on characteristics and components | 4, 6 |
| 8 | `arch-monolith-or-distributed` | The first split: one program or many | 5, 6 |
| 9 | `arch-layered-and-modular-monolith` | The two cheapest shapes | 6, 8 |
| 10 | `arch-pipeline-and-microkernel` | Two small shapes for one job each | 6, 9 |
| 11 | `arch-service-based` | A few big services, one database | 8, 9 |
| 12 | `arch-event-driven-broker-mediator` | Parts that react instead of being called | 8, 11 |
| 13 | `arch-space-based-load-spikes` | Take the database out of the hot path | 12 |
| 14 | `arch-soa-and-microservices` | Why reuse-everything failed, what owning your walls fixed | 11, 12 |
| 15 | `arch-choosing-a-style-and-patterns` | Compare all styles, choose | 8–14 |
| 16 | `arch-decisions-and-adrs` | Write down the why | 1, 2, 15 |
| 17 | `arch-risk-matrix-and-risk-storming` | Score the risks of a design | 15, 16 |
| 18 | `arch-diagramming-c4` | Draw the design at the right zoom | 6, 15 |
| 19 | `arch-teams-negotiation-leadership` | Steering and arguing | 16–18 |
| 20 | `arch-intersections-and-laws` | Why the right style can still fail | all |
| 21 | `arch-summary` | All three katas end to end | all |

The "Rests on" column is a hypothesis from the table of contents. Each post's owner checks it against the text; if a
post really needs a later concept, the owner reports it and the move is decided before anything else changes.

### Concept ledger (known breaks, found 2026-12-14 by grepping the EN half)

The owning post of each concept. The first task of the plan completes this ledger for every post.

| Concept | Taught in | Used earlier | Change |
|---|---|---|---|
| fitness function | 7 | 1 (one clause, fine) | After the move, posts 1–6 give at most one clause |
| component | 6 | 5 (old post 5 used it 7 times) | Solved by the move |
| ADR | 16 | 2, 6 (GitLab ADR case, 7 uses), 7, 13 | Keep the GitLab case in 6 with one plain clause: "a short note that records a decision" |
| mediator | 9 (as a generic idea: a piece in the middle) | none earlier | 12 builds on it ("as in post 9"), not re-teaches |
| bounded context | 14 | 3, 5, 6 | Each gets one clause only |
| bounded context, taught in full (checker, 2026-12-14) | 14 | 5: section "What do you do instead?" is built on it ("each part of the business keeps its own model of the data. Assessment has its own `Customer`...") plus a `<Concepts>` entry and the sentence "Post 7 shows how GitLab cut a large codebase this way" | Real break. Rewrite the section with the book's plain advice (keep each part's data to itself, share only through a small interface) and name "bounded context" in one clause; the `<Concepts>` entry goes with the box |
| bounded context, 3 | 14 | 3: "The book links this to the bounded context from domain-driven design: keep implementation details inside a boundary." | One plain clause, fine. Not a break. The same sentence says "Post 6 ... quantum, post 7 ... components": renumber to 5 and 6 |
| ADR, taught in full (checker) | 16 | 6: 7 uses in the GitLab case ("In an architecture decision record (ADR) dated 7 May 2024, GitLab's engineers decided...", figure alt text, "The ADR also records a check", `<Concepts>` entry). No use of "ADR" found in the EN half of 2, 7 or 13 | Real break, already in the ADR row. Keep the case; one clause "a short note that records a decision" and drop the `<Concepts>` entry |
| fitness function, 6 (checker) | 7 | 6: "That is the idea of [post 5](/blog/arch-fitness-functions-governance/) applied to components: write the structure down so a tool can guard it." (a pointer to the post, the term itself is not used) | Not a break, but the link now points forward: it must say post 7 and read as "a later post checks this automatically". Post 1 keeps its one clause ("The book calls it a **fitness function**. Post 7 writes a few.") |
| orchestration / choreography | 12 | 11 | One clause in 11 |
| orchestration, 11 (checker) | 12 | 11: "orchestrate at the UI or gateway, and couple at the database" plus a `<Concepts>` entry "Orchestration: one piece of code running the steps of a request in order" | The rule of thumb leans on the word, so it is a soft break: say "the UI or gateway runs the steps in order" and name orchestration in one clause; post 12 teaches it. The "orchestrator (Kubernetes)" in post 5 is a different sense and stays |
| quantum | 5 | 3 (one pointer sentence) | Pointer renumbered |
| characteristics (scalability, availability, elasticity) | 4 | none earlier | Used in 9–11 after being taught |

Owners may find more; the checker (`scripts/arch/ladder.ts`) lists candidates and the owner judges them.

## Chapter shape (frozen by the pilot, `arch-big-picture`)

Every post, EN and VI alike:

1. **Opening.** The post's own hook (case or story) stays. After it, one short paragraph names the root idea and how the
   sections build on each other, ending "Each section builds on the one before and ends with a sentence you can say in
   an interview." The TL;DR callout is replaced by this paragraph.
2. **Numbered sections.** `## 1. Topic` (topic, not a question). The first sentence of each section ties it to the
   previous one. Plain explanation first, then the figure, demo, table or code. Real case where it already lives.
3. **Interview line** at the end of every section, as a blockquote, English sentence in both halves:
   EN `> **Say it in an interview:** ...`, VI `> **Điểm cần nhớ khi phỏng vấn:** ...` (same English sentence).
4. **End.** `## Remember this` / `## Cần nhớ`: numbered list of 5 to 8 one-line points in the order taught (no table).
   Then `## Asked in interviews` / `## Câu hỏi phỏng vấn` with the existing 5 `<InterviewQ>`; fix any whose topic moved.
5. **Removed:** the `<Concepts>` glossary boxes (the term is explained in the sentence and in "Remember this"), the
   TL;DR callout and the "Check yourself / Tự ôn" block. Their unused imports go too.
6. **Kept as they are:** `<Figure>`, demos (`DemoFrame`), `Swa*` components, the real case, sources, cover, quiz figures.

## Length

Prose words (`node scripts/go/prose-words.ts <post.mdx>`, EN + VI, code excluded): aim to cut 20 to 30% from today's
count. The pilot went 7,076 → 5,653 (−20%) while gaining the opening paragraph, six interview lines and the ladder table.
Soft target; "nothing lost" and "a newcomer can follow" win over the number. A post that is cut more than 35% or not at
all is flagged in the PR body with the reason. Baselines are in the plan.

## Quiz

- The 25 questions per post stay (5 sets, `MATRIX_V2[25]`); ids and `level`/`kind` slots unchanged.
- Each set JSON has `reread.anchor`. Numbered headings change the slug (`three-laws` → `2-three-laws`), so every
  `reread.anchor` of the post is updated; `quiz.test.ts` fails until it is.
- The owner reads all 25 questions against the rewritten text. A question that leaned on removed text is reworded or
  replaced in its slot; its explanation must still be true.
- Gate: `node --test` clean and `npm run check:quiz-mix <slug>` says on target.
- `QUIZ_APPLIED` version is bumped only for a post where a question id changed (expected: none).

## Approaches

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | Reorder and connect only; keep the old shape | Cheapest, but Khang asked for the Go chapter shape | Not enough |
| **B** | **Reorder + rewrite each post into the Go chapter shape, shorter and plainer, keep every case and figure** | Touches all 21 posts, 2 at a time | **Picked by Khang** (pilot approved) |
| C | Reorder + rewrite only the posts the checker flags | Cheaper but the series would read with two shapes | Not picked |

## Order of work

1. Plan; checker `scripts/arch/ladder.ts`; renumber cross-references and `series.ts` (so the branch is consistent).
2. Posts 2–21 in **waves of two**, each post one owning Sonnet agent plus one fresh reviewer, on the integration branch
   `feat/arch-ladder` (one worktree per owner, merged in before the next wave).
3. Last: `series.ts` blurbs/pitch, `CHANGELOG.md`, work-log, browser spot check, one PR into `main`.
4. Gate every post: `npm run build` and `node --test` clean, EN/VI parity, SVG overflow scan if a figure changed.

## Decisions made without Khang (AI's calls, Khang to correct)

- Only one post moves (fitness functions to 7). Everything else already follows a sound order; a post is moved further
  only if its owner shows it needs a later concept.
- Headings are numbered like the Go series; the chapter shape is the pilot's.
- `<Concepts>` boxes are dropped, not rewritten.
- The pilot's six-row ladder table in post 1 ("The map") stays; if a later post's order changes it is updated in the same PR.
- Reviewers read only: ladder, nothing lost, EN/VI parity, quiz match. No style review.

## Left to the builder

- Exact section order inside a post (it must follow the ladder), wording of link sentences and interview lines.
- Which sentences to cut to reach the length target.
- Remember-list wording (5 to 8 points).
