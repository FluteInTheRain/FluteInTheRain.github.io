# Post 11 (`go-benchmarking-and-profiling`): kept / cut / moved

New post: 4,373 prose words (EN 2,057 + VI 2,316), 10 question sections. Merges two old posts (not edited):
`go-observability-metrics-microbenchmarks-benchstat` (13,005 words with code) and `go-profiling-pprof-flamegraphs-off-cpu-continuous` (10,937).

## Old headings of the benchmarking post

| Old heading | Decision | Where it went |
|---|---|---|
| Why fast benchmarks still ship slow code | cut | Folded into the last section's trap (a benchmark win is not a production win) |
| Efficiency signals: RED, USE and histograms | kept, shortened | "What do you measure in a running service?" (counter/gauge/histogram, mean vs p99, cardinality); USE and the Prometheus architecture figure cut |
| Container vs runtime CPU and memory | moved | Belongs to post 8 (runtime, GOMAXPROCS in containers); not covered here |
| Microbenchmarks that do not lie (setup in timer, dead-code elimination, observer effect, noise) | kept, new code | "How does a Go benchmark work" and "Why can a microbenchmark lie?"; new snippets (Join, Square), `GoP17BenchTraps` reused; StopTimer cost and cache-warming detail cut |
| Statistical proof with benchstat | kept, new code | "How do you compare two benchmark runs?" with real runs and the same-code-twice `~` check; Mann-Whitney detail cut to one clause |
| Macrobenchmarks: testing the whole service | cut / moved | One trap line in the last section; k6 and the Todo load test not needed for interviews |
| Key takeaways, Review questions | cut | `Remember this`, `Asked in interviews` |

## Old headings of the profiling post

| Old heading | Decision | Where it went |
|---|---|---|
| A program went from 25 seconds to 2.3 | kept, shortened | Opening of "How do you work on performance in production?" |
| What a profile is | kept, shortened | One sentence in "Which pprof profile..." and "How do you read a CPU profile" (sampling about 100 Hz) |
| Expose pprof safely | kept | "Which pprof profile answers which question?" + `GoP18Listeners` |
| Put the Todo service under load | cut | Todo service not needed; small programs used |
| Read a CPU profile, Flame graphs | kept, new code | "How do you read a CPU profile and a flame graph?" + `GoP18FlatCum` |
| Heap: allocated or alive? | kept, new code | "inuse vs alloc" + `GoP18HeapViews` |
| Goroutines, locks and blocking | kept | "The CPU profile looks idle..." (block, mutex, goroutine) |
| Waiting time that a CPU profile misses (fgprof) | kept, shortened | Same section, fgprof and `runtime/trace` as short paragraphs + `GoP18OnOffCpu` |
| Compare profiles, keep them; Keep profiles running | kept, shortened | "How do you work on performance in production?" (`-diff_base`, continuous profiling) |
| Key takeaways, Review questions | cut | as above |

## Old quiz topics (8 sets each)

| Topic | Decision |
|---|---|
| ns/op vs allocs, ResetTimer, b.Loop, sink variable, StopTimer | kept as ideas; new situations (Itoa fast path, in-place sort, ignored error) |
| benchstat `~`, `p`, `geomean`, `-count` | kept; new real benchstat output (map pre-sizing) |
| RED/USE, histogram vs summary, cardinality, percentiles | kept as ideas (counter rate, gauge-for-latency, buckets, averaged p99, coarse buckets); USE and container memory dropped |
| flat vs cum, flame graph, `-list` | kept; new profile output |
| alloc vs inuse, goroutine, block, mutex | kept; new programs |
| fgprof, `-diff_base`, continuous profiling | kept as the continuous-profiling and production questions |
| Macrobenchmark, k6 load test | cut |
