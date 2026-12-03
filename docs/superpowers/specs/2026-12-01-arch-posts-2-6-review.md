# Review of posts 2–6 (branch feat/arch-posts-2-4), 2026-12-01

Five Opus reviewers, one per post. Status: findings NOT yet fixed. Next: fix Critical/Important (TDD where logic), re-run build + node --test, then ask Khang about draft:false and merge.


---

## Review: post 5 `arch-fitness-functions-governance` (feat/arch-posts-2-4 vs main), read-only

Checks I ran:
- `node --test src/utils/swa-fitness-model.test.ts`: 23/23 pass.
- `node scripts/quiz/validate.ts` on set-01..08: all ok.
- `mix.ts`: 40 questions, "on target".
- Playwright against the dev server, post page and quiz page:
  - Every SVG `<text>` bbox measured against its viewBox, in both EN and VI: 135 texts in the post, 137 in the 8 quiz figures, none outside.
  - Duplicate DOM ids: none on either page.
  - Heading ids: all 11 EN ids exist, and every quiz `reread.anchor` matches one.
  - Internal links: all point to existing slugs, and the `#why-averages-hide-tail-latency` anchor exists (reliable-scalable-maintainable-data-systems.mdx:195).
- curl: both demo islands render server-side (graph, chart, passing rules and verdict are in the HTML).

### Strengths
- The demo logic really lives in the model. `swa-fitness-model.ts` is used by both `.tsx` files, and both are deterministic (no Math.random or Date).
- Post numbers are correct against series.ts: post 1 (`:55`, `:171`), post 3 (`:106`), post 4 (`:79`), post 6 (`:272`, unlinked), post 16 (`:291`). The VI text matches.
- The bid-paths figure's counts check out: 8 nodes, 10 edges, CC 4.
- The quiz figures' numbers match their explanations: BookingSpread average ≈ 297 ms; RushChart 0.95×0.5 + 0.05×6 ≈ 0.78 s; ShopGraph has only the Cart↔Orders loop; RegionSplit and SaleTimeline are consistent with their answers.
- Quiz figure alt and aria-label text describe the data without giving away the answer.
- No mention of AI in the quiz.

### Critical
None.

### Important

**1. The baseline drops a frozen cycle when that cycle grows. Undoing the import then fails the build on a violation that was frozen and never fixed.**
- Where: `src/components/demos/swa-fitness-model.ts:83` (cycle key = the whole loop group, `no-cycles:${c.join(',')}`), together with `ratchet` at `:119-122` and `SwaFitnessRulesDemo.tsx:122` (ratchet runs on every toggle).
- Reproduced against the model:
  1. Accept `payment-receipt`, then Freeze. The baseline is `no-cycles:AuctionSession,Payment` and `payment-no-callback:…`.
  2. Accept `tracker-closed`. The loop becomes `AuctionSession,BidTracker,Payment`, so the ratchet removes the frozen 2-member key.
  3. Undo `tracker-closed`. The build fails with "New: AuctionSession and Payment depend on each other".
- Why it matters: the post's "Try this" (`mdx:203`: "accept one, freeze, and accept another") leads straight into this path. The result contradicts the demo's own verdict text (`tsx:242`, only new violations fail; a violation leaves the baseline only when its import is undone) and the post's claim that "a fixed one leaves the file for good" (`mdx:199`, `mdx:209`). Nothing was fixed here. It also differs from ArchUnit, which reports each cycle separately, so an existing frozen cycle stays frozen when a new one appears next to it.
- Fix: key cycle violations per elementary cycle, or have the ratchet keep a cycle key while its members still sit inside one loop. Add a test for freeze → grow → undo.

**2. With the demo's default threshold, the prose about the p99 alert is not what the reader sees.**
- Where: `mdx:224` and `mdx:230`; the default threshold of 500 ms is set at `SwaFitnessClosingMinuteDemo.tsx:56`.
- The "Try this" says to switch only the statistic. The prose then says "A p99-above-1 s alert fires in exactly those seconds."
- At the default 500 ms, with 3,000 bidders and one instance killed, the p99 alert fires in 10 seconds: it catches all 3 broken seconds plus 7 false alarms. The demo's verdict then shows "It also fired 7 times while bidders were fine", which weakens the post's main lesson.
- At 1 s the p99 alert gives 3 caught and 0 false alarms, but that match holds by definition, because `promiseBroken` is itself `p99 > 1000`.
- The slowest-bid alert gives 10 false alarms at 500 ms but only 2 at 1 s.
- The tests check p99 at 500 ms (`test.ts:150`), not the 1 s case the prose quotes, and the max-alert test uses 2000 bidders with no kill, not the default case.
- Fix: tell the reader to also set the threshold to 1 s (or quote 500 ms numbers), and add a test for 3000/kill: p99 at 1000 gives caught 3 and falseAlarms 0, and max at the chosen threshold gives falseAlarms > 0.

