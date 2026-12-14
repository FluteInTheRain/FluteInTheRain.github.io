# `stocks-basics` series as a ladder: easy to hard, systematic, and applied

Date: 2026-12-14. Status: **pending Khang's approval** (decisions collected 2026-12-14). Builds on
`2026-11-26-quiz-matrix-v2.md` and `2026-12-04-review-block-and-applied-quiz-template.md`.

## Intent

Khang (2026-12-14): refactor the 10-post `stocks-basics` series so that it is **easier to understand, shorter, easier to remember, and strictly systematic** (easy → hard, plain language first, terminology second). Like the Go ladder rewrite (`2026-12-14-go-series-ladder-rewrite-design.md`), each post must read as a coherent chapter where every section builds on the one before, and no post leans on concepts taught in a later post.

Key decisions approved by Khang (2026-12-14):

1. **Reorder the ladder:** Move Financial Statements (old 6 → new 5) and Valuation Ratios (old 7 → new 6) *before* Dividends, Rights & Corporate Actions (old 5 → new 7), so readers understand equity, profit, EPS, and book value before learning par value, ex-date adjustments, stock dividends, rights issues, and ESOP dilution.
2. **Concise & memorable:** Cut verbosity, keep prose shorter and clearer (10–25% shorter on verbose posts; target ~3,000–4,500 EN+VI words per post, max 4,800), while preserving all real Vietnamese market numbers (HOSE/HNX/VSDC rules, fee schedules, audited figures) and existing interactive MDX demos/figures.
3. **Section shape:** Every content section ends with a crisp bilingual rule of thumb (`> **Rule of thumb:** ...` in EN, `> **Quy tắc bỏ túi:** ...` in VI).
4. **End-of-post block:** Replace `Key takeaways` + `Review questions` with `Remember this / Cần nhớ` (5–8 numbered one-line points in section order) + `Check yourself / Tự kiểm tra` (5 short questions mixing theory and applied scenarios, using `<InterviewQ>`, never reusing the post's own examples).
5. **Quiz redesign:** Migrate all 10 quizzes from 8 sets / 40 questions to **5 sets / 25 questions** (`MATRIX_V2[25]`, `domain: 'human'`: 12 `interview` theory/mechanism + 13 `case` applied situations, 3 `multi`), with **zero reused post examples**, a context SVG diagram `Sbq<NN>Ctx*.astro` per set, and ~5 question figures `Sbq<NN>*.astro` per post.

## Goals

- Every post reads like a clear, beginner-friendly chapter moving from a root idea → mechanics → common trap → rule of thumb, with each section's opening sentence connecting naturally to the previous section.
- Across the series, **no concept is used before it is taught**. A concept is owned by exactly one post. Earlier posts do not mention later terms (or at most use one plain-language gloss in passing, never a full explanation or trap).
- Every post is shorter, easier to scan, and easier to remember than today without losing factual accuracy or Vietnamese market mechanics.
- Every quiz tests both **theory/mechanism** (`interview` track) and **real-life application** (`case` track) on fresh scenarios outside the post and outside the series.

## Non-goals

- Adding "what you need first" / "next post uses this" boxes (rejected in the Go ladder design; the order itself carries the ladder).
- Changing URLs or slugs, modifying shared MDX components (`InterviewQ.astro`, `AnimatedFlow`, `DemoFrame`, `DiagramIcon`), or changing the quiz engine.
- Adding new external dependencies.
- Using "illustrative / minh họa" labels anywhere in posts, quizzes, or captions (if a number is fictional, state the assumption inline, e.g., "Suppose stock X trades at 60,000 VND").

## Anti-goals (a failure even if it builds)

- A post that still leaks later concepts (e.g., Post 1 explaining `EPS` or `ex-date` or `VSDC`; Post 2 discussing `ATO/ATC`, `T+2`, `BCTC`, or `margin`).
- A post that exceeds 4,800 EN+VI words or feels dense/academic instead of clear and memorable.
- A quiz question or `<InterviewQ>` self-check that reuses FPT, Vinamilk, or any company/example from the post or asks "what did the post say?".
- EN and VI halves having mismatched section numbers, missing `Rule of thumb` / `Quy tắc bỏ túi`, or missing `Remember this` / `Check yourself`.

## The series ladder (10 posts)

Slugs do not change; `parts` order, `acts`, `builds`, `paths`, and `pitch` in `src/data/series.ts` are updated to match the new order.

| New # | Slug (unchanged) | Old # | Root idea the chapter starts from | Climbs to |
|---|---|---|---|---|
| 1 | `what-is-a-stock-ownership-dividends` | 1 | A share is a slice of a real business, not a lottery ticket | Legal rights (profit, vote, sale, last in line), slices in numbers (profit ÷ shares, market cap), cash profit sharing, why prices bounce (expectations), beginner traps |
| 2 | `vietnam-stock-market-venues-open-account` | 2 | Where electronic shares live and how you connect to the market | Broker vs VSDC custody, HOSE / HNX / UPCoM rules & daily price limits, UPCoM reference-price surprise, opening an account safely |
| 3 | `vietnam-order-types-order-book-ato-atc` | 3 | How buyers and sellers meet on the price board | Reading the Vietnamese price board, trading clock & price-time priority, LO & spread cost, ATO/ATC auctions, MP/MTL/MAK/MOK |
| 4 | `stock-fees-taxes-settlement-t2-vsd` | 4 | What happens to your cash and shares after a trade fills | Broker/exchange/custody fees, 0.1% sell tax on wins and losses, true break-even & churn trap, T+2 / T+2.5 settlement clock through VSDC |
| 5 | `reading-financial-statements-investors-5-minutes` | **6** | Reading the business behind the ticker in 5 minutes | Consolidated vs parent & auditor's first paragraph, balance sheet (cash vs debt), income statement (gross margin vs one-offs), operating cash flow (CFO) as lie detector, footnotes & 4 red flags |
| 6 | `pe-pb-roe-valuation-ratios-in-context` | **7** | Turning financial statements into price tags you can compare | Profit per share (EPS) & P/E, book value & P/B, ROE & DuPont lens, how P/E–P/B–ROE lock across VN sectors, cyclical P/E paradox & one-off value trap |
| 7 | `shareholder-rights-dividends-corporate-actions` | **5** | How a company shares profits or asks for more capital (now using equity, EPS, and book value) | Par value 10,000 VND vs market price, corporate action clock (GDKHQ / record date), why reference price drops on ex-date, cash vs stock dividends, rights issues & ESOP dilution |
| 8 | `macro-industry-what-moves-stock-prices` | 8 | Why whole sectors rise and fall together | Top-down lens (economy → industry → company), interest rates (price of money), FX (who earns vs owes USD), industry cycles, reading the current without forecasting |
| 9 | `margin-trading-risks-beginner-psychology` | 9 | How leverage and human emotion break sound math | Margin equation, call / force-sell / wipe-out lines, market-wide forced-selling cascades, sideways borrowing cost, beginner behavioral traps (FOMO, loss aversion) |
| 10 | `portfolio-dca-first-investment-plan` | 10 | Putting mechanics, valuation, and risk into a written system | Writing the plan before the first order, position sizing by max loss, monthly DCA (what it does and does not do), calm sell rules, first-year rule map |

### Why Posts 5–7 move

In the old order, Post 5 taught stock dividends, par value, and dilution before the reader knew what equity, book value, or EPS meant (Post 6–7). Moving Financial Statements (5) and Valuation Ratios (6) ahead of Corporate Actions (7) lets Post 7 explain *why* a stock dividend cuts EPS proportionally, *why* rights issues dilute book value per share, and *why* ex-date math preserves total equity value — without forward references.

## Concept ledger (strict ownership)

`scripts/stocks/ladder.ts` checks prose inside `<En>` and `<Vi>` (excluding fenced code blocks) for any term owned by a *later* post. At most **1 plain-language gloss** per half (EN or VI) is allowed if unavoidable; `>= 2` occurrences in either half fails `--strict`.

| Owning Post | Concepts / Terms Owned | Cleanup Required in Earlier Posts |
|---|---|---|
| 1. `what-is-a-stock-ownership-dividends` | Share as ownership, voting/dividend/sale rights, market cap, profit per share (plain words, not "EPS") | Remove `VSDC` (owner 2), `EPS` (owner 6), `par value` / `mệnh giá` / `ex-date` / `stock dividend` details (owner 7) |
| 2. `vietnam-stock-market-venues-open-account` | `VSDC`, `HOSE`, `HNX`, `UPCoM`, daily price limit (`biên độ`), broker custody | Remove `ATO`/`ATC`/`LO`/`MP`/`sổ lệnh` (21 hits, owner 3), `T+2` (4 hits, owner 4), `BCTC` (2 hits, owner 5), `margin`/`FOMO` (23 hits, owner 9) |
| 3. `vietnam-order-types-order-book-ato-atc` | `ATO`, `ATC`, `LO`, `MP`, `MTL`, `MAK`, `MOK`, `order book` / `sổ lệnh`, `spread`, price-time priority | Ensure no T+2 settlement mechanics, BCTC, or margin terms leak in |
| 4. `stock-fees-taxes-settlement-t2-vsd` | `T+2`, `T+2.5`, settlement / `thanh toán bù trừ`, 0.1% sell tax, break-even price | Ensure no BCTC, valuation ratios, or margin terms leak in |
| 5. `reading-financial-statements-investors-5-minutes` | `BCTC`, `balance sheet` / `bảng cân đối`, `income statement`, `cash flow` / `CFO`, auditor opinion, footnotes | Remove `margin` / `FOMO` trading leverage terms (4 hits, owner 9). Note: `gross margin` / `biên lợi nhuận gộp` is an accounting term owned here, excluded from the trading-margin regex |
| 6. `pe-pb-roe-valuation-ratios-in-context` | `EPS`, `P/E`, `P/B`, `ROE`, `DuPont`, `book value` / `giá trị sổ sách` | Remove `margin` / `FOMO` trading leverage terms (12 hits, owner 9) |
| 7. `shareholder-rights-dividends-corporate-actions` | `par value` / `mệnh giá`, `ex-date` / `GDKHQ`, `record date` / `ngày ĐKCC`, `stock dividend` / `cổ tức cổ phiếu`, `rights issue` / `quyền mua`, `ESOP`, `dilution` / `pha loãng` | No macro/margin/DCA terms |
| 8. `macro-industry-what-moves-stock-prices` | `SBV` / `NHNN`, `Fed`, policy interest rate / `lãi suất điều hành`, `exchange rate` / `tỷ giá`, sector cycles | No margin/DCA terms |
| 9. `margin-trading-risks-beginner-psychology` | `margin` (leverage), `call margin`, `force-sell`, `FOMO`, loss aversion | No DCA/plan terms |
| 10. `portfolio-dca-first-investment-plan` | `DCA`, `position sizing` / `tỷ trọng danh mục`, sell rules | None (final post) |

## Section shape (both `<En>` and `<Vi>`)

Every post opens with a short 1–2 paragraph introduction naming the root idea of the chapter (no "Section 1 covers..." table of contents list, no "prerequisites" box).

Each content section follows this exact shape:

1. **Numbered H2 heading:** `## 1. <Topic>` (EN) and `## 1. <Chủ đề>` (VI), matching numbers in both halves.
2. **Link sentence:** First sentence connects directly from the previous section's conclusion.
3. **Plain explanation first:** Concept in plain everyday words → concrete Vietnamese example/numbers or existing figure/interactive demo → common beginner trap (if any). Keep paragraphs short (2–4 sentences) and scannable.
4. **Rule of thumb blockquote:** Ends every content section:
   - EN: `> **Rule of thumb:** <one crisp, memorable sentence>`
   - VI: `> **Quy tắc bỏ túi:** <một câu ngắn, dễ nhớ, áp dụng được ngay>`

## End of post

Replaces `Key takeaways` + `Review questions` in both `<En>` and `<Vi>`:

- `## Remember this` / `## Cần nhớ`: numbered list of 5–8 one-line points in section order.
- `## Check yourself` / `## Tự kiểm tra`: 5 short questions mixing **theory** (2–3 questions) and **applied mini-scenarios** (2–3 questions, fresh companies/numbers, NEVER reusing examples from the post). Rendered with `<InterviewQ q="..." label="Check answer">` (EN) and `<InterviewQ q="..." label="Xem gợi ý">` (VI), each containing a 2–3 bullet hint inside `<InterviewQ>`.

## Length target

| Metric | Current | Target |
|---|---|---|
| Total EN+VI prose words (series) | ~46,972 | ~36,000–41,000 (-12% to -23%) |
| Per-post EN+VI prose words | 3,310 – 6,283 | ~3,000 – 4,500 (cap 4,800) |
| Existing MDX demos & figures | Kept intact | Kept intact (update captions/labels only if a moved term leaks) |

## Quiz redesign (5 sets / 25 questions per post)

- **Size & Matrix:** Migrate all 10 posts from 8 sets / 40 questions to **5 sets / 25 questions** (`MATRIX_V2[25]` in `src/data/quiz/matrix.ts`). Remove `set-06.json`, `set-07.json`, `set-08.json` from each post's quiz folder.
- **Registration (`src/data/quiz/domains.ts`):**
  - `QUIZ_DOMAIN`: keep `'human'` for all 10 posts.
  - `QUIZ_MATRIX`: keep `'v2'` (update comment from `// 40 questions` to `// 25 questions`).
  - `QUIZ_APPLIED`: add all 10 slugs at version `2` (resets stale 40-question progress cleanly).
- **Track & Question Mix (`MATRIX_V2[25]`):**
  - 12 `interview` (theory, mechanism, "why/how it works") + 13 `case` (applied real-life investing situations).
  - Levels: 3 `remember`, 4 `understand`, 7 `apply`, 6 `analyze`, 5 `evaluate`.
  - Kinds: 4 `basic`, 6 `why`, 4 `predict`, 6 `diagnose`, 5 `whatif`.
  - 3 `multi` questions across sets 3, 4, 5.
- **No reused examples:** Zero questions may reuse companies, numbers, or scenarios from the post (no FPT/Vinamilk in Post 1 quiz, no "what does the post point to?"). Each of the 5 sets uses a distinct, realistic situation written in short `• ` bullet lines, with fictional assumptions stated inline (no "illustrative / minh họa").
- **Figures (`src/components/quiz/figures/Sbq<NN>*.astro`):**
  - Every set opens with a context SVG diagram `Sbq<NN>Ctx<Name>.astro` in `context.media`.
  - ~5 questions per post include a question-level SVG figure `Sbq<NN><Name>.astro` in `question.media`.
  - All SVG figures use CSS tokens (`var(--bg)`, `var(--text)`, `var(--border)`, etc.), `DiagramIcon` from `src/data/diagram-icons.ts`, support light + dark mode, never highlight the answer in red/green, and pass an EN+VI SVG text-overflow check.
- **Reread anchors:** Every question's `explanation.reread.anchor` maps to the exact slug of the new numbered H2 section in that post.

## Tooling (`scripts/stocks/ladder.ts`)

Create `scripts/stocks/ladder.ts` and `scripts/stocks/ladder.test.ts` (mirroring `scripts/go/ladder.ts` and `scripts/arch/ladder.ts`):

- Checks concept leakage against `LADDER` (supports `--all` and `--strict`).
- Excludes accounting terms (`gross margin`, `net margin`, `operating margin`, `profit margin`, `biên lợi nhuận`) when checking trading `margin`.
- Checks EN/VI numbered section parity (`## 1.`, `## 2.`, ...).
- Checks every numbered section ends with `Rule of thumb:` (EN) / `Quy tắc bỏ túi:` (VI).
- Checks end blocks `Remember this` + `Check yourself` (EN) and `Cần nhớ` + `Tự kiểm tra` (VI), with 5 `<InterviewQ>` in each half.

## Order of work

1. **Tooling:** Build `scripts/stocks/ladder.ts` + `scripts/stocks/ladder.test.ts`; verify with `node --test`.
2. **Pilot (Post 1):** Rewrite `what-is-a-stock-ownership-dividends.mdx` + its 5-set/25-question quiz + `Sbq01*.astro` figures. Khang reviews on local dev server before rolling out Posts 2–10.
3. **Waves (Posts 2–10):** Rewrite in waves of 2–3 posts in parallel (each post owned by a fresh subagent with the Concept Ledger, distinct quiz scenario list, and Pilot Post 1 as model; each reviewed for ladder compliance, quiz non-overlap, EN/VI parity, and SVG overflow).
4. **Series metadata & docs:** Update `src/data/series.ts` (`stocksBasics` parts order, `acts`, `builds`, `paths`, `pitch`), `src/data/quiz/domains.ts` (`QUIZ_APPLIED`), `CHANGELOG.md`, and `AGENTS.md`.
5. **Final gate:** `node scripts/stocks/ladder.ts --all --strict`, `npm run check:quiz-mix` for all 10 slugs, `node --test`, `npm run build`, SVG overflow scan, and 360px/dark mode spot check.
