# Backend with Go and Gin: rewrite posts so one problem grows step by step

Date: 2026-12-16. Status: **pilot on `backend-go-layered-architecture`; roll out to the other 11 after Khang approves the pilot.**
Decision (Khang, 2026-12-16): apply to the 12 `backend-go-*` posts the same rewrite already done for the networking series
(`docs/superpowers/specs/2026-12-16-net-series-simplify-design.md`, PR #164): easier to understand, "the problem grows step by step",
modelled on the Go series post 3 (`src/content/blog/go-structs-methods-interfaces.mdx`).
Approved net models to imitate: `src/content/blog/net-udp-and-tcp-connections.mdx` (pilot) and `net-tcp-in-production.mdx`.
Not in scope: series order, slugs, series.ts structure, the demo service design.

## Style (same as the net spec)

- No chapter intro. Open with 1-2 plain sentences and a small table "idea | the problem it solves".
- One running scenario for the whole post that grows (the series already has one demo service in `demo-go/`: grow the
  post's story on it). Each numbered section adds the next problem the previous one left open and introduces exactly one
  concept as the answer.
- Per section: problem in 1-2 sentences, concept in plain words (bold the term once, explain each term at first use),
  figure and/or real code / terminal output, `**The core idea:** ...` (one sentence), traps as short bullets,
  `> **Say it in an interview:** ...` (VI label `> **Điểm cần nhớ khi phỏng vấn:**`, English text in both halves).
- End block unchanged in form: `## Remember this / Cần nhớ` (5-8 points) and `## Asked in interviews / Câu hỏi phỏng vấn`
  (5 `<InterviewQ>`). Update both to the new flow.
- Simpler words, shorter sentences. Keep real cases, captured outputs and figures that still fit.

## Hard constraints (backend-go specifics)

- **Code and captures:** every code block stays byte-identical to its committed file under `demo-go/`; terminal output stays
  a real capture. Do not retype code from memory and do not edit `demo-go/`. Verify with `node scripts/backend/codecheck.ts <post>`.
- **Backend knowledge, not Go/Gin syntax** in prose emphasis, `InterviewQ` and quiz (memory: Khang 2026-12-15).
- Ladder: `node scripts/backend/ladder.ts <slug>` clean (no term before the post that teaches it).
- **Length:** prose EN+VI 2,400-3,000 words (`node scripts/go/prose-words.ts --min 2400 --max 3000 <file>`) and NOT longer than the
  current post; aim at 90-95% of it, never below 2,400.
- Every numbered section keeps at least one figure; tokens not hex; light and dark; works without JS; EN and VI mirror exactly.
- **Anchors:** renaming/renumbering a heading changes its anchor. Update every reference: quiz `explanation.reread.anchor` in
  `src/data/quiz/<slug>/set-0*.json`, links from other posts (`grep -rn "<slug>#" src`), series.ts. Prefer keeping heading text.
- Quiz stays 25 questions / 5 sets / same ids; fix `answer`/`whyRight`/`whyWrong`/anchors only where the new flow makes
  them stale; read the explanations against the new wording; `npm run check:quiz-mix <slug>` on target.
- No reviewer agents for this series (Khang reviews himself); the lead runs the mechanical gates: `node --test`, `npm run build`.