**3. The "slowest bid" line is drawn below the p99 line for most of the minute.**
- Where: `swa-fitness-model.ts:174`. `max = wait + s·(ln(bids) + γ)` falls below `p99 = wait + s·ln 100` whenever bids < ~56/s.
- With 3,000 bidders that is about seconds 0–38: at t=0 the slowest bid is ≈197 ms and p99 ≈276 ms. With 500 bidders it holds all minute (t=59: slowest bid 290 ms, p99 309 ms).
- The post defines p99 as "the time 99 of 100 requests beat" (`mdx:115`) and the legend calls the dotted line "slowest bid" (`tsx:234`). A newcomer comparing the lines sees the slowest bid faster than the 99th percentile.
- The test at `test.ts:135` knows about this and only asserts max ≥ p99 once bids reach 100.
- Fix: clamp `max` to at least `p99`, or rename the dotted line and explain it as "expected slowest of this second's N bids".

**4. Quiz s06q4 contradicts the post's atomic/holistic split.**
- Where: `src/data/quiz/arch-fitness-functions-governance/set-06.json`, s06q4 (id at line 259); answers b and e.
- The explanation says "The gap is holistic checks", then justifies option e, an alert on "errors **and** double-sold seats", as "atomic and continual".
- s06q2 calls a check that looks at response time and double-sold seats together holistic, and the post's grid defines atomic as "one number" (SwaFitnessCheckGrid cell 2).
- A reader gets taught two opposite classifications of the same shape of check.
- Fix: make e a single-number alert (say, double-sold seats only), or reword the explanation (EN and VI).

### Minor

1. **`mdx:270` (EN): "That is the First Law again."** The English never says the First Law is from post 1 or what it says. The VI version (`mdx:544`) does ("ở bài 1: lựa chọn nào cũng có giá"). The EN and VI differ, and a newcomer gets an undefined term.
2. **Accessible labels in the demos are English only:**
   - `SwaFitnessRulesDemo.tsx:169` (SVG aria-label)
   - `SwaFitnessClosingMinuteDemo.tsx:83`, `:99`, `:111`, `:160` (group and SVG aria-labels)
   - The static figures' `aria-label`s are English only too.

   AGENTS.md asks for every reader-facing string in EN and VI. Downgrade this if post 1 set the same precedent.
3. **s07q3 depends on parts the figure leaves out.** The answer is "Auctions keep closing", but `Saq05RegionSplit.astro` shows only AuctioneerCapture, BidCapture and BidStreamer as copied. AuctionSession and BidTracker are not drawn, so a careful reader could argue auctions cannot close. Add them to the copied list, or add a note.

### Declined to judge
- **Book-sourced claims:** the chapter 6 attribution of the chaos quote (`mdx:49`), "the book calls 10 'very high' and prefers under 5" (`mdx:138`), "the book calls a dropped auctioneer 'disastrous'" (s07q5), and the Conformity, Security and Janitor Monkeys as governance examples (`mdx:232`). I did not have the book text.
- **External facts:** the NIST "up to 15 with a written reason" wording, Cockcroft's "about 25 percent", and TechRepublic's timeline details. These need a check against the sources, not the code.
- **Copyright:** no book figure or table is reproduced. Quotes are one sentence each, and the check grid uses the post's own examples. I did not compare it with the book's figure, so I am not ruling on how close it is.
- **Netflix lane in `SwaFitnessOutage2015.astro`:** it is drawn as one continuous line with no times, as its comment says. I treated that as intentional.
- **Image assets:** I did not check the licence or caption accuracy of the hero, ArchUnit and Chaos Monkey screenshots, or the preflight photo.
- **Dark mode:** I did not visually check contrast. The colours are all CSS variable tokens, with no hex.

### Assessment
Ready to merge with fixes: Important 1 (a reproducible demo bug on the path the post tells readers to try) and Important 2 (the prose and the demo's default disagree on the post's main point) should be fixed first. 3 and 4 are teaching-accuracy fixes, each a small change.

Files reviewed (repo root /Users/nguyennhatkhang/Downloads/learning/FluteInTheRain.github.io): src/content/blog/arch-fitness-functions-governance.mdx, src/components/demos/swa-fitness-model.ts, src/components/demos/SwaFitnessRulesDemo.tsx, src/components/demos/SwaFitnessClosingMinuteDemo.tsx, src/utils/swa-fitness-model.test.ts, src/components/mdx/SwaFitness*.astro (7), src/components/quiz/figures/Saq05*.astro (8), src/data/quiz/arch-fitness-functions-governance/set-01..08.json.

---

## Review: post 2 `arch-thinking-like-an-architect` (branch feat/arch-posts-2-4 vs main)

Repo root: /Users/nguyennhatkhang/Downloads/learning/FluteInTheRain.github.io. All files in scope are new on this branch.

