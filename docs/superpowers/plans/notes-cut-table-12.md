# Post 12 (`go-optimization-when-and-how`): kept / cut / moved

New post: 4,514 prose words (EN 2,145 + VI 2,369), 9 question sections, 1 hero image and 3 reused figures, 25 quiz questions in 5 sets.
Merges two old posts (neither is edited here; cleanup happens in the cleanup branch):
`go-efficiency-workflow-raer-tfbo-hardware-memory` (7,689 words in `wc -w`, 8 quiz sets) and
`go-three-rs-optimization-patterns-streaming-pooling` (14,504 words in `wc -w`, 8 quiz sets).
All numbers in the new post were measured again in this task (Apple M2, 8 cores, Go 1.27.1, a busy machine, so times are rough and allocation counts are exact). No number is copied from the old posts except the 63.4% arithmetic (re-run) and the 64 KiB limit in `fmt` (re-read in the Go 1.27.1 source).

## `go-efficiency-workflow-raer-tfbo-hardware-memory`

| Old heading | Decision | Where it went |
|---|---|---|
| Knuth quote, Tail at Scale opening | kept, shortened | "A Go service is slow. What do you do first?" (Knuth line) and "Why does adding more pods not fix a slow p99?" (arithmetic re-run) |
| Recap and TL;DR callouts, Concepts boxes | cut | The Remember table does the recap |
| Why more pods do not fix tail latency (+ `GoP15TailFanout`) | kept | "Why does adding more pods not fix a slow p99?" with the figure |
| Thanos compaction story | kept, shortened | Same section, 4 sentences |
| Efficiency is not the same as speed (accuracy / speed / efficiency, 64 of 420 bytes) | cut | Interview-light vocabulary; the "do less work" idea lives in the algorithm section and the allocation section |
| RAER: write the budget first (+ `GoP15RaerCard`, `GoP15RaerCheckDemo`, the Todo harness, p99 and KB program) | cut, shortened | One sentence in "What do you do first?" (goal with p99 and memory at a stated size); the harness and the Todo numbers are dropped |
| Five levels to optimize at (+ `GoP15Levels`) | kept | "Which comes first, the algorithm or the code?" with the figure and a new, measured example (nested loops vs map) |
| TFBO: the loop that keeps you honest (+ `GoP15TfboLoop`) | kept, shortened | "What do you do first?": figure kept, steps told in four verbs (goal, measure, one change, measure again); tests before and after each change kept |
| Key takeaways, Review questions | cut | Replaced by `Remember this` and `Asked in interviews` |

Moved to other posts: hardware and cache lines belong to post 8 (`go-runtime-scheduler-memory-gc`); profile reading (step 6 of TFBO) belongs to post 11 (`go-benchmarking-and-profiling`); both are linked, not taught.

## `go-three-rs-optimization-patterns-streaming-pooling`

| Old heading | Decision | Where it went |
|---|---|---|
| A short function that allocates four times the size of its file (`Sum` case study) | cut | The whole `Sum1`..`Sum6` ladder and its `benchstat` tables are replaced by small new, measured examples per question |
| Do less work first, then the Three Rs (+ `GoP19ThreeRs`) | cut as a section, ideas kept | "Reduce / Reuse / Recycle" order shown by the allocation table and the pool section; figure not reused (its numbers come from the old case study) |
| Set a goal, then build the test and the benchmark (goals, `TestMain`, `-cpu 1`) | cut | Goal idea in "What do you do first?"; benchmark mechanics belong to post 11 |
| From Sum1 to Sum4 (`bytes.Split`, `unsafe.String`, tailored parser) | cut / shortened | Allocation table (append, map, Builder, boxing); `unsafe` risk in "When is a faster version not worth it?" |
| Streaming: memory that does not grow with the file (+ `GoP19StreamWindow`, `Sum5`, `Sum6Reader`) | kept, rewritten | "How do you process a file or response that does not fit in memory?" with `bufio.Scanner`, `json.Decoder`, 64 KiB limit; hand-written carry-over loop and figure dropped |
| Four cores: sharding beats a worker pool (+ `GoP19Sharding`, goroutine per line) | kept, shortened | "Can I speed it up with goroutines?" with a new measured plain / per-item / per-core table; figure not reused (it carries old numbers and an "illustrative" note) |
| Sharding the file safely (SectionReader, cut boundaries) | cut | Too specific; the idea "split into a few big pieces" stays |
| sync.Pool: when recycling pays and when it hurts (issue 23199, `fmt` `(*pp).free`) | kept | "What is `sync.Pool`, and when would you not use it?" with the 4 traps; line number rechecked in Go 1.27.1 (`print.go:163`) |
| Three ways a pool lets you down (forgot store-back, `GoSyncPoolLifecycleDemo`, fill benchmark) | shortened | Reset, GC clearing and pointer-vs-value in the section and the quiz |
| You climbed the ladder (`GoP19Ladder`, links to old posts) | cut | Series navigation belongs to the cleanup branch |
| Key takeaways, Review questions | cut | Replaced by the two end blocks |

New in the merged post (asked in interviews, missing from both old posts): batching with `bufio.Writer` (one fixed cost, `Flush`), avoiding copies and sub-slice retention, struct field order with measured sizes, and "when is a faster version not worth it".

## Old quiz topics (16 sets)

| Old topic | Decision |
|---|---|
| Tail amplification arithmetic (`1 - (1-p)^k`), p99 meaning, fan-out | kept as one idea (pods vs p99); questions rewritten (`s01q2`) |
| Efficiency vs speed, accuracy | cut |
| RAER, budget for `GET /todos`, TFBO steps, tests first, data growth | kept as "goal, measure, one change" (`s01q1`, `s01q3`); Todo-specific questions cut |
| Five levels, why start at the top | kept (`s05q4` spirit, algorithm point in the post) |
| Do less work, Three Rs order, Reduce before Recycle | kept as allocation questions (`s01q4`, `s02q1`, `s02q5`) with new code |
| `bytes.Split`, `unsafe.String`, tailored parser pitfalls | cut / folded into `s05q4` (risky gain) |
| `-cpu 1`, goals met, benchmark without a check | moved to post 11 |
| `io.EOF`, buffer shorter than the line, missing carry-over | cut (hand-written reader loop is not kept); `Scanner` limit kept (`s04q1`) |
| Sharding, channel-fed pool slowness, goroutine per line, cold disk | kept as goroutine limits (`s05q2`, `s05q3`) with new code |
| `sync.Pool` Reset, GC clears, pooled builder flaws, `fmt` drops big buffers, pooling connections | kept (`s03q1` to `s03q5`) with new code; the connection-pool question is not kept |
| "Is the pool worth it": bytes saved vs time, microbenchmark vs service | kept as the "measure" advice (`s05q4`) |
| New: `append` aliasing, `Builder` copy panic, `bufio.Writer` without `Flush`, `json.Decoder` on an array, batch size, struct padding, copies | added |
