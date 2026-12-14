# Go series as a ladder: each section builds on the one before

Date: 2026-12-14. Status: **approved by Khang 2026-12-14**. Builds on
`2026-12-09-go-series-interview-condensed-design.md` (13 posts, interview quiz, word counter). Everything there still
holds unless this document changes it.

## Intent

Khang (2026-12-14): the content of the 13 Go posts is fine, but even for interview prep the knowledge must be
**systematic: what comes later follows from what came before**. Today every post is a list of stand-alone interview
questions ("What do `go run`, `go build` and `go install` do?", then "What do `go.mod` and `go.sum` do?", ...). Each
one is fine alone, but the reader does not see how one leads to the next.

Khang gave a model (pasted 2026-12-14, a Vietnamese chapter "Go program là gì?"). Its shape:

1. Start from the root idea ("Go is a compiled language: source → compiler → binary → CPU").
2. Each section opens from the previous one ("Once we have source code, we need a command to compile and run it").
3. Each section ends with **"Điểm cần nhớ khi phỏng vấn"**: one sentence in English, ready to say in an interview.
4. The chapter ends with a short numbered list of the points to remember ("Chỉ cần nhớ N ý" in the model; the site keeps
   the heading "Cần nhớ").

Khang rejected (2026-12-14) adding "what you need first" boxes at the top and "the next post uses this to..." lines at
the bottom. The order itself must carry the ladder.

Khang picked (2026-12-14) **keep all the depth**: every trap, real case, measured code sample and figure the posts have
today stays; the new basic rungs are added below them. Posts get longer.

## Goals

- Every post reads like one chapter of a book. Its sections go from the root idea to the traps, and each section's
  first sentence ties it to the one before.
- Across the series, **no concept is used before it is taught**. A concept is taught in exactly one post. A later post
  may use it freely; an earlier post does not mention it, or explains it in one plain clause in passing (no section, no
  trap).
- Every section ends with an interview line (see "Section shape").
- Every post ends with a numbered "remember N things" list and the existing 5 `<InterviewQ>`.
- Nothing an interviewer asks is lost: every heading topic, trap, real case and quiz topic of today's post is still
  taught somewhere in the series (in this post, or in the post the ledger moves it to).

## Non-goals

- Teaching general programming (what a variable or a loop is). The reader knows basic programming (memory rule). The
  root of post 1 is "what a Go program is", not "what a program is".
- Changing slugs, URLs, shared MDX components, the quiz engine, or the series page layout.
- New real cases or new research. New figures only where a new basic rung needs one (density rule below).
- Comparing Go with other languages (rule from 2026-11-23).

## Anti-goals (a failure even if it builds)

- A post that still reads as a list of questions with a sentence glued on top of each.
- A section that uses a term (heap, goroutine, interface, context...) that the ladder places in a later post.
- A trap, case or measured number from today's post that is gone and not moved to another post.
- "Prerequisites" / "next post" boxes (Khang rejected them).
- The EN and VI halves telling different stories or in a different order.

## The series ladder

Post order changes in one place: testing moves up, runtime moves down next to benchmarking. Slugs do not change; only
the `parts` order and acts in `src/data/series.ts` change (and the "series" prev/next links that come from it).

| New # | Slug (unchanged) | Root idea the chapter starts from | Climbs to |
|---|---|---|---|
| 1 | `go-first-program-modules-packages` | Go is compiled: source → binary | program shape, commands, tooling, package → module, variables, zero value, constants, numeric types, functions, pass by value |
| 2 | `go-slices-maps-strings` | An array is a fixed block of values | slice header, append, copy, nil vs empty, maps, strings as bytes and runes |
| 3 | `go-structs-methods-interfaces` | A struct groups values into one type | methods, receivers, embedding, interfaces, typed nil, generics |
| 4 | `go-errors-defer-panic` | In Go an error is just a value returned by a function | wrapping, `Is`/`As`, custom types, `defer`, panic/recover |
| 5 | `go-goroutines-channels-select` | A goroutine is a function running at the same time as others | channels, buffering, close/nil, select, leaks, deadlock |
| 6 | `go-context-timeouts-mutexes` | Goroutines that share data, or must be told to stop | context, data race, mutex, WaitGroup, Once, atomic, channel vs mutex |
| 7 | `go-concurrency-patterns-worker-pools-pipelines` | Combining the pieces of 5–6 into reusable shapes | pool, pipeline, fan-out/in, semaphore, errgroup, rate limit, backpressure |
| 8 | `go-testing-table-tests` (was 9) | A test is a Go function the `go test` tool runs | table tests, subtests, `t.Parallel`, fakes, `-race`, test cache |
| 9 | `go-http-service-net-http-json-middleware` (was 10) | A handler is a function that gets a request and writes a response | JSON, middleware, context, timeouts, client, shutdown, slog, database/sql, handler tests |
| 10 | `go-runtime-scheduler-memory-gc` (was 8) | Who runs your goroutines and where your values live | GMP, GOMAXPROCS, stacks, stack vs heap, allocator, GC, GOGC/GOMEMLIMIT, containers |
| 11 | `go-benchmarking-and-profiling` | A benchmark is a test that runs code N times and times it | benchmem, benchstat, service metrics, pprof, flame graph, heap profile, off-CPU |
| 12 | `go-optimization-when-and-how` | Measure first, then change the biggest cost | algorithm, allocations, sync.Pool, streaming, batching, goroutines |
| 13 | `go-interview-questions-output-live-coding` | How an interview runs, round by round | concept answers, predict the output, live coding (links back to the posts) |