### Checks run
- `node --test src/utils/swa-thinking-model.test.ts`: 14/14 pass.
- `node scripts/quiz/validate.ts` on set-01..08: all ok.
- `node scripts/quiz/mix.ts arch-thinking-like-an-architect`: 8 sets, 40 questions, "on target".
- curl on the dev server, post and quiz pages: both return 200. No duplicate `id=` in the rendered HTML. No `<marker>`/`<defs>`/gradients. The two islands get separate `prefix` values (r4..r7), so `useId` ids stay unique when the En and Vi blocks both render.
- grep for hex colours, `rgb(`, `Math.random` and `Date(` in the in-scope files: none.

### Strengths
- Post numbers are correct against the slug order in `src/data/series.ts:1788-1808`: post 1 is the intro (linked), the Third Law is in post 1, "Post 4" is characteristics, "post 5" is fitness functions and "Post 12" is event-driven. EN and VI match. The only link is `/blog/arch-big-picture/`, which exists. The "three tests" and "Third Law" claims are in `arch-big-picture.mdx:148-153` and `:131`.
- The demos are deterministic and hydration-safe. Each renders a `mounted=false` server version: Notify shows a static table, LeastWorst shows all options and downsides at equal weights plus the tie verdict, which I confirmed in the SSR HTML. Both `.tsx` files import all their logic from `swa-thinking-model.ts`.
- The prose numbers match the model:
  - Equal weights: A=3.5, C=3.5, B=2.25 (tie).
  - [5,3,3,3]: C=3.71 against A=3.29, which is not within the 0.25 margin.
  - [0,0,5,0]: B wins.
  - The tests cover all of these (`swa-thinking-model.test.ts:90-121`). The costs per option in the Notify model match the "What it shows" line at mdx:180.
- Every quiz `reread` anchor exists as an EN h2 id on the rendered page: two-kinds-of-question, breadth-over-depth, keeping-breadth-fresh, weighing-a-choice, ask-the-business, code-but-off-the-critical-path.
- Quiz answers agree with their figures:
  - s05q4: 2 weeks / 0.4 s / $300 against ~10 weeks and 3.2 s.
  - s06q2: code days 3, 6, 9, so the framework is not done before day 9.
  - s07q4: arrows leave only the Routing library and the Core module.
  - s04q5: the card lists "delivery address", which matches "address included".
- The JSON `alt` captions describe the drawing without giving away the answer.
- No mention of AI anywhere in the quiz.
- Copyright: book quotes are single short lines (Hickey, "five solutions", "wiretap a topic"). The knowledge pyramid and the radar are replaced with the post's own drawings (bar profile, lamplight). The topic-vs-queues figure is the post's own sandwich-shop drawing, not the book's table.

### Critical
None.

### Important
1. **Lamp figure puts "Feature flags" mostly in the wrong zone.** `src/components/mdx/SwaThinkingLamp.astro:42,70-78`.
   - The label is meant to start in the dim ring ("know you don't know") and move into the centre. It is drawn at x=436 (`trial.fromX + 4`), y=211, 15px bold, about 110px wide, so it runs to x≈545.
   - The ring's outer edge at that height is x = 300 + √(168²−14²) ≈ 467. Only the first ~30px of "Feature flags" is inside the ring; the rest sits in the dark "don't know you don't know" area. The "a small trial" label (x=436..~520, y=233) has the same problem.
   - Failure: a reader sees Feature flags in the dark zone with an arrow straight into the centre. That contradicts the caption and the aria-label ("from the ring into the centre"), and it blurs the distinction the figure exists to teach.
   - Fix: move `trial.fromX` left, or set `text-anchor="end"` with the label inside the ring, so both texts sit between r1=78 and r2=168.

### Minor
1. **Bottleneck figure: the architect codes more than "one day in three".** `src/components/mdx/SwaThinkingBottleneck.astro:21-22`.
   - The comment and caption (line 115) say "one day in three for code". `archDays` gives own-work days 1, 4 and 7, then days 9 and 10 back to back (`seg(8, 10, 'later')`).
   - In the bottom panel the architect therefore codes 5 of 10 days. A careful reader counting bars finds a different pattern from the caption.
   - The top-panel conclusion ("ready after day 7", "wait seven days") is unaffected.
2. **LeastWorst demo shows the ranking before the scores are revealed.** `src/components/demos/SwaThinkingLeastWorstDemo.tsx:38,74`.
   - After hydration, the list is still sorted by `rank(weights)` while scores show "?" until each downside is opened. At equal weights, B sits last, and moving a slider reorders the hidden list live.
   - The intent at lines 4-6 ("An option's score only shows once its downside has been opened") is undermined, because the order reveals the result. Keep the A/B/C order until `revealedAll`.
