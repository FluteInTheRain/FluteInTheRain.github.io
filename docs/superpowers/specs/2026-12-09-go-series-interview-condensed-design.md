# Go series, condensed and aimed at interviews: design

Date: 2026-12-09. Status: **draft, waiting for Khang's approval**. Supersedes the post map in
`2026-11-23-go-series-redesign-design.md` (the 20-post ladder). Reader, book sources and the "no language comparison"
rule from that spec still hold.

## Intent

Khang (2026-12-09): the series is too long, and the reader's real goal is to **do well in a Go interview**. So the
content and the quiz both have to aim at what interviewers actually ask. Khang picked approach B: merge the series from
20 posts into **13 posts** in the order an interview tends to go. Khang approved the 13-post table below on 2026-12-09.

## Goals

- Every section answers a question an interviewer commonly asks, in this shape: short answer, then a small code
  sample or diagram, then the trap people fall into.
- Each post is about **4,000 to 5,000 words, EN and VI together** (today the average is about 10,500). The series drops
  from about 210,000 words to about 60,000.
- Each post ends with `## Remember this / Cần nhớ` (short term table) and `## Asked in interviews / Câu hỏi phỏng vấn`
  (5 questions in `<InterviewQ>`, 3 hint bullets each), as in `2026-12-04-review-block-and-applied-quiz-template.md` §1.
  "Key takeaways" and "Review questions" are removed.
- Each post has a quiz of **25 interview-style questions** (see Quiz below).

## Non-goals

- Changing shared MDX components, the quiz UI, or the series page layout. (The quiz validator and mix check get one
  small change, see "Tooling change" below.)
- Teaching programming from zero; comparing Go with other languages (rule from 2026-11-23).
- Claiming "company X asks this". Questions are the common public Go interview questions, with no source named.

## Anti-goals (a failure even if it builds)

- A section that no interview question would ever need (history, compiler internals, a second example of the same trap).
- A post that is shorter but now skips a trap the old post had and interviewers do ask (check against the old post's
  headings and quiz before cutting).
- Quiz questions that only test recall of the post's wording, or that rely on the AI-review track.
- A merged post that reads as two old posts pasted together.

## The 13 posts

| # | Slug | Title | Merges (old posts) | Typical interview questions |
|---|---|---|---|---|
| 1 | `go-first-program-modules-packages` (kept) | Go basics and types | 1 + `go-variables-types-pointers-functions` | `var` vs `:=`, zero value, pass by value, when `defer` runs |
| 2 | `go-slices-maps-strings` (kept) | Slices, maps, strings | + `go-memory-data-types-slices-maps-strings` | does `append` change the original array, nil vs empty slice, nil map write, `range` order |
| 3 | `go-structs-methods-interfaces` (kept) | Structs, methods, interfaces | + `go-abstractions-interfaces-generics-errors` | value vs pointer receiver, typed nil, embedding, generics |
| 4 | `go-errors-defer-panic` (kept) | Errors, defer, panic | none | `%w`, `errors.Is/As`, when to `recover` |
| 5 | `go-goroutines-channels-select` (kept) | Goroutines, channels, select | + nil channel and deadlock parts of `go-concurrency-scheduler-channels-context-mutexes` | goroutine leak, unbuffered vs buffered, closing a channel twice |
| 6 | `go-context-timeouts-mutexes` (kept) | Context, mutex, sync | + data-race parts of the scheduler post | how cancellation propagates, `Mutex` vs `RWMutex`, `WaitGroup`, `sync.Once` |
| 7 | `go-concurrency-patterns-worker-pools-pipelines` (kept) | Concurrency patterns | none | worker pool, pipeline, fan-out/fan-in, `errgroup` |
| 8 | `go-runtime-scheduler-memory-gc` (new slug) | Runtime: scheduler, memory, GC | GMP part of the scheduler post + `go-hardware-cpu-caches-virtual-memory-gc-allocator` + CFS/Kubernetes part of `go-production-stdlib-cpu-cache-gc-kubernetes` | what GMP is, escape analysis, GC tuning, `GOMAXPROCS` in containers |
| 9 | `go-testing-table-tests` (kept) | Testing | + test-accuracy part of `go-observability-metrics-microbenchmarks-benchstat` | table tests, `t.Parallel`, fakes vs mocks, `-race` |
| 10 | `go-http-service-net-http-json-middleware` (kept) | HTTP service | + stdlib-traps part of `go-production-stdlib-cpu-cache-gc-kubernetes` | middleware, `http.Server` timeouts, closing `Body`, graceful shutdown |
| 11 | `go-benchmarking-and-profiling` (new slug) | Benchmarking and profiling | `go-observability-metrics-microbenchmarks-benchstat` + `go-profiling-pprof-flamegraphs-off-cpu-continuous` | `testing.B`, `benchstat`, reading a flame graph, CPU vs heap profile |
| 12 | `go-optimization-when-and-how` (new slug) | Optimization | `go-efficiency-workflow-raer-tfbo-hardware-memory` + `go-three-rs-optimization-patterns-streaming-pooling` | when to optimize, `sync.Pool`, cutting allocations, streaming |
| 13 | `go-interview-questions-output-live-coding` (kept) | Mock interview | rewritten | predict the output, live coding; each answer links to the post that teaches it |

