# `stocks-basics` Series Ladder Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the 10-post `stocks-basics` series into an easy-to-understand, concise, systematic ladder (easy → hard; plain language first, terminology second), reorder Financial Statements (5) and Valuation Ratios (6) ahead of Corporate Actions (7), and migrate all 10 quizzes from 8 sets / 40 questions to 5 sets / 25 questions with zero reused post examples and fresh SVG diagrams.

**Architecture:** A ladder checker (`scripts/stocks/ladder.ts`) enforces the concept ledger (term → owning post), EN/VI numbered section parity, `Rule of thumb` / `Quy tắc bỏ túi` per section, and end blocks (`Remember this / Cần nhớ` + 5 `<InterviewQ>` in `Check yourself / Tự kiểm tra`). Post 1 (`what-is-a-stock-ownership-dividends`) serves as the pilot to freeze the tone, length, end block, and 5-set quiz + SVG style before rolling out Posts 2–10 in waves.

**Tech Stack:** Astro 7 MDX posts (`<En>` / `<Vi>` halves), quiz JSON in `src/data/quiz/<slug>/set-0N.json`, quiz SVG figures in `src/components/quiz/figures/Sbq<NN>*.astro`, `node:test`, Node scripts run directly as `.ts`.

**Spec:** `docs/superpowers/specs/2026-12-14-stocks-basics-ladder-rewrite-design.md` (read it; this plan does not repeat its full rationale or concept ledger).

## Global Constraints

- Slugs and URLs do not change. No shared MDX component (`InterviewQ.astro`, `AnimatedFlow`, `DemoFrame`, `DiagramIcon`, etc.) is edited. Colours in SVG figures come from CSS tokens (`var(--bg)`, `var(--text)`, `var(--border)`, etc.), never hardcoded hex.
- No "prerequisites" box at the top and no "the next post uses this" box at the bottom.
- No "illustrative / minh họa" labels anywhere; state fictional assumptions inline (e.g., "Suppose stock X trades at 60,000 VND").
- Section heading: numbered topic (`## 1. <Topic>` / `## 1. <Chủ đề>`), identical numbering in `<En>` and `<Vi>`.
- Section shape: link sentence from previous section → plain explanation → Vietnamese numbers / existing figure or demo → beginner trap (if any) → rule of thumb blockquote:
  - EN: `> **Rule of thumb:** <one crisp sentence>`
  - VI: `> **Quy tắc bỏ túi:** <một câu ngắn, dễ nhớ>`
- End block (replaces `Key takeaways` + `Review questions`):
  - `## Remember this` / `## Cần nhớ`: numbered list of 5–8 one-line takeaways in section order.
  - `## Check yourself` / `## Tự kiểm tra`: 5 `<InterviewQ>` questions mixing theory and short applied scenarios (zero reused examples from the post), using `label="Check answer"` (EN) and `label="Xem gợi ý"` (VI).
- Length target: shorter, clearer, easier to remember than baseline (~3,000–4,500 EN+VI prose words per post; cap 4,800). Keep all existing interactive MDX demos and audited Vietnamese figures.
- Quiz (`src/data/quiz/<slug>/set-01.json` .. `set-05.json`):
  - Exactly 5 sets / 25 questions matching `MATRIX_V2[25]` (`domain: 'human'`: 12 `interview` + 13 `case`, 3 `multi`). Delete `set-06.json`, `set-07.json`, `set-08.json`.
  - Zero reused post examples (no FPT/Vinamilk from Post 1, etc.) and zero "what does the post say?" questions.
  - Each set opens with a context SVG diagram `Sbq<NN>Ctx*.astro` in `context.media`, plus ~5 question-level figures `Sbq<NN>*.astro` per post. No red/green answer leaks; 0 SVG text overflow in EN & VI.
  - Every `reread.anchor` maps to the new numbered H2 slug.
- Gate after every task: `npm run build`, `node --test`, `npm run check:quiz-mix <slug>`, and `node scripts/stocks/ladder.ts <slug> --strict` clean.

Baseline EN+VI words (2026-12-14): 1 ownership 6,283 · 2 venues 5,625 · 3 orders 4,141 · 4 settlement 3,822 · 5 (new 7) dividends 4,504 · 6 (new 5) statements 3,310 · 7 (new 6) ratios 3,492 · 8 macro 5,179 · 9 margin 5,620 · 10 plan 4,896.

## Review Focus

- **Concept leakage:** No term owned by a later post appears more than once (1 plain gloss max) in an earlier post, especially `margin` (excluding `gross/net/operating/profit margin`), `EPS`, `VSDC`, `ATO/ATC`, `T+2`, `ex-date`, `par value`.
- **Quiz non-overlap:** Zero reused post companies/examples in `<InterviewQ>` or quiz sets 01–05; distinct everyday contexts across all 5 sets per post.
- **SVG quality:** Light + dark mode readability, CSS tokens only, `DiagramIcon` from `src/data/diagram-icons.ts`, 0 text overflow in EN and VI.