3. **Keyboard focus is dropped when a clicked button unmounts.** `SwaThinkingNotifyDemo.tsx:168-173` ("Make it happen") and `SwaThinkingLeastWorstDemo.tsx:103-108` ("Read the downside").
   - Each button is replaced on click, so the focused element disappears. A screen-reader or keyboard user loses their place, and only the `aria-live` verdict announces anything.
   - Fix: move focus to the new next-event button or the revealed text.
4. **Quiz s02q5 / `Saq02TeamRadar.astro:26-28`: the radar is missing two standard rings, not one.**
   - The drawn radar has only Adopt and Trial, so Assess is missing as well as Caution. The answer (d, Caution) is still the only correct option, since no option mentions Assess.
   - The explanation (set-02 s02q5 whyRight) talks only about the outer ring. A reader who spots the missing Assess ring may doubt the key. One clause acknowledging Assess would close this.

### Declined to judge
- The real-world facts: Thoughtworks Radar Vol. 35 "November 2026" and the "Caution" rename, the "18 or so" FAQ figure, and Ford's post date of 2016. These need live sources. The proposal doc says they were checked (`docs/superpowers/specs/2026-12-01-arch-posts-2-4-proposals.md:108,119,134`).
- Whether the paraphrased book anecdotes (Clipper, "lose Italy", Frozen Caveman, the 20-minute rule) are close enough to the book text to raise copyright concerns. They read as short paraphrases; I did not compare them with the book's full text.
- The SVG `aria-label`s are English only, including on figures inside the `<Vi>` block. This is the convention post 1 uses, so I did not flag it.
- Pixel-exact clipping. Playwright is not installed in the repo, so label widths were estimated from font metrics against the viewBox. The tightest cases still fit: TeamRadar VI legend ends at ≈584 of 600; TimetableTopic "home address (added)" ends at ≈297 of the 318 card edge.
- Quiz figure legibility at 360px (min-width 320px on a 600 viewBox). This is the same convention as post 1's Saq01 figures (340px).
- Minor wording: the EN tie verdict says "within a quarter point" and the code uses `<=` (`isClose`), while the VI text says "chưa tới 0,25" ("under 0.25"). Exactly 0.25 does not happen with the current integer weights.
- Whether the Notify "channels to run" stat should be marked red when the 'many-channels' cost is paid (`SwaThinkingNotifyDemo.tsx:56`). This is a design choice, not a bug.

### Assessment
Ready to merge after the one Important fix: move the "Feature flags" / "a small trial" labels inside the ring. The Minor items are optional polish. The post numbering, links, model and prose, quiz anchors and answer keys are all correct.

---

## Review: post 6 `arch-quantum-scope` (feat/arch-posts-2-4 vs main), read-only

Paths are relative to /Users/nguyennhatkhang/Downloads/learning/FluteInTheRain.github.io. Line numbers were read on 2026-12-01.

**Checks run**
- `node --test src/utils/swa-quantum-model.test.ts`: 14/14 pass.
- `node scripts/quiz/validate.ts src/data/quiz/arch-quantum-scope/set-*.json`: all 8 sets ok.
- `node scripts/quiz/mix.ts arch-quantum-scope`: on target (40 questions, interview 20 / case 20).
- Playwright against http://localhost:4321, using the playwright-core in the npx cache, with scripts in the scratchpad:
  - On the post page, in EN and VI, no SVG text falls outside its viewBox and there are no duplicate DOM ids. Both islands hydrate with no console errors or warnings.
  - All 9 Saq06 quiz figures were cloned into a visible box and measured in EN and VI. None is clipped. The only text-box overlap is about 1 px between two stacked 13 px lines in Saq06PortalLinks (y=194/211), and it is not visible.

### Strengths
- **Post numbers.** Every number matches the order in `src/data/series.ts`: 1, 3, 4, 7, 8, 11, 12, 14. Only posts 1, 3 and 4 are links, and all three slugs exist. The unwritten posts (7, 8, 11, 12, 14) are plain text with no link.
- **Model and demo logic.** The logic lives in `swa-quantum-model.ts` and the `.tsx` files really use it.
  - The tests cover the three preset counts (1/3/2), merging only on static links, the conflict rules, the 30 × 99.99% Hystrix chain (about 99.7%, 120 to 135 min a month) and the 30-day month.
  - The demo can reach the Hystrix case exactly: 3 named services plus `EXTRA_MAX` 27 = 30.
- **Demo behaviour.** First render is deterministic (no Math.random or Date). Ids come from `useId`, with no collision across the EN and VI copies. The controls are native buttons, checkboxes and a range input. The `<details>` question works without JS.
- **Figures.** No `<marker>`, `<defs>`, ids or hex colours. Arrowheads are polygons and colours are CSS tokens.
- **Quiz.** Every reread anchor exists as an EN `h2` id. Answers match the figures:
  - s02q2: 3 quanta.
  - s04q3: 0.999 × 0.999 × 0.9999 ≈ 99.79%, about 90 min a month.
