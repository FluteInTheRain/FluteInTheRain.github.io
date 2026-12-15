# Computer Networking series for Senior SWE interviews: 14 posts, one ladder

Date: 2026-12-14. Status: **approved (2026-12-15: Go samples, 2-section end block, `interview` quiz domain, Post 1 pilot first).**
Follows the ladder shape of `2026-12-14-go-series-ladder-rewrite-design.md` and `2026-12-14-arch-series-ladder-rewrite-design.md`,
and the post-end block and quiz standard of `2026-12-04-review-block-and-applied-quiz-template.md`. Everything in those
documents holds unless this one changes it.

## Intent

Khang (2026-12-14) wants a new series on computer networking to prepare for **Senior Software Engineer** interviews,
going from basic to advanced, with each part standing on the one before.

A survey of Vietnamese sources (2026-12-14: Viblo, ITViec, KungFuTech, the `come-to-senior-backend` GitBook, GitHub
question lists, plus English interview guides) found:

- No Vietnamese source targets Senior SWE networking. What exists is scattered explainers, a backend question list, and
  Network Engineer lists (router, switch, VLAN), which do not fit a software engineer.
- Questions at senior level are not harder in concept. They go deeper: "why", "what does it cost in round trips", "what
  breaks and how do you see it".
- "What happens when you type a URL" is the spine; most topics hang off it.
- Least covered in Vietnamese: TCP beyond the handshake (congestion control, TIME_WAIT, backlog), QUIC/HTTP/3, epoll.
- **Not verified** (no source found): the real questions of specific Vietnamese companies (VNG, Grab VN, Shopee, Momo,
  ZaloPay) and of bank/fintech senior rounds. The series does not claim to cover them.

Khang picked approach A (2026-12-14): **one series of about 14 posts in the ladder shape**, covering protocols and
operations together, rather than two series or a short 9-post series.

## Goals

- Every post reads like one chapter of a book: sections go from a root idea to the traps, each section's first sentence
  ties it to the one before, each section ends with an English interview line.
- **No concept is used before it is taught; a concept is taught in exactly one post** (concept ledger below, enforced by
  a checker script).
- A reader who finishes post 14 can answer, with numbers and failure modes, the questions in the survey above.
- Every post ends with `Remember this / Cần nhớ` (numbered list of 5-6 points) and `Asked in interviews / Câu hỏi phỏng vấn` (5 `<InterviewQ>` with 3-point hints), and has the 25-question applied quiz (5 sets, `interview` domain).

## Non-goals

- Network Engineer material: routing protocols, BGP internals, switching, VLAN, wireless, firewalls as products. BGP and
  routing appear in one plain clause where a real case needs them (for example DNS going dark), never as a section.
- Teaching programming. The reader knows basic programming (memory rule).
- Comparing programming languages (rule from 2026-11-23). Comparing protocols (TCP vs UDP, HTTP/1.1 vs 2 vs 3) is the
  subject, not a violation.
- Security as a field. TLS is taught as "how a connection becomes private and authenticated"; attacks, WAF, DDoS
  defence are out.
- Changing existing posts. `backend-http-request-lifecycle` and `trouble-with-distributed-systems-networks-clocks-fencing`
  stay as they are; the new series may link to them. If a later pass finds contradictions, that is a separate change.

## Anti-goals (a failure even if it builds)

- A post that is a flat list of interview questions with sentences glued on top.
- A section that needs a concept the ledger places in a later post.
- A section that only repeats what `backend-http-request-lifecycle` already says, without going deeper.
- Numbers (RTT counts, timeouts, window sizes) that are neither measured on a real machine nor cited. Invented numbers
  state their assumption in the sentence ("assume a 100 ms RTT"), and never carry an "illustrative" label.
- Infographic-style PNGs. Diagrams are drawn on the page with site tokens (memory rule).
- A long post, or a section with no figure. Short and visual beats complete.
- EN and VI halves telling different stories or in a different order.

## The ladder