---

### Task 1: Ladder checker (`scripts/stocks/ladder.ts` + test)

**Files:**
- Create: `scripts/stocks/ladder.ts`, `scripts/stocks/ladder.test.ts`

- [ ] **Step 1:** Write failing unit tests in `scripts/stocks/ladder.test.ts` covering:
  - `LADDER` order has 10 posts with `reading-financial-statements-investors-5-minutes` at index 4, `pe-pb-roe-valuation-ratios-in-context` at index 5, `shareholder-rights-dividends-corporate-actions` at index 6.
  - `ladderHits` catches later-owned terms (`EPS` in Post 1, `ATO` in Post 2, `margin` in Post 2) while ignoring `gross margin` / `net margin` / `operating margin` / `profit margin` / `biên lợi nhuận`.
  - `sectionsMatch` verifies identical numbered H2 headings in `<En>` and `<Vi>`.
  - `structureChecks` verifies each numbered section contains `Rule of thumb:` (EN) / `Quy tắc bỏ túi:` (VI), and both halves end with `Remember this` / `Cần nhớ` and `Check yourself` / `Tự kiểm tra` with 5 `<InterviewQ>` items.
- [ ] **Step 2:** Implement `scripts/stocks/ladder.ts` supporting `<slug>...`, `--all`, and `--strict`.
- [ ] **Step 3:** Run `node --test scripts/stocks/ladder.test.ts` and verify all tests pass. Commit `feat(scripts): add stocks-basics ladder checker`.

---

### Task 2: Pilot — Post 1 (`what-is-a-stock-ownership-dividends`)

**Files:**
- Modify: `src/content/blog/what-is-a-stock-ownership-dividends.mdx`
- Modify: `src/data/quiz/what-is-a-stock-ownership-dividends/set-01.json` .. `set-05.json`
- Delete: `src/data/quiz/what-is-a-stock-ownership-dividends/set-06.json` .. `set-08.json`
- Create: `src/components/quiz/figures/Sbq01Ctx*.astro` (5 context diagrams) and ~5 `Sbq01*.astro` question figures
- Modify: `src/data/quiz/domains.ts` (update comment `// 25 questions` and add slug to `QUIZ_APPLIED` at `2`)

- [ ] **Step 1:** Rewrite `what-is-a-stock-ownership-dividends.mdx` (EN + VI) as a concise, easy-to-read chapter (~3,800–4,500 EN+VI words, down from 6,283):
  - Remove early `VSDC`, `EPS`, `par value / mệnh giá`, `ex-date`, `stock dividend` details; keep plain "electronic registry", "profit per share", and cash profit sharing.
  - Keep existing figures (`heroCert`, `profitSlices`, `priceVsValue`) and `YourSliceDemo` intact.
  - Add `> **Rule of thumb:**` / `> **Quy tắc bỏ túi:**` at the end of every numbered section.
  - Replace end block with `Remember this / Cần nhớ` (5–8 numbered points) + `Check yourself / Tự kiểm tra` (5 `<InterviewQ>` mixing theory & fresh applied scenarios, no FPT/Vinamilk).
- [ ] **Step 2:** Redesign quiz into 5 sets / 25 questions (`MATRIX_V2[25]`, 12 `interview` + 13 `case`, 3 `multi`) with 5 fresh everyday contexts (e.g., family bakery shares, local coffee chain, logistics startup, software agency equity, textile co-op) and zero FPT/Vinamilk reuse. Create 5 context SVG figures + ~5 question SVG figures (`Sbq01*.astro`). Delete `set-06..08.json`.
- [ ] **Step 3:** Run `node scripts/stocks/ladder.ts what-is-a-stock-ownership-dividends --strict`, `npm run check:quiz-mix what-is-a-stock-ownership-dividends`, `node --test`, `npm run build`, and SVG overflow scan.
- [ ] **Step 4:** Commit pilot and pause for Khang's review on local dev server before starting Wave 1.

---

### Task 3: Wave 1 — Posts 2, 3, 4 (Market Venues, Order Types, Fees & T+2)

**Files:**
- Modify: `src/content/blog/vietnam-stock-market-venues-open-account.mdx` (Post 2)
- Modify: `src/content/blog/vietnam-order-types-order-book-ato-atc.mdx` (Post 3)
- Modify: `src/content/blog/stock-fees-taxes-settlement-t2-vsd.mdx` (Post 4)
- Modify/delete quiz JSONs + create `Sbq02*`, `Sbq03*`, `Sbq04*` SVG figures + update `domains.ts`