- **No AI mentions.** The only matches are the Vietnamese word "ai" (who).
- **Copyright.** Only short book quotes. Our own layouts are labelled as not being Fig 7-7 or Figs 7-1 to 7-4. The Shopify and Hystrix images are the ones approved in `docs/superpowers/specs/2026-12-01-arch-posts-5-6-proposals.md:163-165`.

### Critical
None.

### Important
1. **The sync-chain verdict is false when only one call is waiting.**
   - Where: `src/components/demos/SwaQuantumSyncChainDemo.tsx:171-172`, and the prose at `src/content/blog/arch-quantum-scope.mdx:199` (VI at `:439`).
   - Problem: the verdict always says "their downtimes add up: the red bar is longer than any one service's". The prose says "the screen is always less available than its weakest dependency".
   - Reproduced in the browser: set Pricing and Assessment rules to "cached copy" with the slider at 0. The page shows "Màn hình chỉ chạy khi cả 1 lời gọi đang chờ đều trả lời … thanh đỏ dài hơn thanh của bất kỳ service riêng lẻ nào", but the red bar equals the only other bar. The same thing happens with all three cached and extras > 0: the combined "N more" bar equals the total.
   - Impact: the demo contradicts its own chart, and "all 1 waiting calls" reads badly.
   - Fix: add a `waiting === 1` branch that says the screen is exactly as available as that one service. Change the prose to "never more available than its weakest dependency, and less once two or more calls wait".

### Minor
1. **The "eight characteristics" count does not match the list.**
   - Where: `arch-quantum-scope.mdx:220` (VI `:460`).
   - The three clusters just above (`:214-216`) name 9 distinct characteristics. A newcomer counting will find 9.
   - The proposal also says "eight", so it may come from the book. Either explain the count or drop the number ("all of these").
2. **The OneSet figure's aria-label leaves out two of its six gap marks.**
   - Where: `src/components/mdx/SwaQuantumOneSet.astro:38`, against the data at `:23-28`.
   - The figure draws six gap labels. The aria-label omits "back office: change rate too much" and "assessment: record-keeping too much". A screen-reader user gets a different picture.
   - The figure also contradicts itself on release pace. The comment at `:27` says "release at the auditors' pace", but `whole[1] = 1` (medium) is above the back office's 0, so the back office is marked "too much" change rate, which reads oddly.
   - Fix: make the whole-system change rate 0, which also makes assessment's "not enough" stronger, or describe all six gaps in the aria-label.
3. **One aria-label is English-only.**
   - Where: `src/components/mdx/SwaQuantumScopeQuestions.astro:76`, `aria-label="not needed"`.
   - VI readers on a screen reader hear English. Post 1's demos also use EN-only aria-labels, so treat this as consistent with precedent unless the rule is meant to cover aria text.
4. **"Not covered by Shopify's post" is styled as a "stop" cell.**
   - Where: `SwaQuantumScopeQuestions.astro:48`.
   - It gets the same muted style as the school app's "Stop here" cells. A reader may think Shopify's walk ended at question 3. Use a separate class, or no class.
5. **s06q4 counts a waiting call as "undoing the split".**
   - Where: `src/data/quiz/arch-quantum-scope/set-06.json`, question s06q4, answer b+c.
   - Link 3 is a waiting call, and a waiting call does not merge quanta. The explanation handles this carefully, and the post says a waiting call "partly erases" the line (`:183`).
   - Risk: a careful reader who picks only link 2 (the strict static answer) is marked wrong. Rewording the stem to "Which two links undo the benefit of the split?" removes the ambiguity.

### Declined to judge
- **Book facts.** I did not check, for lack of the book text: that chapter 14 has Going Green's internal services sharing one database (`mdx:150`), the exact wording of the quotes "a fatal flaw" and "a good first step", and Hard Parts' "high static coupling" (`:111`).
- **Payday chart arithmetic.** Whether the thread counts in Saq06PaydayThreads exactly match 4,100 to 4,300 requests a minute at 9 s per answer. They are plausible with queueing, and no quiz answer depends on the exact numbers.
- **Image licensing.** The Shopify and Hystrix image licences, beyond noting that the proposal approved them.
- **Reread anchors in VI mode.** They point at EN heading ids. This is the same site-wide mechanism post 1 uses.
- **Responsive layout.** Mobile width was not measured. The figures use viewBox scaling with min-width and overflow-x scroll, as in post 1.

### Assessment
**Ready to merge: With fixes.** The model, tests, links, post numbers, figures and quiz are sound. The only must-fix is the sync-chain verdict, plus the matching sentence in the prose. The Minor items are quick wording and accessibility fixes.


---

Review of post 4 `arch-characteristics-defining-and-finding` on branch feat/arch-posts-2-4 compared with main. The review was read-only and I edited no files.