Slugs use the prefix `net-`. Root idea = where the first section starts. Order is final unless Khang changes it.

| # | Slug | Root idea | Climbs to |
|---|---|---|---|
| 1 | `net-what-the-network-is-for-a-programmer` | Two programs on two machines can only exchange bytes | packets, layers (TCP/IP model; OSI only as vocabulary), address + port, socket, a client and a server in a few lines |
| 2 | `net-ip-subnets-nat` | A machine needs an address to be found | IPv4, CIDR and subnet, private vs public, NAT and what it hides, a short IPv6 section, MTU |
| 3 | `net-dns` | People use names, packets use addresses | resolver and recursion, record types, TTL and caching, why DNS uses UDP and when TCP, DNS as a failure point |
| 4 | `net-udp-and-tcp-connections` | A socket needs a transport: send and forget, or a connection | UDP, the TCP 3-way handshake (and why not 2), connection states, 4-way close |
| 5 | `net-tcp-reliability` | A connection must deliver every byte in order over a lossy path | sequence numbers, ACK, retransmission, flow control (window), congestion control, Nagle and delayed ACK |
| 6 | `net-tcp-in-production` | Connections are a limited resource on a real server | TIME_WAIT, backlog and SYN queue, keep-alive, RST, timeouts, connection pooling, `ss` |
| 7 | `net-http-1-1` | A request and a response over one TCP connection | methods, status codes (4xx vs 5xx, 502/503/504), headers, persistent connections, caching headers, CORS |
| 8 | `net-tls-and-https` | HTTP over TCP is readable by everyone on the path | encryption, certificates and chains, TLS 1.2 vs 1.3 handshake, cost in RTT, session resumption, SNI, mTLS |
| 9 | `net-http-2-http-3-quic` | One request at a time per connection wastes round trips | multiplexing, head-of-line blocking at HTTP and TCP level, QUIC over UDP, 0-RTT |
| 10 | `net-proxies-and-load-balancers` | A server is rarely reached directly | forward vs reverse proxy, L4 vs L7, algorithms, health checks, client IP (X-Forwarded-For, PROXY protocol), TLS termination, CDN |
| 11 | `net-websocket-sse-grpc` | Request/response is not the only shape of traffic | long-lived connections, WebSocket upgrade, SSE, gRPC on HTTP/2, streaming, LB and proxy pitfalls |
| 12 | `net-server-io-epoll` | One server, very many connections | blocking vs non-blocking I/O, select/poll/epoll, event loop, C10K, file descriptors and limits, thread-per-connection cost |
| 13 | `net-reliable-systems-on-unreliable-networks` | The network will be slow, lossy or gone | timeouts, retry with backoff and jitter, idempotency, circuit breaker, backpressure, partial failure, real outages |
| 14 | `net-debugging-and-mock-interview` | A failure you must locate layer by layer | `ping`, `traceroute`, `dig`, `curl -w`, `ss`, `tcpdump`/Wireshark, reading a trace; "type a URL" end to end; how senior rounds run |

Why this order: sockets before addresses before names (a name is only useful once an address exists); UDP before TCP so
"connection" has something to contrast with; TCP reliability before TCP in production; HTTP only after TCP (HTTP/1.1
costs are TCP round trips); TLS after HTTP (it wraps it); HTTP/2/3 after TLS (QUIC folds TLS in); proxies after all
protocols they terminate; server I/O after proxies (the proxy is itself a many-connection server); reliability patterns
use everything; post 14 pulls the whole ladder into debugging.

### Concept ledger (taught in exactly one post)

The builder completes this for every post during the plan step and keeps it in the plan. First draft:

