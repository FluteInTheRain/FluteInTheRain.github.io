# Post 8 (`go-runtime-scheduler-memory-gc`): kept / cut / moved

New post, 5,921 prose words (EN 2,795 + VI 3,126), 11 question headings. Written from three old posts, none of them edited:

- `go-concurrency-scheduler-channels-context-mutexes` (GMP part only; the nil-channel, `select` and loop-variable parts went to post 5, the race and lock parts go to post 6)
- `go-hardware-cpu-caches-virtual-memory-gc-allocator`
- `go-production-stdlib-cpu-cache-gc-kubernetes` (section 6 only; the stdlib traps go to post 10)

Every snippet and number in the new post was run on Go 1.27.1 (Apple M2; container runs in a Linux arm64 container on OrbStack, 6 CPUs). The old posts' numbers were not copied.

## `go-concurrency-scheduler-channels-context-mutexes`

| Old heading / part | Decision | Where it went |
|---|---|---|
| etcd #11817 / #10492 deadlock opening, TL;DR, Concepts | cut | Already told in wave 1 (post 6); not retold |
| Inside the GMP scheduler (G, M, P definitions) | kept, shortened | "What is GMP, and how does Go schedule goroutines?" |
| GMP event table (netpoller, syscall handoff, work stealing, preemption) | kept, shortened | Work stealing and the 61-tick rule in the GMP section; netpoller, syscall, preemption in "What happens when a goroutine blocks, or never yields?" |
| `runtime2.go` P-states excerpt (`GitHubCode`) | cut | Internal detail nobody asks |
| Why more goroutines can run slower (parallel merge sort benchmark) | kept as one sentence | "What does `GOMAXPROCS` do...": trap; the benchmark program was dropped (no number kept) |
| Size concurrency by workload type (CPU vs I/O) | kept | "What does `GOMAXPROCS` do..." |
| Data races, memory model | not moved | Post 6 |
| Loop variables, `select`, `nil` channels, `sync.Cond` | not moved | Post 5 (done) / post 6 |
| `append` races, `String()` deadlock | not moved | Post 6 |
| Key takeaways, Review questions | cut | Replaced by Remember / Asked in interviews |

## `go-hardware-cpu-caches-virtual-memory-gc-allocator`

| Old heading / part | Decision | Where it went |
|---|---|---|
| Opening (Discord, Uber 70K cores, `MADV_FREE` RSS story) | Discord kept in one sentence, Uber and the RSS story cut | Discord in the GC trap; the RSS lag as a sentence in the allocator trap |
| 1. Spatial locality, AoS vs SoA, critical stride (`#91`) | cut | Interviewers rarely ask; the cache-line idea lives in false sharing |
| 1. False sharing (`#92`) | kept, new benchmark | "What is false sharing, and does struct field order matter?" (new program, run 4 times) |
| 1. Instruction-level parallelism (`#93`, dual accumulators) | cut | Micro-optimisation trivia; belongs, if anywhere, in the optimization post |
| 2. Struct alignment and padding (`#94`) | kept, new snippet | Same section as false sharing (`loose` / `packed`, `unsafe.Sizeof`) |
| 3. Stack vs heap, escape analysis (`#95`, `-gcflags=-m`) | kept, new snippet | "Stack or heap, and how do you find out?" (the old `writeJSON` trace dropped) |
| 3. Inlining (`#97`), mid-stack inlining, `Mutex.Lock` outlining | cut | Not an interview-depth topic; `-l` mentioned only to keep `-m` readable |
| 3. Bounds-check elimination | cut | Same |
| 3. Three ways to cut allocations (`#96`) | kept, rewritten | "How do you reduce GC cost?" (new prealloc benchmark; `sync.Pool` as a trap) |
| 4. VSS vs RSS, `madvise`, `mmap` demo | kept as two sentences | Allocator trap (scavenger, RSS lags the heap, VSS is not usage) |
| 4. Three-tier allocator (`mcache` / `mcentral` / `mheap`, scan vs noscan) | kept, shortened | "How does the allocator work?" |
| 5. Tri-colour GC, hybrid write barrier, mark assist | kept, shortened | "How does Go's garbage collector work?" (new `gctrace` line) |
| 6. `GOGC` and `GOMEMLIMIT` tuning | kept, new measurement | "What do `GOGC` and `GOMEMLIMIT` do?" (cycle counts from a real run; the K8s sizing table dropped) |
| Key takeaways, Review questions | cut | Replaced by Remember / Asked in interviews |

## `go-production-stdlib-cpu-cache-gc-kubernetes`

| Old heading / part | Decision | Where it went |
|---|---|---|
| 1 to 5 (timeouts, closing, time, JSON, `database/sql`) | not moved | Post 10 |
| 6. CFS throttling mechanics, `GOMAXPROCS` before Go 1.25 | kept, shortened | "Why does a Go service get throttled in a container?" |
| 6. Burn-CPU program with `cpu.stat` | kept as results only | Re-run today (2 runs each); only the numbers and a short description are in the post |
| 6. Go 1.25 container-aware default, `go.mod` language-version catch | kept, re-verified on Go 1.27.1 | Same section: new table for 2, 1.5, 0.5 CPUs, `go 1.24`, `GOMAXPROCS=6`; Go 1.27 behaves as 1.25 |
| 6. `automaxprocs` for older Go | kept | Trap paragraph |
| Kubernetes concurrent-deployment-syncs case | not used | Told in wave 1 |

## Old quiz topics

The three old posts' quiz folders (`go-concurrency-scheduler-channels-context-mutexes`, `go-hardware-cpu-caches-virtual-memory-gc-allocator`, `go-production-stdlib-cpu-cache-gc-kubernetes`) have `ai`-track and situation questions on topics below. They are not edited; the new quiz is written from the new post's sections.

| Old quiz topic (summary) | Decision |
|---|---|
| Too many goroutines for tiny work, CPU vs I/O pool sizing | kept as direct and situation questions (set-01, set-03) |
| False sharing, field order and padding | kept as direct and situation questions (set-02, set-04) |
| Escape analysis (return pointer, interface boxing) | kept (set-01, set-02) |
| VSS vs RSS, scavenger | one question (set-03) |
| Tri-colour GC, write barrier, mark assist | kept (set-01, set-03) |
| `GOGC`, `GOMEMLIMIT`, `GOGC=off`, thrashing | kept (set-04, set-05) |
| CFS throttling, container-aware `GOMAXPROCS`, `go.mod` language version | kept (set-04, set-05) |
| SoA vs AoS, ILP, BCE, inlining budget | dropped with the sections they belonged to |
| `ai-review` / `ai-advice` questions | dropped: interview track only |

## Size

5,921 words is above the 4,500 to 5,500 target and below the 6,000 limit. It covers all the topics in the brief. Splitting would be possible at the allocator/GC boundary (scheduler + stack + escape in one post; allocator + GC + `GOGC` + false sharing + container in another); not done.