**Checks run**
- `node --test src/utils/swa-characteristics-model.test.ts`: 15 of 15 pass.
- `node scripts/quiz/validate.ts` on set-01 to set-08: all ok.
- `node scripts/quiz/mix.ts arch-characteristics-defining-and-finding`: 8 sets, 40 questions, "on target".
- Playwright against the dev server:
  - Post page at 390 px wide: scrollWidth is 390, so no horizontal scroll. No duplicate DOM ids. No console errors.
  - Text clipping and overlap were measured in EN and VI for all 5 post SVG figures and all 10 Saq04 quiz figures (each cloned visible before measuring): no clipping, no overlap.
  - Both demos hydrate on scroll and work.
- Grep for hex colours, `id=`, `<marker>`, `<defs>`, `Math.random` and `Date` in the post's figures and demos: nothing found. LunchRush uses a seeded mulberry32 at build time, so it is deterministic.
- Post numbers are correct: post 1 is intro, "Post 5" is measuring (fitness functions), "post 10" is microkernel/plug-ins (`arch-pipeline-and-microkernel`). The only link is to `/blog/arch-big-picture/`, which exists. Every reread anchor (what-vs-how-well, three-tests, four-families, said-and-unsaid, business-talk, reading-the-brief, pick-three) exists as an h2 id. No AI mentions.

## Critical
None.

## Important

**1. The ThreeTests demo marks readers wrong for answering the way the prose teaches.**
- Where: `src/components/demos/swa-characteristics-model.ts:78-110` (cards `payment-security`, `i18n`, `usability`), used by `SwaCharacteristicsThreeTestsDemo.tsx`.
- The problem: `payment-security` shows the card text "Customers can pay online" with `reading.capability: true`. But the post says at `arch-characteristics-defining-and-finding.mdx:93` (and VI line 346): "'Pay online' is a feature. 'Payments stay safe' is a capability."
- Failure scenario (reproduced in the browser): pick "Customers can pay online", answer Q1 = No. The demo says "Your answers put it here: Leave it out of the list. It describes what the system does: a feature." and then "This post answers question 1 the other way, and puts it in: Design concern."
- The same trap applies to two more cards whose literal text is a business fact, not a "how well" statement:
  - "The company plans to open shops overseas soon" (i18n)
  - "The chain wants to hire low-cost staff" (usability)
- Result: 3 of the 9 cards punish a reader for following Q1 literally.
- Fix options: reword the card text as the capability ("Payments stay safe", "Screens easy for new staff", "Works in other languages"), or label the card with the characteristic it implies.

## Minor

**2. Quiz set 06: the "after the clean-up" worksheet does not follow from the previous question.**
- Where: `src/data/quiz/arch-characteristics-defining-and-finding/set-06.json`, s06q4 and s06q5; `src/components/quiz/figures/Saq04BikeWorksheet.astro:5-11, 43-45`.
- s06q4 lists 7 slots. Removing the two answers (logo colours, map) leaves Availability, Elasticity, Customizability, Feasibility and Usability for tourists.
- The s06q5 figure, described as "after the clean-up", instead has a Performance row that never appeared. Usability for tourists has moved to "others considered", and Scalability shows up there too.
- Failure scenario: a reader doing the set in order sees the answer (c, Performance) come from a row that s06q4 never had, and wonders whether they misread q4.
- Fix options: add one setup line to the s06q5 stem ("the team then added performance…"), or drop "after the clean-up".

**3. The elasticity card is flagged as coming from the brief, though the prose says the brief never mentions it.**
- Where: `swa-characteristics-model.ts:67-77`.
- The card "Orders pile up around lunch and dinner" has `kata: true`, whose doc comment (line 35) means "comes from the Silicon Sandwiches brief". So the demo shows it with no "(not the kata)" tag.
- Prose at mdx:156 says "The brief says nothing about it", and KataDecoder marks the same line "(unwritten)".
- Failure scenario: a reader comparing the demo with the decoder gets two different answers to whether the noon rush is in the brief.

**4. One model test can never fail.**
- Where: `src/utils/swa-characteristics-model.test.ts:116-119`, "every tension refers to real candidates".
- `tensionsAmong([...ids])` only returns tensions whose two ids are already in `ids`, so the assertion is always true.
- Failure scenario: a typo in a `TENSIONS` pair (e.g. `'feasability'`) passes the test, and that tension silently never shows in the demo.
- Fix: iterate `TENSIONS` directly. It is not currently exported.

**5. The effort bar can never fill.**
- Where: `SwaCharacteristicsTopThreeDemo.tsx:23`.
- `maxEffort = effort(first 7) + 2 = 13`, but the most anyone can reach is 7 slots + 4 tensions = 11.
- Failure scenario: filling all seven slots with every tension active still shows a bar about 85% full, which weakens the "watch the effort grow" message at mdx:253.
- This is cosmetic.

