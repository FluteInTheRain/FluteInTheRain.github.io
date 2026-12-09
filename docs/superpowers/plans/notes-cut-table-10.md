# Post 10 (`go-http-service-net-http-json-middleware`): kept / cut / moved

Old post: 10,309 words by `wc` (a build-along service, `main.go` in parts, run, test, Docker). New post: 4,639 prose words (EN 2,236 + VI 2,403), 14 question sections.
Merged in: the stdlib-traps part of `go-production-stdlib-cpu-cache-gc-kubernetes` (sections 1 to 5; that file is not edited; its section 6, CFS and Kubernetes, goes to post 8).

## Old headings of `go-http-service-net-http-json-middleware.mdx`

| Old heading | Decision | Where it went |
|---|---|---|
| Cloudflare quote and "The default server waits for ever" | kept, shortened | Opening quote dropped; the Cloudflare warning is one sentence in "Which http.Server timeouts do you set?" |
| Overview paragraph (post links 4 to 8) and TL;DR / Concepts boxes | cut | Two-line intro; the Remember table does the recap |
| `GoP10Timeouts` (four clocks) | kept | Same section |
| What we are building (routes table, four-file layout) | cut | Routes appear in the routing snippet |
| The data and the store (`store`, mutex, struct tag note) | cut | One clause in the intro; mutex pattern is in the mutex post |
| Routing with method and path patterns (+ `GoP10Mux`) | kept, expanded | "How do you route requests with ServeMux?" (adds `{$}`, subtree, 405 `Allow`, DefaultServeMux trap) |
| JSON in, JSON out (`MaxBytesReader`, `DisallowUnknownFields`, 400 vs 422, `writeJSON` order; `GoP10Decode`) | kept | "How do you read and write JSON in a handler?" |
| Middleware (`chain`, order, `GoHttpRequestPathDemo`, requestID, `statusRecorder`, `GoP10Recorder`, `recoverPanic`) | kept, shortened | "What is middleware, and does the order matter?"; `requestID` code cut (one sentence in the context section); `recoverPanic` code cut (the demo and the trap keep the idea) |
| main: config, timeouts, graceful shutdown (`run`, four timeouts table, `GoP10Shutdown`, `getenv`) | kept, split | "Which http.Server timeouts do you set?" and "How do you shut a server down gracefully?"; `getenv` cut; `run()` rule kept as one trap |
| Run it (curl transcripts, port in use, 405 body) | cut / shortened | One 405 transcript kept; the rest dropped |
| Testing handlers with httptest (table test, 4 tests, `-race`) | kept, shortened | "How do you test a handler?" (one table test, recorder vs `NewServer`) |
| Ship it: one file, an empty image (Dockerfile, `FROM scratch`) | cut | Not a service interview topic here; deploy and containers belong to the packaging post |
| Key takeaways, Review questions, Coming later | cut | Replaced by `Remember this` and `Asked in interviews` |

## Parts merged from `go-production-stdlib-cpu-cache-gc-kubernetes`

| Old heading there | Decision | Where it went |
|---|---|---|
| Opening: CFS issue #33803 story | not moved | Belongs to post 8 (Kubernetes); not told here |
| 1. The default client never gives up (`GitHubCode`, `GoP14ClientTimeouts`) | moved | "Why is http.DefaultClient dangerous...?"; `GitHubCode` embed dropped, the `DefaultClient = &Client{}` fact is one sentence |
| 1. The server side (half-sent header, settings table) | moved, shortened | "Which http.Server timeouts do you set?" (trickle program kept; table reduced to `MaxIdleConnsPerHost` in the client trap) |
| 2. Response bodies: close, read to the end (`GoP14BodyDrain`, `GoHttpPoolLeakDemo`) | moved | "Why close and drain resp.Body?"; the 3-size table cut to the 5 MB run; `GoHttpPoolLeakDemo` not used |
| 2. `http.Error` does not stop the handler (`GoP14MissingReturn`) | moved | "Does http.Error stop the handler?" |
| 2. Rows and files | moved (two lines) | Trap in the body section and in the `database/sql` section |
| 3. A bare number is nanoseconds | moved | "Which time traps hit a service?" |
| 3. `time.After` in a loop (1.22 vs 1.27 heap) | moved, shortened | Same section; 1.22 run repeated (199.3 MB) and 1.27 (0.2 MB) |
| 4. JSON: embedded `time.Time` (#77), monotonic clock, `float64` into `any` | moved | "What are the common encoding/json traps?" and the time section; clock-escapement figure not used |
| 5. `database/sql` is a pool (fake driver, `GoP14SqlPool`, `rows.Err`, pool settings) | moved, shortened | "What should you know about database/sql?" |
| 6. Go in containers, CFS throttling (`GoP14CfsWindow`) and everything after | not moved | Post 8 |

## Old quiz topics

| Old set (go-http-service) | Topic | Decision |
|---|---|---|
| set-01 to set-04 (20 questions, 10 on the `ai` track) | server timeouts, routing, JSON guards, middleware order, shutdown, `FROM scratch` | `interview` ones kept as ideas (DefaultClient, 405, middleware order, shutdown); `ai` ones and `FROM scratch` dropped; every snippet is new |
| set-01..08 of the production post | default client, Transport, nil `resp`, keep-alive pool, drain, `http.Error`, `sql.Rows`, `time.After`, JSON numbers, embedded time, start-up ping, pool wait | Ideas mined: nil `resp` (s01q3), drain/leak (s02q4, s03q4), JSON numbers (s03q1), `sql.Open` (s02q5); the CFS/GOMAXPROCS and 1.22 timer questions are left for post 8; every code sample re-written |

New topics added by the quiz (not in the old posts): wildcard `{name...}` and pattern conflicts, `WriteHeader` and `Content-Type` after a write, body read twice by a middleware, `MaxIdleConnsPerHost` bursts, `WriteTimeout` shorter than a handler, `ErrServerClosed` with `main` exiting early, `Shutdown` deadline vs handler, `context.WithoutCancel`, `3.0` into an `int`, `omitempty` with pointers, `slog` `With` / `WithGroup`.
