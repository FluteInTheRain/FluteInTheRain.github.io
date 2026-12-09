# Post 9 (`go-testing-table-tests`): kept / cut / moved

Old post: 8,902 words by `wc -w` (EN + VI, with code), 4 quiz sets of 5 questions (20 in total, about half on the `ai` track). New post: 4,505 prose words (EN 2,079 + VI 2,426), 12 question sections, 5 quiz sets of 5 (all `interview` track).
Drawn from: the test-accuracy parts of `go-observability-metrics-microbenchmarks-benchstat` (that file is not edited; its benchmark and metrics parts go to post 11).

## Old headings of `go-testing-table-tests.mdx`

| Old heading | Decision | Where it went |
|---|---|---|
| Hero crash test image, Google 16% flaky quote, "A test that fails for no reason..." | kept, shortened | Hero image kept; the 1.5% / 84% figures are told once, in the flaky-test section |
| TL;DR callout, "Two things to know" | cut | Replaced by a two-line intro; the Remember table recaps |
| Your first test (`Parse`, `Testparse`-style naming, `Errorf` vs `Fatalf`, `-v` output, `GoP06Files`) | kept, shortened | "How do you write and organise a Go test?"; adds the malformed-name check by `go vet` |
| Table-driven tests (+ `GoTableTestDemo`, `-run`, failure output) | kept, shortened | "What is a table-driven test?"; failing-case output dropped; loop-variable trap re-run under `go 1.21` and `go 1.27` |
| Error-message callout | cut (one sentence) | Last sentence of the first section |
| Helpers and fixtures (`t.Helper`, `package x_test`, `testdata`, `t.TempDir`, `t.Cleanup`) | kept, split | `t.Helper` / `t.Cleanup` / `TestMain` section; `package x_test` in the first section; `testdata` in the golden-file section |
| Running tests: flags (`-count=1`, cache, `-shuffle`, `-parallel`, `t.Parallel` one-liner) | kept, expanded | Flags table + shuffle replay; `t.Parallel` got its own section (defer vs Cleanup, Setenv panic, loop variable) |
| Coverage (+ `GoP06Coverage`) | kept, rewritten | "What does test coverage prove?" with a 100%-but-no-assertion example |
| Slow tests: `-short`, build tags, env var (+ `GoP06SlowTests`) | cut / shortened | `-short` is one row in the flags table; build tags and env-var skipping dropped (rarely asked); `GoP06SlowTests` figure dropped |
| Time without `time.Sleep` (+ `GoP06Time`, `Expired`) | kept, merged | Flaky-test section: sleep flake reproduced with `-count=50`, poll-to-deadline fix, pass the time in, new `testing/synctest` snippet |
| Testing HTTP handlers (`Hello` handler, recorder table test) | kept, rewritten | "How do you test an HTTP handler or client?" with a recorder case and a `httptest.NewServer` client case |
| `-race`: a first look (+ QuoteCard of the Go blog) | cut / merged | One row in the flags table and the "passes without `-race`" sentence; QuoteCard and the 42-races history dropped |
| Key takeaways, Review questions, Coming later | cut | Replaced by `Remember this` and `Asked in interviews` |

New sections with no old counterpart: fakes vs stubs vs mocks, golden files, fuzzing, example tests, `TestMain`.

## Parts drawn from `go-observability-metrics-microbenchmarks-benchstat`

| Old heading there | Decision | Where it went |
|---|---|---|
| Machine noise, run order, and input scaling (noisy runs, `-count=10`) | moved (one paragraph) | Trap of the flags section: benchmarks answer speed not correctness, repeat with `-count=10`, compare with `benchstat` |
| Statistical proof with benchstat | moved (one clause) | Same paragraph; the full treatment stays for post 11 |
| Setup leaking into the timer, dead-code elimination, `b.Loop`, observer effect and cache warming, RED/USE, containers, macrobenchmarks | not moved | Benchmark and metrics parts; belong to post 11 |

## Old quiz topics (4 sets, 20 questions)

| Old topic | Track | Decision |
|---|---|---|
| Test file names | interview | Reworked into the file-name / `Test` + lowercase question (re-verified) |
| `t.Errorf` versus `t.Fatalf` | interview | Kept as a basic question with a new snippet |
| `t.Helper` | interview | Reworked as a find-the-line question |
| Checking both directions of an error | ai | Cut (ai track not allowed) |
| One failure hides the others | ai | Cut |
| The test cache | interview | Kept, new situation (`-count=1`, env var) |
| `package port_test` | interview | Kept, as a "which names can it see" question |
| `t.Cleanup` order | interview | Kept, new snippet (LIFO, subtest) |
| Files in tests | ai | Folded into a `t.TempDir` question |
| A cached result that hides a change | ai | Merged with the cache topic |
| Passing the time in | interview | Reworked into a what-if on a clock |
| Build tags | interview | Cut with the post section (rarely asked); no quiz question |
| Sleeping to wait for background work | ai | Folded into flaky-test questions |
| A real server in a handler test | ai | Folded into `httptest` questions |
| Chasing 100% coverage | ai | Folded into the coverage questions |
| Race detector output | ai | Reworked as a predict question |
| Tests that depend on each other | interview | Kept via `-shuffle` |
| Parallel subtests and the loop variable | ai | Reworked as `go.mod` version question |
| Dropping `-race` from CI | ai | Cut |
| Keeping the quick loop fast | interview | Kept as a multi (`-short`, `-run`, `-count`) |
