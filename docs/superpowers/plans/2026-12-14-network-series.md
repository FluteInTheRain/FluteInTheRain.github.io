# Computer Networking series (14 posts) Implementation Plan

**Goal:** Publish a 14-post series, "Computer Networking for Senior SWE interviews", ladder-shaped (basic to senior), short
and visual, with a 25-question applied quiz per post.

**Spec (read first, authoritative):** `docs/superpowers/specs/2026-12-14-network-series-design.md`. This plan only orders
the work. Where this plan and the spec disagree, the spec wins; tell Khang.

**Architecture:** Same machinery as the Go / Arch / DDIA series: MDX posts in `src/content/blog/`, a `Series` entry in
`src/data/series.ts`, quiz data in `src/data/quiz/<slug>/set-0N.json` plus entries in `src/data/quiz/domains.ts`
(`QUIZ_MATRIX`, `QUIZ_APPLIED`, domain `interview`), SVG figures as Astro components, a ladder checker in `scripts/net/`.

**Tech stack:** Astro 7, React 19, MDX, `node:test`. No new dependencies.

## Global constraints (every task)

- **Short and visual (Khang 2026-12-14).** 1,800 to 2,800 prose words per post (EN + VI, code excluded), at most 6-7
  numbered sections, short sentences, one idea per section. **Every numbered section has at least one figure**
  (sequence diagram, packet/header layout, state machine, flow, before/after, annotated terminal output). Figures are
  drawn on the page with site tokens, never PNG infographics. Light and dark both correct. Check SVG labels for
  overflow in EN and VI.
- Bilingual: every visible string has EN and VI. Blog MDX switches language with `data-lang-en` / `data-lang-vi` spans;
  copy the exact pattern from a recent ladder post (read `src/content/blog/arch-thinking-like-an-architect.mdx` and one
  Go ladder post such as `go-errors-defer-panic.mdx` before writing).
- Ladder shape: numbered sections; first sentence of each section ties to the previous one; each section ends with
  `> **Say it in an interview:** ...` (English in both halves; VI label `> **Điểm cần nhớ khi phỏng vấn:** ...`);
  `## Remember this / Cần nhớ` = numbered list of 5-6 points; `## Asked in interviews / Câu hỏi phỏng vấn` = 5 `<InterviewQ>`
  with 3-point hints. No `Check yourself / Tự ôn`, no "prerequisites" or "next post" boxes, no "chapter N" framing, no
  Go-style "Short answer" labels.
- **Concept ledger:** a concept is taught in exactly one post (spec table). Earlier posts do not use later terms beyond
  one plain clause. `node scripts/net/ladder.ts <slug> --strict` must pass.
- **Real, sourced case per post** (verify from a primary write-up; drop what cannot be verified). Numbers come from a
  real local run (paste terminal output) or a cited source; invented numbers state their assumption in the sentence.
  Never label anything "illustrative". Never compare programming languages.
- Colours from CSS tokens (`var(--bg)`, `var(--text)`, `var(--border)`...), no hardcoded hex. Posts must work without
  JavaScript (progressive enhancement).
- Do not edit shared MDX components (`AnimatedFlow`, `DemoFrame`, `DiagramIcon`...). Icons only from
  `src/data/diagram-icons.ts` via `DiagramIcon`. Do not edit `backend-http-request-lifecycle` or the DDIA networking
  post; link to them.
- Quiz: 5 sets x 5 questions (`domain: 'interview'`), made of **2 direct "Must-know" sets** (Sets 01–02, first 10 questions, no scenario) + **3 distinct real-world scenario sets** (Sets 03–05, 15 questions, each opening with a system diagram figure), situations **outside** the post and the series, every question has `level` and `kind`,
  `explanation.reread.anchor` points to a real section. **Questions and scenarios must be language-agnostic and test networking/OS concepts rather than Go APIs.** Read the text of every option so `answer` matches
  `whyRight`/`whyWrong`.
- Stage only files that belong to the task. Commit per step, English messages (`content: ...`, `feat(scripts): ...`),
  ending with the Co-Authored-By line the session is given.
- Gate after every step: `npm run build` and `node --test` clean.
- Subagents: pass `model: sonnet` on every Agent call (memory rule). One owning agent per post. Waves of at most 8-10.
  Reviews are fact-only (ladder, sources and numbers, EN/VI parity, quiz on target), max 3 rounds, new diff only.
- Branching: work on `feat/network-series` (cut from `main`, already pushed). Post branches/worktrees may be cut from it
  and merged back into it. The series goes to `main` as **one PR**; wait for Khang to merge (`gh pr merge --merge
  --delete-branch` only when he says so; `gh` account for this repo is `FluteInTheRain`).