- [ ] **Step 1:** Rewrite Post 2 (remove 21 `ATO/ATC`, 4 `T+2`, 2 `BCTC`, 23 `margin` leaks; trim to ≤4,500 words) + 5-set/25q quiz + `Sbq02*` figures.
- [ ] **Step 2:** Rewrite Post 3 (clean ladder flow from price board → clock → LO → ATO/ATC → MP) + 5-set/25q quiz + `Sbq03*` figures.
- [ ] **Step 3:** Rewrite Post 4 (clean ladder flow from 3 fees → 0.1% sell tax → break-even → T+2/T+2.5 VSDC) + 5-set/25q quiz + `Sbq04*` figures.
- [ ] **Step 4:** Verify Wave 1 with `ladder.ts --strict`, `check:quiz-mix`, `node --test`, `npm run build`, and SVG overflow scan. Commit per post.

---

### Task 4: Wave 2 — Posts 5, 6, 7 (Financial Statements, Valuation Ratios, Dividends & Corporate Actions)

**Files:**
- Modify: `src/content/blog/reading-financial-statements-investors-5-minutes.mdx` (new Post 5)
- Modify: `src/content/blog/pe-pb-roe-valuation-ratios-in-context.mdx` (new Post 6)
- Modify: `src/content/blog/shareholder-rights-dividends-corporate-actions.mdx` (new Post 7)
- Modify/delete quiz JSONs + create `Sbq05*`, `Sbq06*`, `Sbq07*` SVG figures + update `domains.ts`

- [ ] **Step 1:** Rewrite new Post 5 (remove 4 trading-`margin`/`FOMO` leaks; keep accounting `gross margin` intact) + 5-set/25q quiz + `Sbq05*` figures.
- [ ] **Step 2:** Rewrite new Post 6 (remove 12 trading-`margin`/`FOMO` leaks) + 5-set/25q quiz + `Sbq06*` figures.
- [ ] **Step 3:** Rewrite new Post 7 (build directly on Post 5's equity & Post 6's EPS/book value to explain par value, ex-date drop, stock dividends, rights issues, ESOP dilution) + 5-set/25q quiz + `Sbq07*` figures.
- [ ] **Step 4:** Verify Wave 2 with `ladder.ts --strict`, `check:quiz-mix`, `node --test`, `npm run build`, and SVG overflow scan. Commit per post.

---

### Task 5: Wave 3 — Posts 8, 9, 10 (Macro & Industry, Margin & Psychology, First Investment Plan)

**Files:**
- Modify: `src/content/blog/macro-industry-what-moves-stock-prices.mdx` (Post 8)
- Modify: `src/content/blog/margin-trading-risks-beginner-psychology.mdx` (Post 9)
- Modify: `src/content/blog/portfolio-dca-first-investment-plan.mdx` (Post 10)
- Modify/delete quiz JSONs + create `Sbq08*`, `Sbq09*`, `Sbq10*` SVG figures + update `domains.ts`

- [ ] **Step 1:** Rewrite Post 8 (trim to ≤4,500 words, crisp top-down flow) + 5-set/25q quiz + `Sbq08*` figures.
- [ ] **Step 2:** Rewrite Post 9 (trim to ≤4,500 words, margin equation → 3 lines → cascades → sideways cost → psychology) + 5-set/25q quiz + `Sbq09*` figures.
- [ ] **Step 3:** Rewrite Post 10 (trim to ≤4,500 words, plan → position sizing → DCA → sell rules → rule map) + 5-set/25q quiz + `Sbq10*` figures.
- [ ] **Step 4:** Verify Wave 3 with `ladder.ts --strict`, `check:quiz-mix`, `node --test`, `npm run build`, and SVG overflow scan. Commit per post.

---

### Task 6: Series Metadata, Docs & Final Verification

**Files:**
- Modify: `src/data/series.ts` (`stocksBasics` parts order, `acts`, `builds`, `paths`, `pitch`)
- Modify: `src/data/quiz/domains.ts` (verify all 10 slugs in `QUIZ_APPLIED` at `2`, `QUIZ_MATRIX` comments at `25`)
- Modify: `CHANGELOG.md`, `AGENTS.md`

- [ ] **Step 1:** Update `stocksBasics` in `src/data/series.ts` so `parts` and `paths` reflect the new 1–10 order (Statements = 5, Ratios = 6, Dividends/Rights = 7) and `builds` match the ladder.
- [ ] **Step 2:** Run full verification gate:
  - `node scripts/stocks/ladder.ts --all --strict`
  - `npm run check:quiz-mix` on all 10 slugs
  - `node --test`
  - `npm run build`
  - Spot check dark mode & 360px mobile layout on local dev server.
- [ ] **Step 3:** Update `CHANGELOG.md` (Vietnamese entry) and `AGENTS.md` (document `stocks-basics` ladder & `scripts/stocks/ladder.ts`), commit, and open PR to `main` for Khang to merge.