Why the move: testing (old 9) only needs posts 1–7, and post 11 needs it (`testing.B`). Runtime (old 8) explains heap,
escape and GC, which post 11 measures and post 12 cuts; it also covers containers, which belong after the HTTP service
exists. Proposed by AI, **approved by Khang 2026-12-14**.

### Concept ledger (moves that today break the ladder)

Found 2026-12-14 by grepping the 13 posts (EN half, before `## Remember this`). The builder completes the ledger for
every post before writing (see Order of work) and keeps it in the plan.

| Concept | Taught only in | Today also appears in | Change |
|---|---|---|---|
| `defer` (order, argument evaluation) | 4 | 1 (full section "When does `defer` run...") | Remove the section from 1. Its trap and figure (`GoP02DeferStack`) move to 4 if 4 lacks them |
| "Should I use a channel or a mutex?" | 6 | 5 (section) | Remove from 5; 6 keeps it as its closing comparison |
| heap, escape, GC | 10 | 2 (11 mentions: sub-slice keeps a big array alive, `heapMiB()`) | Keep the trap in 2, explained as "the big array stays in memory while anything points into it"; no "heap"/"GC" terms. The measured case stays |
| goroutine | 5 | 2 (3 mentions), 4 (8 mentions) | 2: drop or rephrase. 4: panic in a goroutine is not caught by the caller's recover; keep the trap as one plain sentence, the full version moves to 5 |
| pointers (`&`, `*`, nil pointer) | 1 | 2, 3 (used) | No move: post 1's pass-by-value section teaches them, 2 and 3 use them |
| mutex | 6 | 1, 2, 3 (1–3 mentions) | Rephrase or drop (for example "a struct that holds a lock must not be copied" moves to 6) |

## Section shape

Every content section, EN and VI alike:

1. **Heading**: numbered, names the topic, not an interview question. EN `## 3. Go commands`, VI `## 3. Các lệnh Go`.
   (Today's headings are questions; anchors change. Every quiz question links to a section through
   `explanation.reread.anchor`, checked by `src/utils/quiz.test.ts`, so each post remaps its 25 anchors in the same branch.)