Acts on the series page (`src/data/series.ts`, id `golang`): Write Go (1–4), Run things at once (5–7), Under the hood
(8), Test, ship, measure (9–12), Interview (13). Builder may adjust act names and blurbs. Kicker becomes "A 13-part
series", pitch and tagline updated to say interview prep; `Series 20 bài` strings and any "20" counts change.

Old slugs that disappear get an entry in `astro.config.mjs` `redirects` to the post that absorbed most of their
content: `go-variables-types-pointers-functions` → 1; `go-memory-data-types-slices-maps-strings` → 2;
`go-abstractions-interfaces-generics-errors` → 3; `go-concurrency-scheduler-channels-context-mutexes` → 8;
`go-hardware-cpu-caches-virtual-memory-gc-allocator` → 8; `go-production-stdlib-cpu-cache-gc-kubernetes` → 10;
`go-observability-metrics-microbenchmarks-benchstat` → 11; `go-profiling-pprof-flamegraphs-off-cpu-continuous` → 11;
`go-efficiency-workflow-raer-tfbo-hardware-memory` → 12; `go-three-rs-optimization-patterns-streaming-pooling` → 12.
The three older redirects already in the file keep working.

## How each post is rewritten

- Start from the old posts' headings and quiz topics, and from the 100 Go Mistakes / Efficient Go items listed in the
  2026-11-23 spec for those posts. Keep only what an interview question needs. Keep every sourced real case that is the
  best illustration of a trap; drop cases that only repeat one.
- Keep the figure density rule (about 1 diagram per 200 to 250 words, code does not count), so shorter posts keep
  proportionally fewer figures. Reuse existing figures where the section survives; do not edit shared components.
- Re-run every code sample on the Go version the old posts use (1.27) before keeping it. The expected output in "predict
  the output" content must be the real output.
- Both languages (`<En>`/`<Vi>` or `data-lang-*`), tokens for colour, works without JavaScript.

## Quiz: interview style, 25 questions

- Replaces the 4 sets x 20 questions. 5 sets x 5 questions per post, marked in `QUIZ_MATRIX` as `'v2'` with the
  25-question target; `npm run check:quiz-mix <slug>` must say "on target". `code` domain stays in `domains.ts`.
- Questions are short and direct, like a screen or on-site interview: define a concept, **predict the output of a short
  snippet**, **spot the bug**, explain a "why", answer a "what if you change X". Many carry a code block. Each set is
  one topic cluster of the post, not one long scenario.
- **Two kinds of question, Khang 2026-12-09:**
  1. **Must-remember / easy-to-get-wrong knowledge** (the rules and traps the post teaches: nil map write panics,
     closing a channel twice, what `defer` captures): asked directly, for review and memory. These may restate the
     concept; the `remember` and `understand` levels are mostly this kind.
  2. **Situations and exercises** (predict the output, find the bug, what-if, small design choices): must **not** be the
     same as any example, snippet, case or exercise in the post or in its "Check yourself" / "Asked in interviews"
     blocks. Same trap, same fix is allowed; same code, same names, same numbers is not. Quickest route: write a new
     snippet where the post's own fix is not the answer, or the trap shows up in a different shape.
  The question's `topic` or `kind` is enough to tell them apart; the owner checks each situation question against the
  post's code blocks before submitting.
- The `track: ai` questions (`ai-review`, `ai-advice`) are dropped. Use `track: interview` (and `case` where a real
  situation fits). Keep the `kind` spread required by the matrix.
