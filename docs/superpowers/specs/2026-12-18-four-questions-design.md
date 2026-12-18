# Four questions per concept: why, what, how, when (all technical series)

Date: 2026-12-18. Status: **pilot on `backend-go-caching-queues`; roll out only after Khang approves the pilot.**
Decision (Khang, 2026-12-18): every concept in the technical series is taught by answering four questions, not only
"what is it": **Why does it exist? What problem does it solve? How does it work inside? When to use it, and when not?**
Scope: all technical series: Backend with Go and Gin (12), Networking (14), Go (13), Software Architecture (21),
DDIA (12). Not in scope: AI trading (later), UI/UX, stocks-basics, series order, slugs, series.ts, quiz content.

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

Bold lead-ins, not `###` headings: no extra anchors, no TOC noise, quiz `reread.anchor` values stay valid.

## Hard constraints

- Everything in the series' own spec still holds (ladder script, codecheck for backend-go, real captures, figures,
  EN/VI mirror, tokens not hex, works without JS, quiz unchanged, anchors).
- **Word budget:** prose EN+VI stays inside the series range and at most 105% of the current post
  (`node scripts/go/prose-words.ts`, compare with `git show main:<post>`). The interview line is English in both halves,
  so it counts twice; cut repeated sentences (a trap bullet that repeats prose, a "core idea" restated) to pay for the
  new "when" bullets.
- "When not" claims must be true and general; no invented numbers.

## Rollout

1. Pilot: `backend-go-caching-queues` on branch `feat/four-questions`. Khang reviews on the dev server.
2. After approval: one Sonnet agent per post, series by series, waves of at most 8, same brief; lead runs the gates
   (build, `node --test`, series ladder scripts, quiz-mix, anchor check). One PR per series.