## Post briefs

Each owning agent gets its row plus the spec. Sections are a starting point (6-7 per post); keep the ladder order. "Figures"
lists the visual each section should have.

| # | Slug | Sections (ladder order) | Figures to draw |
|---|---|---|---|
| 1 | `net-what-the-network-is-for-a-programmer` | bytes between two machines; packets; layers (TCP/IP model, OSI as vocabulary only); address + port; socket; client/server in ~15 lines Go | two boxes with a wire; packet cut into pieces; layer stack with what each adds; address:port pairs; socket lifecycle diagram; annotated terminal output |
| 2 | `net-ip-subnets-nat` | IPv4 address; CIDR and subnet; private vs public; NAT and what it hides; MTU; IPv6 in one short section | address bit layout; subnet split bar; home network with NAT table; packet vs MTU fragmentation; IPv4/IPv6 side by side |
| 3 | `net-dns` | names vs addresses; resolver and recursion; record types; TTL and cache; UDP vs TCP; DNS as failure point | lookup sequence diagram; record table with examples; cache timeline with TTL; failure scenario map |
| 4 | `net-udp-and-tcp-connections` | UDP: send and forget; why a connection; 3-way handshake and why not 2; connection states; 4-way close | UDP datagram vs TCP stream; handshake sequence; why-not-2 failure diagram; state machine; close sequence |
| 5 | `net-tcp-reliability` | sequence numbers; ACK; retransmission; flow control window; congestion control; Nagle and delayed ACK | numbered byte stream; lost-packet timeline; sliding window; congestion window curve; Nagle timeline |
| 6 | `net-tcp-in-production` | file descriptor per connection (one clause); backlog and SYN queue; TIME_WAIT piling up; keep-alive; RST; timeouts; connection pool; `ss` | accept queue diagram; port-exhaustion picture; keep-alive timeline; RST cases; pool before/after; annotated `ss` output |
| 7 | `net-http-1-1` | request and response over TCP; methods; status codes (4xx vs 5xx, 502/503/504); headers; persistent connections; caching headers; CORS | message anatomy; method/idempotency grid; status-code map; connection reuse timeline; cache decision flow; CORS preflight sequence |
| 8 | `net-tls-and-https` | why plain HTTP is readable; encryption and certificates; chain of trust; TLS 1.2 vs 1.3 handshake; RTT cost; resumption; SNI; mTLS | eavesdropper picture; chain diagram; two handshake sequences with RTT count; resumption shortcut; annotated `openssl s_client` |
| 9 | `net-http-2-http-3-quic` | one request at a time costs round trips; multiplexing; HOL blocking at HTTP and TCP level; QUIC over UDP; 0-RTT; migration | 1.1 vs 2 request timelines; stream frames; HOL blocking before/after; QUIC handshake vs TCP+TLS |
| 10 | `net-proxies-and-load-balancers` | forward vs reverse proxy; L4 vs L7; algorithms; health checks; client IP (X-Forwarded-For, PROXY protocol); TLS termination; CDN | proxy topologies; L4 vs L7 packet view; algorithm comparison; health-check loop; header chain; CDN cache hit/miss path |
| 11 | `net-websocket-sse-grpc` | long-lived connections; WebSocket upgrade; SSE; gRPC on HTTP/2; streaming kinds; LB/proxy pitfalls | upgrade sequence; push vs poll timelines; gRPC stream types; idle-timeout trap |
| 12 | `net-server-io-epoll` | blocking I/O; thread per connection and its cost; non-blocking; select/poll/epoll; event loop; C10K; fd limits | thread-per-connection vs event loop; readiness list vs scan; event-loop cycle; fd limit error with `ulimit` output |
| 13 | `net-reliable-systems-on-unreliable-networks` | timeouts; retry with backoff and jitter; idempotency; circuit breaker; backpressure; partial failure; real outage | retry storm vs jittered retry; breaker state machine; idempotency key flow; failure-mode matrix |
| 14 | `net-debugging-and-mock-interview` | find the layer; `ping`/`traceroute`; `dig`; `curl -w` timings; `ss`; `tcpdump`; "type a URL" end to end; how senior rounds run | layer-by-layer decision tree; annotated `curl -w` breakdown; annotated packet capture; whole URL journey diagram with links back to posts 1-13 |

## Tasks

### Task 1: Tooling and series skeleton (one agent, no content yet)

