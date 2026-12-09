# Pilot post 5 (`go-goroutines-channels-select`): kept / cut / moved

Old post: 4,763 prose words (EN 2,248 + VI 2,515), 12 headings, 4 quiz sets of 5 questions (20 in total, about half on the `ai` track).
Merged in: the nil-channel and `select` parts of `go-concurrency-scheduler-channels-context-mutexes` (that file is not edited).

## Old headings of `go-goroutines-channels-select.mdx`

| Old heading | Decision | Where it went |
|---|---|---|
| Uber story, "A service that kept growing..." (opening) | moved | Cut as an opening; the same case is told once, inside "How do you stop a goroutine, and what is a leak?" |
| TL;DR callout and Concepts box | cut | Replaced by a two-line intro; the Remember table at the end does the recap |
| Pike quote | cut | The barista figure and one sentence carry the same idea |
| Concurrency and parallelism | kept, shortened | "What is the difference between concurrency and parallelism?" |
| Starting a goroutine (+ `GoP07Wait`, WaitGroup demo, `Add` before `go`) | kept, shortened | "How do you run work in the background and wait for it?" |
| Why a goroutine is cheap (100,000 goroutines program) | cut | Two sentences (about 2 KB stack vs a thread's megabyte); no interviewer asks for the program |
| Channels (ping example) | cut | Folded into the unbuffered section |
| Unbuffered: sender and receiver meet (+ `GoP07Unbuffered`, deadlock program) | kept | "What is the difference between an unbuffered and a buffered channel?" |
| Buffered: a queue with a limit (len/cap program, `GoP07Buffer`) | cut / shortened | Program and `GoP07Buffer` dropped; buffer-size advice kept in 3 sentences |
| Closing a channel and ranging over it | kept, rewritten as a table | "What happens when you send to, receive from or close a closed or nil channel?" |
| Try it: producer and consumer (`GoProducerConsumerDemo`) | kept | Inside the buffered section |
| select: wait on several channels (`slowSquare` program, `GoP07Select`) | kept, rewritten | "What does select do?"; `slowSquare` program and `GoP07Select` dropped (the timeout is shown by the leak program instead) |
| Notification channels (`chan struct{}`, stop with close) | kept, shortened | Inside "How do you stop a goroutine..." (smaller, deterministic program) |
| Every goroutine needs a way to stop (timeout leak, buffer-1 fix, `GoP07Leak`, goroutineleak profile) | kept | Same section, with the Uber case |
| Channel or mutex? | kept, expanded | "Should I use a channel or a mutex?" with a one-line rule |
| Coming later in the series | cut | Links to old numbered posts; context and patterns are linked where they matter |
| Key takeaways, Review questions | cut | Replaced by `Remember this` and `Asked in interviews` |

## Parts merged from `go-concurrency-scheduler-channels-context-mutexes`

| Old heading there | Decision | Where it went |
|---|---|---|
| Loop variables in goroutines (go 1.21 vs 1.22 behaviour) | moved, new snippet | "What does this loop print?" (re-run with `go 1.21` and `go 1.27` in `go.mod`); `GoP13LoopVarCapture` not used |
| `select` chooses ready cases uniformly at random | moved (one sentence) | "What does select do?" |
| Disabling closed `select` branches with `nil` channels (+ `GoP13NilChannelSelect`) | moved, new deterministic snippet | "What does select do?" |
| `sync.Cond` broadcasts | not moved | Belongs with mutexes (post 6), left for that branch |
| Deadlocks (`String()` self-deadlock, etcd lock ordering) | not moved | Lock-ordering belongs with mutexes (post 6); this post gets the channel/WaitGroup deadlock and the double `Lock` in one line |

## Old quiz topics (4 sets)

| Old set | Topic | Decision |
|---|---|---|
| set-01 | main returns early, receive from closed, `Add` before `go`, WaitGroup misuse, `Wait` before receive | kept as direct questions; the WaitGroup/receive-order situations rewritten with new code |
| set-02 | unbuffered send, who closes, closed channel with a buffer, one send for three workers, big buffer as a fix | interview-track ones kept and re-verified; `ai` ones rewritten |
| set-03 | `chan struct{}` and close, two ready cases, sleep instead of waiting, consumer with no end, goroutineleak profile | kept (`chan struct{}`, random choice); others rewritten |
| set-04 | counting leaked goroutines, silent leaks, told-to-stop vs stopped, buffer of 1 with two sends, pool that never closes jobs | kept as ideas; every code sample is new |
