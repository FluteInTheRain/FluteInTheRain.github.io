# Post 7 (`go-concurrency-patterns-worker-pools-pipelines`): kept / cut / moved

Old post: about 6,700 prose words EN+VI, 11 headings, 4 quiz sets of 5 questions (20 in total, 8 on the `ai` track).
New post: EN 2,020 + VI 2,286 = about 4,300 prose words, 9 question-shaped sections, 5 quiz sets of 5 (25, all `interview`).

## Old headings

| Old heading | Decision | Where it went |
|---|---|---|
| Ajmani quote at the top | moved | Now the closing line of the pipeline trap ("Goroutines are not garbage collected...") |
| Kubernetes knob for the worker count (real case) | kept, shortened | Opening of "Why use a worker pool instead of one goroutine per job?"; told once |
| Intro, TL;DR callout, Concepts box, "jump to Choosing a pattern" | cut | Two-line intro; the Remember table does the recap |
| A worker pool (full program with `run(workers)` for 1 and 3 workers, shutdown-path prose) | kept, rewritten | "Why use a worker pool...?"; one 3-worker program, closer goroutine explained as its own question |
| Stopping a pool early (full second program) | kept, shortened | "How do you stop a pool when the consumer leaves early?": only the two selects shown; run on Go 1.27.1 (1 goroutine vs 6 without cancel); `GoP09PoolStop` kept |
| Try it: change the worker count (`GoWorkerPoolDemo`) | kept, shortened | Two sentences after the pool section |
| Pipelines and cancellation (two programs, long shutdown-path prose) | kept, one program | "How do you build a pipeline that cancels cleanly?"; `gen` and `square` with `ctx`; `GoP09Leak` kept |
| Fan-out and fan-in (full merge program, shutdown path) | kept, shortened | "What are fan-out and fan-in...?"; `merge` snippet; new: index-slot snippet for keeping order; `GoP09FanOut` kept |
| Bounding concurrency with a semaphore (two versions, acquire-inside vs before `go`) | kept, one version | "How do you limit concurrency with a channel?"; slot taken before `go`, the acquire-inside trap as one sentence; pool-vs-semaphore advice kept; `GoP09Semaphore` kept |
| Rate limiting (ticker program, `rate.Limiter` program, long text) | kept, merged into one snippet | "How do you limit the rate rather than the concurrency?"; ticker + limiter with burst; shared-limiter and burst traps |
| errgroup: run a group and stop on the first error | kept | "How does errgroup work, and what does SetLimit do?"; same 5-task, limit-3 scenario as the figure; `GoP09ErrGroup` kept; `TryGo` and plain `Group{}` added in one line each |
| Choosing a pattern (table) | cut | Duplicated the Remember table |
| Coming later in the series (link to HTTP post) | cut | Link to a later post, not needed |
| Key takeaways, Review questions | cut | Replaced by `Remember this` and `Asked in interviews` |
| (new) Backpressure and load shedding | added | "What is backpressure...?"; `select` with `default`; run on Go 1.27.1 |
| (new) Who closes `results` and why a goroutine | added as a bold paragraph | Inside the pool section |

## Old quiz topics (4 sets, 20 questions)

| Old topic | Decision |
|---|---|
| What a worker pool is; the sender closes; why a separate closer goroutine | kept as direct questions, new wording and code |
| Pipeline leak after main stops reading; merge closes too early (ai-review) | rewritten as new snippets (interview track) |
| Rate vs concurrency; `errgroup.Wait` return; goroutines behind the semaphore | kept as ideas; new code |
| errgroup ignores ctx; semaphore is not a rate limit (ai) | rewritten as interview questions |
| `select` on `ctx.Done()` in every send; order after fan-out | kept as direct questions |
| Release the slot with `defer`; worker pool deadlock; hand-rolled group (ai) | rewritten; deadlock kept in a new shape |
| Ticker does not burst; one limiter per worker; big results buffer (ai) | rewritten; ticker and shared limiter traps kept |
| Pool stuck after the consumer leaves; two limits at once | kept as ideas; new code |
