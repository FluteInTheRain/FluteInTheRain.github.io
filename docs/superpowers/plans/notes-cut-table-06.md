# Post 6 (`go-context-timeouts-mutexes`): kept / cut / moved

Old post: 4,246 prose words (EN 2,091 + VI 2,155; 7,376 words in the file with code), 14 headings, 8 quiz sets of 5 (half on the `ai` track).
Now: EN 2,207 + VI 2,393 = 4,600 prose words (`scripts/go/prose-words.ts`), 5 quiz sets of 5, all `interview`.
Merged in: the data-race, `sync.Cond` and lock-ordering parts of `go-concurrency-scheduler-channels-context-mutexes` (that file is not edited). Its GMP scheduler part is left for post 8; its nil-channel, `select` and loop-variable parts are already in the pilot (post 5).

## Old headings of `go-context-timeouts-mutexes.mdx`

| Old heading | Decision | Where it went |
|---|---|---|
| Relay-baton hero, `context` quote, "The request is over, but your background work still thinks it is running" (opening, issue #30287) | moved | The hero stays. The case is told once, in "Why did my background work die when the request ended?" |
| `GoP08RequestEnd` figure | cut | Same idea as `GoP08BackgroundTimeline`, which stays |
| TL;DR callout, Concepts box, "You should already know goroutines..." | cut | Two-line intro and the Remember table |
| context: passing "stop" down the call chain (+ `GoTimeoutCascadeDemo`) | kept, shortened | "What is a context for, and where does it go?" (new, smaller program: no three-function chain, no `%w` wrapping); the demo is dropped |
| A timeout that reaches the innermost call, `defer cancel()` | kept, split | The program above; "WithCancel, WithTimeout, WithDeadline: which one, and why `defer cancel()`?" |
| Canceling on demand (two workers, `WaitGroup`, `GoP08ContextTree`) | kept, rewritten | "How does cancellation travel through a tree of contexts?" with a new program (deadline inherited, cancel goes down only); the figure stays |
| Values: use sparingly (`ctxKey`) | kept, shortened | "What belongs in `WithValue`, and what does not?" (adds the plain-string-key trap, shadowing) |
| The wrong context: background work that dies with the request (`httptest` program, `WithoutCancel`) | kept, shortened | "Why did my background work die...": `httptest` program dropped, `WithoutCancel` shown in 4 lines |
| Locks: one goroutine at a time (concurrent map writes, `Mutex`, `defer Unlock`, `RWMutex`, `Cache`) | kept, shortened | "Mutex, RWMutex and `defer Unlock`..." (one `RWMutex` struct; crash mentioned in one sentence); `GoP08MutexTimeline` stays |
| A copy of a map is not a copy of its data (+ `GoP08MapHeaders`) | cut to one line | One bullet in the Mutex traps; figure dropped |
| Never copy a sync type (+ `GoP08ValueReceiver`, `go vet`) | kept, shortened | "Why must a mutex never be copied?" with a one-call program |
| WaitGroup: Add before `go`, not inside | moved / shortened | Already in the pilot; here only a link, plus new traps (negative counter, reuse, no context, `wg.Go`) |
| Channel or mutex? | kept, expanded | "Should I use a channel or a mutex?" as a 7-row table |
| Key takeaways, Review questions, Coming later in the series | cut | `Remember this` and `Asked in interviews` |

## Parts merged from `go-concurrency-scheduler-channels-context-mutexes`

| Old heading there | Decision | Where it went |
|---|---|---|
| Data races, race conditions, and the memory model (`i++`, mutex, race condition, `GoP13RaceVsCondition`) | moved, new programs | "What is the difference between a data race and a race condition?" (1000 goroutines `n++`; check-then-act `Account`); figure not used |
| Happens-before guarantees in the Go Memory Model | cut | No interview question needs the formal rules at this level |
| Repeated broadcasts with `sync.Cond` | moved, new smaller program | Last section, "...what is `sync.Cond` for?" |
| Hidden data races inside `append` | cut | Not asked; the lesson (shared slice header) is one bullet in the Mutex traps |
| Side effects of `fmt.Sprintf` and `String()` (self-deadlock) | cut | Double `Lock` deadlock is a bullet in the Mutex traps |
| Lock-ordering deadlocks in `etcd` (`#11817`, `#10492`, signal-box figure) | moved, shortened | Lock-ordering section; `#11817` told once, `#10492` dropped, figure dropped; new two-mutex program |
| Synchronization tools table (`Mutex`, `RWMutex`, `Cond`, `atomic`, channels) | moved | "Should I use a channel or a mutex?" table and the traps in each section |
| New (not in the old posts) | added | `sync.Once` / `OnceValue`, `sync/atomic`, `context.Cause` and `WithCancelCause`, race detector cost and limits, `wg.Go` |

## Old quiz topics

| Old set (post 6 quiz) | Topic | Decision |
|---|---|---|
| set-01 | timeout reaches the innermost call, `ctx.Err()`, forgetting `Done` | kept as direct questions; programs rewritten |
| set-02 | request context cancelled at return, values and key types | kept, new situations |
| set-03 | map without lock, copying a map, copying a `sync` type, channel or mutex | kept; copy-a-sync-type with new code |
| set-04 | `Add` inside the goroutine, wrong context for background work, values | `Add` is in the pilot; the rest rewritten |
| Old concurrency quiz sets 2, 3 | data race vs race condition, happens-before | race vs condition kept; happens-before dropped |
| Old concurrency quiz sets 5 to 8 | `select`, nil channel (pilot), `sync.Cond`, `append` race, `String()` deadlock, etcd lock order | `Cond`, lock order, `append` race kept in new shapes |
| Old concurrency quiz sets 1, 4, 7, 8 | GMP scheduler, loop variables, workload sizing | not here (post 8, pilot) |