| Concept | Taught in | May appear earlier as |
|---|---|---|
| packet, layer, port, socket | 1 | n/a |
| CIDR, NAT, MTU | 2 | one plain clause in 1 ("your address is private; more in post 2") only if unavoidable |
| DNS, TTL | 3 | n/a. Later posts say "the name is resolved" |
| handshake, connection state, TIME_WAIT as a state name | 4 (states) | 6 teaches why TIME_WAIT piles up; 4 only names it in the state list |
| window, congestion control, retransmission | 5 | n/a |
| backlog, keep-alive, RST, connection pool | 6 | n/a. Post 7 may say "the connection is reused" without teaching pools |
| status codes, headers, CORS | 7 | n/a |
| certificate, handshake RTT cost | 8 | n/a |
| multiplexing, HOL blocking, QUIC | 9 | 5 may name "head-of-line blocking in TCP" as the concept's origin; 9 owns the HTTP/QUIC side |
| L4/L7, X-Forwarded-For, CDN | 10 | n/a |
| WebSocket, SSE, gRPC | 11 | n/a |
| epoll, event loop, file descriptor | 12 | 6 may say "each connection uses one file descriptor" in one clause |
| backoff, idempotency, circuit breaker | 13 | n/a |
| tcpdump, traceroute | 14 | `ss`, `dig`, `curl -w` are used earlier where their post teaches the thing they show |

Ladder strictness is the rule in the Go spec's "Decisions after the builder check": judged on what the reader must
understand, a plain-words gloss of at most one clause once per post is allowed.

## Section shape, end of post, length

As in the Go spec ("Section shape", "End of post"), with these differences:

- Numbered headings name the topic, not a question. Link sentence first, plain explanation, then code/figure/table, then
  the trap, then `> **Say it in an interview:** ...` (English in both halves; VI label "Điểm cần nhớ khi phỏng vấn").
- End block follows the Go/Arch/DDIA ladder 2-section shape: `## Remember this / Cần nhớ` (numbered list of 5-6 points) and `## Asked in interviews / Câu hỏi phỏng vấn` (5 `<InterviewQ>`, 3-point hint each). No `Check yourself / Tự ôn`.
- **Short and easy to remember (Khang 2026-12-14).** Length target **1,800 to 2,800 prose words** (EN + VI, code
  excluded), well under the Go/DDIA posts. Short sentences, one idea per section, at most 6-7 numbered sections. Cut a
  trap or detail rather than run long; depth comes from the series, not from one post.
- **Every section has a visual (Khang 2026-12-14).** Each numbered section carries at least one figure: a sequence
  diagram, packet/header layout, state machine, flow, before/after, or annotated terminal output. A section with only
  prose and a table is not done. Figures are drawn on the page with site tokens (no PNG infographics), light and dark,
  labels checked for overflow in EN and VI. Density therefore lands near 1 figure per 120-180 words, higher than the
  usual 200-250 rule; the usual rule is a floor, not a target. Figures are the main way the post teaches, text
  supports them. Code and terminal output do not count as figures unless annotated.
- Memorable by design: each section ends with its one-line interview sentence, and `Remember this` is 5-6 points.
- Every post has at least one **real, sourced case** (memory rule: real incidents over analogies). Candidate cases to
  **verify before use** (not yet checked): the October 2021 Facebook outage (DNS and BGP; already told in the backend
  post, so link there and tell a different case in the series), the October 2025 AWS us-east-1 outage (DNS), the 2012
  Linux leap-second and similar. The builder sources each case from a primary write-up and drops any that cannot be
  verified.
- Posts do not say "chapter N of the book". Sources go in References (memory rule).

## Code and measurements

- Tools shown are shell tools (`curl -v`, `curl -w`, `dig`, `ss`, `tcpdump`, `openssl s_client`). Small socket and
  server samples are in **Go** (stdlib `net`, ~15 lines, matching the Backend-Go and Go series, with no dependency cost).
- Any number in a post (RTT, handshake count, timeouts, connections) comes from a real run on the author's machine or a
  cited source. Runs go through the scratchpad, results are pasted as terminal output. No invented benchmarks.
- No new dependencies.

## Quiz

