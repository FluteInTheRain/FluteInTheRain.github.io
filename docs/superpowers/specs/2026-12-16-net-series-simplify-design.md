# Net series: rewrite posts so one problem grows step by step (Go post 3 style)

Date: 2026-12-16. Status: **pilot on post 4; roll out to the other 13 only after Khang approves the pilot.**
Decision (Khang, 2026-12-16): rewrite the **post content** of the 14 `net-*` posts to be easier to understand and more
systematic, "the problem grows step by step", following the Go series post 3 rewrite
(`src/content/blog/go-structs-methods-interfaces.mdx`, commit `cb06aa3a`, then applied to all Go posts in `6a3af62d`, `69c5c45b`).
Not in scope: series order, slugs, series.ts structure.

## The style (read the Go post 3 file as the model)

- **No chapter intro.** The post opens with one or two plain sentences and a small table: "N ideas, each solves one problem"
  (| Idea | The problem it solves | as a question).
- **One running scenario that grows.** Pick one small concrete system for the whole post (e.g. two programs that must talk)
  and let each section add the next problem: "Now X needs Y, so ...". Each section starts from the problem the previous
  section left open, then introduces exactly one concept as the answer.
- **Every numbered section = one question** answered by one concept, in this order: the problem in a sentence or two,
  the concept in plain words (bold the term once), a figure and/or real code/terminal output, `**The core idea:** ...`
  (one sentence), the traps as short bullets (no paragraphs), then `> **Say it in an interview:** ...`.
- Simpler words, shorter sentences; explain a term the first time it appears; cut anything that does not serve the
  running scenario. Keep every real sourced case, every measured output, every figure that still fits.
- End block unchanged in form: `## Remember this / Cần nhớ` (5-6 points) and `## Asked in interviews / Câu hỏi phỏng vấn` (5 `<InterviewQ>`).

## Hard constraints (must not regress)

- Ladder: no term used before the post that teaches it (`node scripts/net/ladder.ts <slug> --strict`); concept ledger in
  `scripts/net/ladder.ts` stays the authority. Prose EN+VI 1,800-2,800 words (`node scripts/go/prose-words.ts`).
- Every numbered section keeps at least one figure; light and dark; no hex colours; works without JS.
- EN and VI mirror each other (same section numbers and order, VI headings translated). Real numbers only.
- **Anchors:** renaming or renumbering a heading changes its anchor. Update every reference: quiz `explanation.reread.anchor`
  in `src/data/quiz/<slug>/set-0*.json`, links from other posts, `src/components/mdx/Net14Journey.astro` hrefs, post 14,
  series.ts `builds`/hooks. Find them with `grep -rn "<slug>#" src`. `node --test` must pass.
- Quiz questions stay valid: if a concept moves, fix `answer`/`whyRight`/`whyWrong`/anchors, do not weaken the question. The quiz
  stays 25 questions, 5 sets (`npm run check:quiz-mix <slug>` on target).
- Do not edit shared MDX components. No new dependencies. Gates: build, `node --test`, `ladder --all --strict`.

## Rollout

1. Pilot: post 4 `net-udp-and-tcp-connections` on branch `feat/net-simplify`. Khang reviews on the dev server.
2. After approval: one Sonnet agent per post for posts 1-3 and 5-14, waves of at most 8, same brief, then one PR.
