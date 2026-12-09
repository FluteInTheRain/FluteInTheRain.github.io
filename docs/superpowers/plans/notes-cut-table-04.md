# Post 4 (`go-errors-defer-panic`): kept / cut / moved

Old post: 8,398 words by `wc` (about 7,900 prose words, EN + VI), 6 headings + Key takeaways + Review questions, 4 quiz sets of 5 questions (20 in total, 12 on the `ai` track or an `ai-*` type).
New post: 4,441 prose words (EN 2,173 + VI 2,268), 12 question sections + Remember + Asked in interviews. Quiz: 25 questions, 5 sets, all `interview`.
Read, not edited: the typed-nil section of `go-abstractions-interfaces-generics-errors.mdx` (that file is untouched).

## Old headings

| Old heading | Decision | Where it went |
|---|---|---|
| gVisor opener, "fsync returned 0..." (+ `GoP05Fsync`) | moved | Told once, inside "Why must you check the error from Close?" (shortened: dropped PR #16044 detail) |
| Pike quote, TL;DR callout, Concepts box | cut | Two-line intro; the Remember table does the recap |
| Errors are values (`strconv.Atoi` program, "Go team chose this on purpose") | kept, shortened | "How does Go report an error?" |
| Creating, wrapping and checking errors (three-layer chain, `%v` program) | kept, merged into one program | "How do you add context to an error?" (+ `GoErrorChainDemo`) |
| `errors.As`: when the error carries data | kept | "Is or As: how do you check a wrapped error?" (added: target must be non-nil pointer, pointer-receiver match) |
| `errors.Join` | kept | "How do you return several errors at once?" (added: nil handling, `Unwrap() []error`) |
| Handle an error once (+ `GoP05LogOnce`) | kept | "Should you log an error or return it?" with the `_` rule |
| defer: cleanup you cannot forget, defer in a loop (+ `GoP05DeferLoop`) | kept | "In what order does defer run...?" |
| Closures: a function written inline (+ `GoP05DeferClosure`) | kept, shortened | Same section (closure vs argument snapshot, one program) |
| Named results and the `err` they keep (+ `GoP05NamedResult`) | kept | "Why does my function return a nil error after a failure?" (added: `result parameter err not in scope at return`) |
| Check the error from Close on files you wrote | kept | "Why must you check the error from Close?" |
| panic and recover (+ `safeDivide`, net/http boundary, goroutine note) | kept, split in two | "What do panic and recover do...?" and "What can recover not catch?" |
| Key takeaways, Review questions, Coming later | cut | `Remember this` and `Asked in interviews` |

## Brought over from `go-abstractions-interfaces-generics-errors`

| Old heading there | Decision | Where it went |
|---|---|---|
| Runtime interface headers and the typed-nil trap | moved (idea only, new snippet) | "Why is my error not nil when I returned a nil pointer?"; the `iface`/`eface` runtime layout and nil receivers are not brought over (internals nobody asks) |

## New in this post (asked in interviews, not in the old post)

- Sentinel error vs custom error type (table), re-panic, `recover` called one call too deep returns `nil`, `panic(nil)` becoming `*runtime.PanicNilError`, fatal errors that `recover` cannot catch (`concurrent map writes`, deadlock), `os.Exit` skipping defers.

## Old quiz topics (4 sets, 20 questions)

| Old topic | Decision |
|---|---|
| How a function reports failure; wrapped with `%w` and `errors.Is`; `==` false after wrap | kept as direct questions (set 1, set 2) |
| ai-review: wrapped error and a status code; named result returns nil | rewritten as new code (typed nil / shadowed `err` shapes) |
| When a deferred call runs; where `recover` must be called; closure output | kept as ideas, new code |
| ai-review: `defer` in a loop with a 64-file limit; ai-advice: every layer logs | rewritten as interview situations with new code |
| Why `defer f.Close()` is risky on written files; `recover` and goroutines | kept, new code |
| ai-advice: `panic` for a missing user; `defer func(){ recover() }()` on every method; ai-advice on logging in a sync helper | dropped as AI-advice; the ideas (panic is for bugs, swallowed recover hides bugs) appear as what-if questions |
| ai multi: saveReport with `errors.Is` | rewritten as a new multi question |
| Timing a function with `defer` (argument evaluated at the `defer` line) | kept as an idea, new code |
| `errors.As` with value vs pointer type | kept as an idea, new code |