- 25 questions, 5 sets of 5: **2 direct "Must-know" sets** (Sets 01–02, 10 questions testing core concepts every candidate must know cold, no scenario) + **3 distinct real-world scenario sets** (Sets 03–05, 15 questions, each opening with a system diagram of its situation). All situations are **outside** the post and outside the series: no renamed post case, no "what does the post say". Three different settings per post.
- **Language-agnostic networking focus:** Go is only used for illustrative code inside posts; quiz questions and scenarios must test **computer networking and OS socket concepts**, not Go-specific APIs or syntax.
- Each question has `level` and `kind` (basic/why/predict/diagnose/whatif) per the quiz-matrix v2. Domain **`interview`** in
  `src/data/quiz/domains.ts` (all 25 questions `track: 'interview'`, no `track: 'ai'` questions, matching the Go and Backend-Go series).
- `QUIZ_MATRIX` and `QUIZ_APPLIED` entries per post; `npm run check:quiz-mix <slug>` says "on target" and `node --test`
  is clean. Read the text of every option to confirm `answer` matches `whyRight`/`whyWrong`.
- Questions link into sections through `explanation.reread.anchor` (checked by `src/utils/quiz.test.ts`).

## Tooling

- `scripts/net/ladder.ts <slug>|--all --strict` reads the concept ledger (stored as data in the script) and fails when a
  post's EN half uses a term the ledger places in a later post. Test file `scripts/net/ladder.test.ts` in `node:test`.
  Same pattern as `scripts/go/ladder.ts` and `scripts/arch/ladder.ts`; copy, do not refactor them.
- Word counter: reuse `scripts/go/prose-words.ts` as-is.

## Approaches (decided 2026-12-14)

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| **A** | **One series, 14 posts, ladder shape, protocols and operations together** | Deepest; most work; matches the format Khang already chose for Go, Arch and DDIA | **Picked by Khang** |
| B | Two series, "Protocols" (8) and "Operations" (6) | Easier to split into waves, but the ladder breaks across series | Not picked |
| C | One compact series of about 9 posts, most-asked topics only | Fast, but drops TCP internals, QUIC and epoll, the least covered in Vietnamese | Not picked |

## Order of work

1. Khang approves this spec. Then `docs/superpowers/plans/2026-12-14-network-series.md` (English, checkbox steps) with
   the full concept ledger and the real-case candidates sourced.
2. `scripts/net/ladder.ts` with tests, and the `series.ts` entry with 14 parts as **drafts** (Astro dev shows drafts, so
   counts differ from the built site; KB note `portfolio-astro-dev-shows-drafts`).
3. **Pilot: post 1 only** (`net-what-the-network-is-for-a-programmer`), reviewed by Khang on the local dev server. After approval the shape is frozen.
4. Remaining posts in waves of at most 8-10, one owning Sonnet subagent per post (memory rule), each given the ledger,
   this spec and the pilot as the model. Reviews are fact-only: ladder, sources and numbers, EN/VI parity, quiz on
   target. Round limits follow the project's review rules (max 3 rounds, new diff only).
5. Last: post 14 links back to the post that teaches each answer; `series.ts` blurbs and acts; link check;
   `CHANGELOG.md` (Vietnamese); work-log; then one PR to `main`. Khang merges.
6. Gate every step: `npm run build`, `node --test`, SVG overflow scan on new figures, 360px and dark mode spot check.

## Decisions that are AI's calls (Khang to correct)

- Slug prefix `net-`, 14 posts in the order above.
- Go (stdlib `net`) for socket and server samples; shell tools for everything observable.
- Domain `interview` for the quiz (all 25 questions `track: 'interview'`, no `track: 'ai'`).
- Post 2 includes a short IPv6 section and MTU, post 6 owns TIME_WAIT/backlog, post 9 owns QUIC, post 12 owns epoll.
- Out of scope: routing/BGP internals, wireless, firewall products, security attacks.
- The existing two networking-adjacent posts are linked, not edited.

## Left to the builder

- Exact section order inside each post, as long as it follows the ladder.
- Wording of link sentences and interview lines.
- Which real cases to use, once sourced and verified.
- Series tagline, pitch, acts and blurbs.