2. **Link sentence**: the first sentence ties the section to the previous one ("Once there is source code, a command
   has to compile and run it.").
3. **Plain explanation** first, then the code, figure or table that shows it.
4. **The trap**, if the section has one, after the explanation (today's content, kept).
5. **Interview line**: a short block, the sentence you would say in an interview, **in English in both halves** as in
   Khang's model (**Khang 2026-12-14: keep it in English**). EN label "Say it in an interview", VI label "Điểm cần nhớ khi phỏng vấn". Rendered as a blockquote
   (`> **Say it in an interview:** ...`), so no new component. AI's call on the markup.

The "**Short answer.**" label is removed everywhere (supersedes open PR #129, which is closed once this lands).

The post opens with a short paragraph naming the root idea, not "each section below is one question".

## End of post

- `## Remember this / Cần nhớ` keeps its title (Khang 2026-12-14) but its body becomes a numbered list of 5 to 8
  points, one line each, in the order the sections taught them, as in Khang's model. The term table goes away.
- `## Asked in interviews / Câu hỏi phỏng vấn`: the 5 `<InterviewQ>` stay. Fix any whose topic moved to another post.
- No "Check yourself" block is added (the Go series never had one).

## Length and figures

- Prose words (`scripts/go/prose-words.ts`, EN + VI, code excluded) may grow by **at most 30%** over today's count
  (today 4,138 to 5,921 per post). Post 10 (runtime, 5,921 today) must stay under 7,000.
- Figure density rule (about 1 per 200–250 words, code does not count) applies to the new words. A new figure is drawn
  only where a new basic rung needs one (for example "source → compiler → binary → CPU" in post 1). Colours from tokens,
  labels checked for overflow in EN and VI.

## Quiz

- The 25 questions per post stay. Content does not change, only order and wording, so most questions still fit.
- If a topic moves out of a post (for example `defer` out of post 1), that post's questions on it are replaced by new
  ones on the post's own content, keeping each question's `level`/`kind` slot. Then `npm run check:quiz-mix <slug>`
  must say "on target" and `scripts/go/quiz-overlap.ts` must pass.
- `QUIZ_APPLIED` version is bumped only for posts where a question id changed.

## Approaches

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | Keep sections, add "what you need first" / "next post uses this" bridges | Cheap, but Khang said the bridges are not what he means | Rejected by Khang |
| **B** | **Rewrite each post as a chapter (root → traps), keep all depth, fix the series ladder** | Posts grow up to 30%; every post is touched | **Picked by Khang** |
| C | Same rewrite but cut the deep parts so posts stay short like the model | Shortest, but loses the traps interviewers ask | Not picked |
| D | One running project that grows across the 13 posts | Strongest thread, but rewrites most examples and many quiz questions | Not picked (offered 2026-12-14) |

## Order of work

1. Plan file (English, checkbox steps), including the full concept ledger for all 13 posts.
2. **Pilot: post 1** on its own branch from the integration branch (see Decisions). Khang reviews it on the local dev server. After approval the
   shape (section shape, interview line, end block, length) is frozen; later change requests apply to all posts in one
   pass.
3. Posts 2–13 in one wave, one owning Sonnet subagent per post, each on its own branch or worktree from the integration branch. Each
   owner gets the ledger, this spec, the pilot post as the model, and the KB notes on figure overflow and parallel
   scratchpad collisions. One reviewer per post checks only: ladder (no concept before its post), nothing lost
   (old headings, traps, cases, numbers all present somewhere), EN/VI parity, quiz still on target.
4. Last: `series.ts` order and acts, internal link check, `CHANGELOG.md`, work-log. Close PR #129.
5. Gate every step: `npm run build`, `node --test`, SVG overflow scan on changed figures, 360px and dark mode spot check.

## Decisions after the builder check (AI's calls, Khang to correct)

- **How strict the ladder is.** Judged on what the reader must understand, not on tokens. A later concept may appear
  in a code sample or in passing as long as nothing in the section depends on understanding it: `fmt.Println`,
  `time.Second`, `err != nil` in post 1 are fine. A section fails the ladder when its explanation, trap or interview
  line needs a later concept (for example post 2 explaining a leak through "the heap" or "the GC"). A plain-words gloss
  of at most one clause ("an error value, `nil` when nothing went wrong") is allowed once per post; anything longer
  belongs in the owning post. The reviewer applies this one rule to all 13 posts.
- **Pointers** belong to post 1 (`&`, `*`, nil pointer, as part of "pass by value"; post 1 already uses them 33
  times). Post 3 uses them for receivers without re-teaching. Added to the ledger.
- **Length cap** is a soft target. "Nothing lost" wins over the cap. Content moved in from another post (for example
  `defer` into post 4) does not count against the receiving post's 30%. Any post that ends more than 30% over today
  is flagged in the PR body with the reason.
- **Outside `series.ts` `parts`/acts**: per-part `topic`/`hook`, the series `tagline`/`pitch` (today "short answer
  you can say out loud", "short on purpose") and post 13's links back to the posts that teach each answer are all in
  scope and updated in the last step. Posts carry no order field in frontmatter; the series page and prev/next read
  `parts` order only, and no test or `check:quiz-mix` depends on part order (checked 2026-12-14).
- **Links**: no link in the repo points at a Go section anchor today (grep for `/blog/go-...#` and `](#...)`,
  2026-12-14, zero hits). The last step reruns that grep once for the whole repo; no per-post step.
- **Interview line in the VI half** counts as VI prose for the word counter (it is a blockquote, not code).
- **Quiz and new rungs.** A new rung does not require a new question. Questions on topics that moved out are replaced,
  preferably by questions on the new rungs of the same post, keeping the `level`/`kind` slot. `quiz-overlap.ts`
  (`MIN_RUN = 4` placeholder tokens copied from the post's code) must pass for the post the question lives in; a
  question on `defer` in post 4 may overlap in topic with nothing, since post 1 no longer has `defer`.
- **Branches and merging.** Same as the DDIA rework: an integration branch from `main`, one branch or worktree per post
  cut from it, the pilot first. Post branches merge into the integration branch; `series.ts` and post 13's links
  change there in the last step; the series goes to `main` as **one PR**, so the site never shows a half-reordered
  series. Pilot review happens on the integration branch on the local dev server.

## Left to the builder

- Exact section order inside each post, as long as it follows the ladder and starts at the root idea in the table.
- Wording of link sentences and interview lines.
- Act names and blurbs after the reorder.

## Settled with Khang (2026-12-14)

- Post order change (testing to 8, runtime to 10): approved.
- Interview line stays in English in the VI half: approved.
- End block keeps the title "Remember this / Cần nhớ", body written as numbered points.