## Declined to judge
- Screen-reader text is English only in both language modes: SVG `aria-label`s, the demo group labels "Requirements" and "Candidates", and "Remove X". Post 1's demos (e.g. `SwaPaymentTradeoffDemo.tsx:56`) do the same, so this is the series convention, not something this post introduced.
- The Pokémon GO SRE workbook figures ("true demand 200% higher", "20x the previous global peak", mdx:168-170) and the Google Cloud figures (15 minutes, 50x target, 10x worst case). I did not fetch the sources; they are consistent across the post and s05.
- Copyright of the two third-party screenshots (`pokemon-go-traffic.png`, `arc42-iso-25010.png`). They are attributed, are not book figures, and are outside the "book" check.
- Copyright against the book: the Vasa story, the Silicon Sandwiches brief (paraphrased), the worksheet (own layout), and the Families/Composite figures (stated to avoid the book's tables). I found nothing that looks like a reproduced table or long passage, but I could not compare against the book text.
- Which TENSIONS the book itself backs (customizability vs performance is labelled "the book's reasons"). I could not verify against the book.
- `description_vi` mentions Pokémon GO 50x while the EN `description` does not. This is an editorial choice.
- Some quiz judgement calls: s07q4 option a counted as a capability, s08q4 calling legal rules "cross-cutting" while s03q5 calls region-based privacy "cloud". Both can be defended and neither is a clear error.

---

## Review: post 3 `arch-modularity-cohesion-coupling-connascence` (feat/arch-posts-2-4 vs main)

All paths below are relative to the repo root `/Users/nguyennhatkhang/Downloads/learning/FluteInTheRain.github.io`. I did the whole review in one pass myself and edited no files. My Playwright scripts are in `/private/tmp/claude-502/-Users-nguyennhatkhang-Downloads-kmm-study/c29ff587-beb3-4093-846b-6dff03c33030/scratchpad/` (`clip.cjs`, `probe.cjs`, `qprobe.cjs`).

**Gate results**
- `node --test src/utils/swa-modularity-model.test.ts`: 15 of 15 pass.
- `node scripts/quiz/validate.ts` on set-01 to set-08: all report ok.
- `node scripts/quiz/mix.ts`: 8 sets, 40 questions, "on target".
- Playwright on the dev server, EN and VI:
  - No duplicate ids on the post page or the quiz page.
  - No console errors or hydration warnings.
  - No SVG text falls outside its viewBox, in all 7 post figures and all 8 quiz figures (the quiz figures were cloned into a visible container to measure them).
  - Every quiz reread anchor matches a rendered h2 id.

### Critical
None.

### Important

**1. Labels in the metrics demo plot overlap on the step the post tells readers to try**
- Where: `src/components/demos/SwaModularityMetricsDemo.tsx:168-179`. Each label goes at the dot's position plus a fixed offset (above the dot, or below it when I > 0.85). Nothing stops two labels from landing in the same place.
- Scenario (measured): the mdx at line 178 says "turn on Promotions → Orders". After that:
  - Orders moves to I 0.60, A 0, at x≈258.
  - Promotions moves to I 0.67, A 0, at x≈282.
  - Both middle-anchored labels sit at y=274, and Playwright reports the "Orders" and "Promotions" boxes overlapping in both EN and VI.
- Worse case: switch off "Delivery → Orders" while the default map is on. Orders becomes Ca 0, Ce 3, I 1, A 0, which is exactly Delivery's point. The two dots and labels draw on top of each other and one module disappears from the plot.
- Fix: offset or stack labels that collide, or merge points that share a position (for example "Orders, Delivery").

**2. The connascence demo says "Fine here." about code that is a live bug, and the quiz key says it still needs fixing**
- Where: `src/components/demos/swa-modularity-model.ts:132-136` and `src/components/demos/SwaModularityConnascenceDemo.tsx:92,166-169`.
- Scenario: choose "the same module", then pick Algorithm on snippet 3. One feedback box shows:
  - "Right: … One rounds and the other rounds down, so some orders come out a cent apart and Payment rejects them."
  - followed by "Fine here."
- Snippet 2 (Position) does the same thing: "the amount and the tip are swapped", then "Fine here."
- The post repeats the "fine" message:
  - `src/content/blog/arch-modularity-cohesion-coupling-connascence.mdx:240` ("fine here" inside one module).
  - Key takeaway `:304` "inside a module it is fine", and VI `:513` and `:577`.
- The quiz says otherwise. `set-08.json` s08q4 (id at line 249) keys "Yes, but it is less urgent". Its explanation says "Being close lowers the cost of a coupling; it does not remove it" and "two rules still give two answers".
- The book backs "less damaging / fine when closer" (full_text ~2445-2465), so the triage rule is sound. The problem is the wording on snippets that are outright defects.
- Fix: word the "fine" verdict as "tolerable here / lower priority" in `VERDICT.fine` and in the takeaway, or keep defect-shaped snippets out of the "fine" wording.

### Minor

**3. The post calls `Payment` the far corner of the zone of pain, but the model puts `Menu` there**
- Where: mdx `:209`, VI `:482`. The text says left-pad had "no abstraction: the far corner of the zone of pain. In the kata, `Payment` plays that part".
- In the model, Payment has A 0.2 (its interface) and D 0.8. Menu is the far corner: A 0, I 0, D 1.00, confirmed in the rendered table.
- Fix: say Menu, or drop "far corner" for Payment.

**4. A model test file has a coverage gap and stale names**
- Where: `src/utils/swa-modularity-model.test.ts`.
- Gap: the claim at mdx `:184` (turn on Promotions → Orders on top of the default map and "no number turns red") has no test. The only nearby test (`:103-110`) covers a *flipped* arrow, which the prose never mentions. Playwright confirms the claim holds today (Orders D 0.40, Promotions D 0.33, both "near the line"), but nothing guards it.
- Stale names: the header comment at `:2` names components that do not exist (`SwaKataDependencyMap`, `SwaCouplingMetricsDemo`, `SwaConnascenceRefactorDemo`).

**5. Without JS, both demos show controls that do nothing**
- Metrics demo (`SwaModularityMetricsDemo.tsx:52-78`):
  - The server-rendered checkboxes and buttons stay enabled.
  - Without JS a reader can untick an arrow; the checkbox changes but the table and plot don't.
- Connascence demo (`SwaModularityConnascenceDemo.tsx:108-123,190-201`):
  - The locality buttons do nothing without JS.
  - The fallback `<details>` leaves out the same-module / different-module verdict, which is the demo's whole point.

**6. Some reader-facing aria-labels are English only, against the EN+VI rule**
- `SwaModularityMetricsDemo.tsx:65` ("DiscountPolicy interface") and `:146` (plot description).
- `SwaModularityConnascenceDemo.tsx:109` and `:144`.
- A screen reader in VI mode gets English.

### Checked and fine
- **Post numbers:** "post 1" links to `/blog/arch-big-picture/`. "Post 6" (quantum) and "post 7" (components) match the order in `src/data/series.ts:1788-1808`. The VI "bài" numbers match too.
- **Links:** the only internal link target is arch-big-picture, which exists and is not a draft.
- **Numbers in the prose:**
  - Every number in the table (mdx `:153-159`), DiscountPolicy A 0.25, and the zones of Payment and Menu match the model and its tests.
  - The figures import the same model, so they agree.
  - The granularity figure's arrow counts (6 and 35) agree with its aria-label.
- **Rendering:**
  - The connascence demo's first render matches between server and client (it uses a `mounted` flag). `useId` is safe across the two islands because the integration passes `identifierPrefix`.
  - No Math.random or Date in any render.
  - All colours are CSS tokens. No defs or markers anywhere.
- **Quiz content:**
  - Figures match their answers: the SchoolMap counts, Payout Ca 3, the ShopChart D values and the Catalog sum (A 0.1, D 0.8).
  - Figure alt text and labels don't give away answers. ShopChart deliberately leaves the corners unnamed.
  - No AI mentions. The grep hits are the Vietnamese word "ai", meaning "who".
- **Against the book (`books/fosa/full_text.txt`):**
  - These claims match: the Constantine quote, the "e for exit" memory aid, the Second Law in the LCOM context, the limits of Cyclomatic Complexity, the order of the cohesion kinds, Weirich's two rules, and the Values/Timing examples.
  - Book quotes are short. The LCOM figure and the strength grid are original layouts, not copies of the book's figures.

### Declined to judge
- **npm times:** "4:05 PM npm announces" and the other npm timings in `SwaModularityLeftPad.astro:22-25`. They match the approved proposal (`docs/superpowers/specs/2026-12-01-arch-posts-2-4-proposals.md:350,377`), but I couldn't fetch the npm blog itself.
- **Image licences:** whether xkcd's CC BY-NC 2.5 suits this site, and what the share-alike terms of CC BY-SA mean for the connascence.io screenshot. These are licence and policy calls, outside the code review.
- **Practicing Ruby claim:** s06q4 says that article shows "a fingerprint function". I could not read the source.
- **Reread links in VI mode:** the anchors point at English heading ids, which are hidden in VI mode. Whether the jump still lands correctly is site-wide quiz behaviour, not specific to this post.
- **Untested views:** dark-mode contrast and phone-width layout. I measured only at 1280px. The figures have `min-width:640px` with horizontal scroll, the same pattern as the other posts.
- **Scope:** I didn't review the components shared with post 1 (`DemoFrame`, `Figure`, `QuizMedia`).