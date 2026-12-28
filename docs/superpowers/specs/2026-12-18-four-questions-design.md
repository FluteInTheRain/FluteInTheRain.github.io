# Four questions per concept: why, what, how, when (all technical series)

Date: 2026-12-18. Status: **done for Backend with Go and Gin (PR #167). Khang (2026-12-18): apply to this series only; Net, Go, Arch and DDIA keep their current format.**
Decision (Khang, 2026-12-18): every concept in the technical series is taught by answering four questions, not only
"what is it": **Why does it exist? What problem does it solve? How does it work inside? When to use it, and when not?**
Scope: Backend with Go and Gin (12) only. Originally planned for Networking, Go, Software Architecture and DDIA too;
Khang narrowed it after the Backend rollout. Not in scope: AI trading (later), UI/UX, stocks-basics, series order, slugs, series.ts, quiz content.

## Section format (per numbered section = one concept)

The growing-problem template stays (opening table, one running scenario, one concept per section, end block).
Inside each numbered section, four bold lead-ins in this order, EN / VI:

1. `**Why it exists.**` / `**Vì sao có nó.**`: the gap the running scenario hits now, or the root cause; 1-3 sentences.
   Real cases that motivate the concept go here.
2. `**What it solves.**` / `**Nó giải quyết gì.**`: name the concept (bold the term once) and the one problem it removes;
   1-2 sentences. Replaces the old `**The core idea:**` line (delete that line).
3. `**How it works.**` / `**Bên trong chạy thế nào.**`: mechanism, figure, code, terminal captures, then trap bullets.
4. `**When to use it, when not.**` / `**Khi nào dùng, khi nào không.**`: exactly two bullets,
   `- Use it when ...` / `- Skip it when ...` (VI `- Dùng khi ...` / `- Không dùng khi ...`). The "not" bullet names a
   concrete situation and what to do instead. For concepts that are facts rather than tools (e.g. at-least-once delivery,
   a TCP state), phrase it as "when it matters / when you can ignore it".
5. `> **Say it in an interview:** ...` unchanged.
6. `**Left open →** ...` / `**Còn bỏ ngỏ →** ...`: one line after the interview line, naming the limit this concept leaves,
   which is exactly the problem the next section's "Why it exists" opens with (quote it back: "Cache-aside made reads fast by
   keeping a copy, and a copy can lie: ..."). The last numbered section has no bridge.

The post intro stays plain (the running system and the 1-2 sentence setup); do not announce the four questions.
No narrative framing: no days of the week, plot or character arcs (Khang tried it on the pilot and found it harder to read).

Bold lead-ins, not `###` headings: no extra anchors, no TOC noise, quiz `reread.anchor` values stay valid.

## Hard constraints

- Everything in the series' own spec still holds (ladder script, codecheck for backend-go, real captures, figures,
  EN/VI mirror, tokens not hex, works without JS, quiz unchanged, anchors).
- **Word budget (Khang, 2026-12-18: "chấp nhận dài hơn"):** posts may grow; the pilot went from 2,734 to 3,791 prose
  words (139%). Aim for at most ~145% of the current post and do not pad. The series' old upper word caps no longer apply
  to this rewrite; the lower caps still do.
- "When not" claims must be true and general; no invented numbers.

## Rollout

1. Pilot: `backend-go-caching-queues` on branch `feat/four-questions`. Khang reviews on the dev server.
2. After approval: one Sonnet agent per post, series by series, waves of at most 8, same brief; lead runs the gates
   (build, `node --test`, series ladder scripts, quiz-mix, anchor check). One PR per series.