- Not required: set map figures or the long situation text of the 2026-12-04 applied standard. Still required: every
  answer verified by running the code, `answer` matching `whyRight`/`whyWrong`, VI read natively, no "what does the post
  say" questions, no "illustrative" labels.
- Old quiz folders of removed slugs are deleted together with their redirect.

## Tooling change (found by the builder check, checked in the code 2026-12-09)

`src/data/quiz/matrix.ts` splits each quiz into `interview` and `second` tracks (`perTrack: 12` of 25), and
`src/utils/quiz.test.ts` (around lines 235 and 283) requires about half `track: ai` for `code` posts and rejects
`track: case`. An all-interview quiz would fail `node --test` and `npm run check:quiz-mix`. Decision (AI's call):
add a third domain value `'interview'` in `QUIZ_DOMAIN` (`src/data/quiz/domains.ts`); for it the validator requires every
question on `track: interview`, rejects `ai` and `case`, and the mix check keeps the level, kind and multi targets but
sets `perTrack` to all 25. The 13 Go posts move from `'code'` to `'interview'`. Other series are untouched, with a test
that proves it. This is the only engine change; `MATRIX_V2[25]` level/kind slots are reused as they are, with every
slot's track read as `interview`.

## Decisions after the builder check (AI's calls, Khang to correct)

- **Word target** counts prose only: EN + VI text of the post, excluding frontmatter, code blocks, figure files and
  the quiz. Measure with a script in `scripts/` so every owner counts the same way. Today's `wc -w` includes code, so
  the real cut is smaller than 10,500 to 4,500.
- **Old quiz questions**: mine them. Keep and rewrite any `track: interview` question that still fits the interview
  style (verify its answer again); the `ai` questions are rewritten or dropped. Post 13 also goes from 40 to 25; its sets
  are grouped by question type (concept, predict the output, find the bug, small live-coding choice, trade-offs).
- **Shared files** (`series.ts`, `astro.config.mjs` redirects, `domains.ts`): the 12 per-post branches touch only their
  own post, its quiz folder, and its `QUIZ_DOMAIN`/`QUIZ_MATRIX` entries. The old posts that get absorbed stay live
  until one final **cleanup branch**, which deletes them and their quiz folders, adds the redirects, updates
  `series.ts` and fixes internal links. Until then the series briefly has some overlap; that is accepted.
- **Redirects** land on the top of the target post, with no anchors (Astro redirects cannot carry them). Accepted.
- **Pilot gate**: after Khang approves post 5, its shape (length, section pattern, quiz style) is frozen for the rest; a
  later change request applies to all posts in one pass, not post by post.

## Approaches considered

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | Keep 20 posts, cut each to about half, add interview block | Fewest URL changes, but the series stays 20 posts long | Not picked |
| **B** | **Merge into 13 posts by interview topic** | Most work and 10 redirects, but shortest and best matched to interviews | **Picked by Khang** |
| C | Keep posts, add an interview summary on top | Fastest, but makes posts longer | Rejected |

## Order of work

1. Plan file `docs/superpowers/plans/2026-12-09-go-series-interview-condensed.md` (English, checkbox steps).
2. **Pilot: post 5** (`go-goroutines-channels-select`, merged with the nil channel / deadlock part). One branch, full
   post + 25-question quiz + redirect checks. Khang reviews it before the rest.
3. Remaining posts one branch each, cut from `main`, in waves of at most 8 posts, one owning subagent (model sonnet) per
   post, with the figures and quiz scripts as the checks (see memory notes on cheap multi-agent post work).
4. Last: series page (`series.ts`, counts, acts), `astro.config.mjs` redirects, sitemap/RSS/archive check, `domains.ts`,
   `CHANGELOG.md` entry, work-log entry.
5. Gate for every step: `npm run build` and `node --test` clean, dark mode, 360px mobile, no console errors.

## Left to the builder

- Final act names and blurbs, exact section order inside each post, which figures survive.
- Which sourced cases stay, as long as no case is told twice in the series.
- Whether post 8 needs two sections or three, as long as it ends near the word target (see Open for the split rule).

## Open (Khang to confirm)

- Word target of 4,000 to 5,000 per post (EN+VI): AI's proposal, Khang has not said a number.
- Post 8 mixes scheduler, memory and GC and may come out the densest; if it runs over 6,000 words, split it into two posts (14 total).
- Quiz without set maps: AI's call, based on "interview style" asking short direct questions.
