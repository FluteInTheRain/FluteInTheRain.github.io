# Post 13 (`go-interview-questions-output-live-coding`): kept / cut / moved

Old post: 7,597 prose words (EN 3,651 + VI 3,946), 40-question quiz in 8 sets (about half on the `ai` track).
New post: 4,967 prose words (EN 2,353 + VI 2,614), 25-question quiz in 5 sets, all `track: interview`.
The old post's links to the ten absorbed slugs are replaced by links to the 13-post slugs (`go-runtime-scheduler-memory-gc`,
`go-benchmarking-and-profiling` and `go-optimization-when-and-how` are being written on other branches).

## Old headings

| Old heading | Decision | Where it went |
|---|---|---|
| Intro, "three parts" list, "Before you start" callout with 17 old links | cut, rewritten | Two-sentence intro; links are now inside each answer, to the 13-post slugs |
| Concepts box (model answer / weak answer / race detector) | cut | The "name it, show it, warn" method section replaces it; "Trap:" in each answer replaces "a weak answer misses" |
| "This post does not claim any company asks..." | cut as a paragraph | Rule kept: no company is named anywhere |
| Part 1, Level 1 (Q1 to Q5: array vs slice, zero value, receivers, errors, defer) | kept, shortened | "Basics: what is asked first", Q1 to Q5 (typed nil from old Q11 merged into Q3) |
| Level 2 (Q6 to Q9: stop a goroutine, buffered vs unbuffered, limit goroutines, http timeouts) | kept, regrouped | "Concurrency and services", Q6, Q7, Q11, Q12; new Q8 (mutex family), Q9 (context), Q10 (race vs condition), Q13 (testing) |
| Level 3 (Q10 to Q13: append, typed nil, scheduler, data race vs race condition) | moved | append -> Q1; typed nil -> Q3; scheduler -> Q14 in "Under the hood"; race vs condition -> Q10 |
| Level 4 (Q14 to Q19: GOGC/GOMEMLIMIT, escape analysis, slow service, flat vs cum, K8s throttling, sync.Pool) | kept, merged | Q15 (escape analysis + GOGC/GOMEMLIMIT), Q16 (GOMAXPROCS in a container, new), Q17 (slow service + flat/cum), Q18 (sync.Pool) |
| Q18 "slow in Kubernetes while CPU looks fine" (CPU throttling) | cut | Throttling lives in the runtime post; Q16 asks only the GOMAXPROCS default, which `go doc runtime.GOMAXPROCS` confirms on 1.27 |
| Part 2 predict the output: demo + six cards (append, defer, select, typed nil, loop var, nil map) | kept | `GoPredictOutputDemo` (all six re-run on 1.27.1) plus a 6-row trap table; the six long per-card sections cut |
| Card 1 and card 3 figures (`GoP20SliceSharing`, `GoP20SelectReadiness`) | kept | Under the table, one line each |
| Card 5 module setup (`loop21`/`loop22` terminal blocks) | cut | The demo card states both outputs and the `go` line rule |
| Part 3 intro: four-step sequence | kept, extended | "How do you approach a live-coding task?" (five steps) |
| Task 1: bounded parallel fetcher (semaphore, ctx re-check) | moved | Now task 1 "worker pool that keeps the input order" (fixed workers on a jobs channel); the semaphore form is a follow-up |
| Task 2: cache with expiry (RWMutex, fake clock) | cut, replaced | Task 3 LRU cache (map + `container/list`); "Get writes, so use Mutex" keeps the lock lesson; the expiry-under-RLock bug is a quiz item |
| Task 3: token-bucket limiter (`GoP20BucketRefill`, injected clock) | cut, replaced | Task 2 rate-limited fetcher (ticker); token bucket and `x/time/rate` are the follow-up; figure dropped (no section uses it) |
| (new) Task 4 merge intervals, Task 5 safe counter, Task 6 producer/consumer graceful stop | new | Common interview tasks the old post lacked |
| Key takeaways, Review questions | cut | `Remember this` / `Cần nhớ` ("how to answer" rules). No separate `Asked in interviews` block: this post is the interview content |

## Old quiz topics (8 sets, 40 questions) and where they went

| Old topic | Decision |
|---|---|
| Slice header, append into spare capacity, a copy that is not a copy | kept as ideas with new code: set 2 q1 (sub-slice append), set 3 q3 (`b[:i]` then append, full slice expression) |
| Nil map operations, zero value not ready | set 1 q1 (which nil value panics); the Stats value-receiver bug is set 3 q2 |
| Defer argument timing, defer in a loop, defer vs closures | set 1 q2 (argument timing), set 2 q2 (defer changes a named result) |
| Interface holds type+value, `err == nil` false, typed nil fixes | kept in the post (card 4, Q3); quiz asks the pointer-receiver/method-set fact (set 1 q3) and `%w` vs `%v` (set 1 q4) |
| Select: which case runs, priority, dropping select, second `ctx.Err()` check | dropped (belongs to the goroutines post quiz); context ideas kept in set 4 q5 and set 5 q4, q5 |
| Loop variable and the `go` line | dropped from the quiz; stays in predict card 5 of the post |
| Fake clock, sleeping in a test | dropped with the expiry-cache task; the expiry cache bug (delete under `RLock`) is set 3 q4 |
| `results[i]` needs no lock, unprotected counter, appending from goroutines | set 3 q1 (appending from goroutines), set 3 q2 (copied mutex) |
| Token refill arithmetic, refill vs ticker, limiter goroutine, per-client limiters, `Wait(ctx)` | cut with the token-bucket task (now a follow-up in task 2) |
| Sharding a hot cache | cut; kept as a follow-up line in task 3 |
| 20 `ai` track questions | dropped (no `ai-review` / `ai-advice` in an interview quiz) |

New sets, grouped by question style: set 1 core concepts, set 2 predict the output, set 3 find the bug, set 4 small design
choices (once, de-dup order, bounded queue, tie-break, one deadline), set 5 trade-offs and what-ifs (workers vs cores, two
closers, owner goroutine, cancel in a CPU loop, skipped `cancel`). Level and kind totals match `MATRIX_V2[25]`.
