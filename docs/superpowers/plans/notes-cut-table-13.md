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

| Old set | Topics | Decision |
|---|---|---|
| set-01 | slice header, defer argument timing, why append reaches another slice, append with full capacity, a copy that is not a copy | kept as ideas: set 1 (slice/defer facts), set 2 (new append predict), set 3 (new `b[:i]` + append bug) |
| set-02 | nil map operations, defer in a loop, deferred args vs closures, zero value not ready | kept: set 1 nil map, set 2 named result + defer; "zero value not ready" folded into the Stats value-receiver bug (set 3) |
| set-03 | what an interface holds, why `err == nil` is false, typed nil fixes, returning the concrete type | kept as a direct question in set 1 (receivers/interface); the fix variants dropped (covered in the structs post quiz) |
| set-04 | which select case runs, priority, select predict, missing second `ctx.Err()` check, dropping select | dropped: select is the goroutines post quiz; set 5 keeps one context question (CPU loop ignores cancel) |
| set-05 | loop variable and `go` line, pointers to the loop variable, raising the go line | dropped from the quiz; stays in predict card 5 in the post |
| set-06 | fake clock, token refill arithmetic, first fetcher at scale, delete under read lock, sleeping in a test | kept: expiry cache deleting under `RLock` (set 3), sleeping/clock idea (set 1 testing question) |
| set-07 | `results[i]` needs no lock, unprotected counter, defer + loop var + go line, appending from goroutines, exact-count test | kept: appending from goroutines (set 3), ordering/own-slot idea (set 1) |
| set-08 | refill vs ticker, limiter that starts a goroutine, sharding a hot cache, one limiter per client, `Wait(ctx)` | cut with the token bucket task; shard/limiter follow-ups live in the task text |
| all | 20 `ai` track questions | dropped (no `ai-review` / `ai-advice` in an interview quiz) |

The five new sets are grouped by question style: core concepts, predict the output, find the bug, small design choices,
trade-offs and what-ifs. The `MATRIX_V2[25]` level and kind totals still apply across the whole quiz.