- [ ] Read the spec, `scripts/go/ladder.ts` + test, `scripts/arch/ladder.ts` + test, `src/data/series.ts` (the `ddia` and
      Go entries) and `src/data/quiz/domains.ts` (`QUIZ_MATRIX`, `QUIZ_APPLIED`, domain list).
- [ ] Create `scripts/net/ladder.ts` + `scripts/net/ladder.test.ts` by **copying** the Go/Arch pattern (do not refactor
      theirs). The concept ledger from the spec is data inside the script; checks: no later-post term used beyond one
      clause per half, EN/VI same section numbers. Test with `node --test scripts/net/ladder.test.ts`.
- [ ] Complete the concept ledger: grep `src/content/blog/backend-http-request-lifecycle.mdx` and the DDIA networking
      post for overlapping terms and record in the script what this series teaches (the old posts are not edited).
- [ ] Add the `net` series to `src/data/series.ts` with 14 parts as drafts, per-part `topic`/`hook`, tagline and pitch in
      the same tone as other series (short, interview-oriented). Series id `net`.
- [ ] Add placeholder entries in `QUIZ_MATRIX`/domain `interview` only when each post lands, not now.
- [ ] `npm run build` + `node --test` clean. Commit `feat(scripts): add networking ladder checker and series skeleton`.
- [ ] Source the real cases: for each post, find one primary write-up, record title, author, URL and the one fact to use
      in `docs/superpowers/notes/net-cases.md`. Drop any that cannot be verified. Candidates (unverified): Facebook
      October 2021 outage (link to the existing backend post instead of retelling), AWS us-east-1 DNS outage October
      2025, Cloudflare and GitHub post-mortems on connection/timeout failures.
- [ ] Commit `docs: networking series case notes`.

### Task 2: Pilot post 1 (one agent)

- [ ] One owning agent for post 1, given: spec, the post brief row, the concept ledger, Task 1 notes, one Arch ladder post
      and one Go ladder post as shape models.
- [ ] Writes: the MDX (EN + VI), figure components, the 5-set quiz (25 questions, five set-diagram figures), the
      `QUIZ_MATRIX` / `QUIZ_APPLIED` / domain (`interview`) entries.
- [ ] Gates: `node scripts/net/ladder.ts <slug> --strict`, `node scripts/go/prose-words.ts` shows 1,800-2,800 words,
      figure per section verified by reading the MDX, SVG overflow scan, `npm run check:quiz-mix <slug>` on target,
      `npm run build`, `node --test`, 360px and dark mode spot check.
- [ ] One fact-only reviewer (Sonnet). Fix; max 3 rounds.
- [ ] **Stop and ask Khang to review post 1 on the local dev server.** After approval the shape is frozen;
      later change requests apply to all posts in one pass.

### Task 3: Remaining posts (waves of at most 8-10)

- [ ] Wave A: posts 2, 3, 5, 6, 7, 8. Wave B: posts 9, 10, 11, 12, 13. Same gates and reviewer as Task 2. Post 14 is
      written last (Task 4) because it links back to all posts.
- [ ] Each owner keeps its post inside the word range and cuts detail rather than running long.
- [ ] After each wave: `node scripts/net/ladder.ts --all --strict`, `npm run build`, `node --test`.

### Task 4: Post 14, series wrap-up, PR

- [ ] Post 14 (`net-debugging-and-mock-interview`): the "type a URL" journey with a link to the post that teaches each
      step; tools post; how senior rounds run.
- [ ] Update `series.ts` blurbs, acts and hooks to the final content; remove draft flags if the series uses them.
- [ ] Grep the repo for links to the new slugs and anchors; check the series page, prev/next, archive, RSS.
- [ ] `CHANGELOG.md` entry (Vietnamese, newest on top: đã làm / ai quyết / chưa chốt). Add the series to the lists in
      `AGENTS.md` ("Khuôn cuối bài" paragraph) as done. Add a work-log entry per the global rule.
- [ ] Full gates: build, `node --test`, `node scripts/net/ladder.ts --all --strict`, `npm run check:quiz-mix` for all 14
      slugs, SVG overflow scan, 360px, dark mode, no console errors.
- [ ] Push and open one PR into `main` (`gh` account `FluteInTheRain`); PR body ends with the Claude Code attribution line.
      **Wait for Khang to merge.**

## Open items for Khang (do not decide silently)

- Order and set of the 14 posts is final per the spec; ask before adding or dropping one.
- Whether to survey specific Vietnamese companies (Glassdoor, TopDev, Facebook groups) for real question lists: not done,
  not claimed anywhere in the posts.
- Real cases are unverified until Task 1 sources them.
