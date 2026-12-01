# Proposals for posts 5–6 (Software Architecture series)

Drafted 2026-12-01 by two parallel agents (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval.


---

STEP 4 PROPOSAL: post 6 of 21, `arch-quantum-scope` (act Foundations, book ch. 7, kata Going Green (book's own))

What I checked first (read-only, nothing written):
- Post 1 (`arch-big-picture`) already has the Auction/Payment "call directly or through a queue" demo (`SwaPaymentTradeoff`) and the Concepts terms Synchronous call, Message queue and Monolith. So this post does not re-teach the burst-and-queue idea. Its sync/async section is about availability being bound across a quantum, set in Going Green.
- Post 3 already defines Granularity, Static and Dynamic connascence and Locality, and ends with "Post 6 builds on it with the architecture quantum". This post links to that and adds no code metrics.
- Post 4 already defines Operational characteristic, Composite characteristic and Elasticity, and owns how characteristics are found. This post takes Going Green's clusters as given and links to post 4.
- Later posts: granularity goes to post 14 (ch. 18), Going Green as service-based to post 11 (ch. 14), the fallacies to post 8, event-driven depth to post 12.

1. FRONT MATTER
- Slug: `arch-quantum-scope`
- Title EN: "The architecture quantum: where to split a system whose parts need different things"
- Title VI: "Architecture quantum: tách hệ thống ở đâu khi mỗi phần cần một thứ khác nhau"
- Description EN (177 chars): "A busy kiosk, a careful ledger and weekly pricing changes rarely fit in one deployable. How the architecture quantum, shared databases and synchronous calls show where to split."
- Description VI (217 chars): "Quầy kiosk đông khách, sổ sách cần chặt chẽ, quy tắc định giá đổi hằng tuần: ba nhu cầu khó nằm chung một khối triển khai. Architecture quantum, database dùng chung và lời gọi đồng bộ cho biết nên tách hệ thống ở đâu."
- Category: `system-design`
- Tags: ["software-architecture", "architecture-quantum", "coupling", "monolith-vs-distributed", "architecture-katas"]

2. ANGLE
For a developer in their first two years: Going Green's kiosks, back office and phone-assessment team each need different things from the software. How do you tell whether one deployable can serve all three, which hidden wires (a shared database, a shared library, a synchronous call) would glue them back together, and what that answer says about monolith versus distributed?

3. OUTLINE
The English body is about 2,400 words. Each section introduces at most 2 new terms. Every visual is mirrored in the `<Vi>` block. Components use the `Swa*` prefix, and the demo logic goes in `swa-demo-model.ts` so `node --test` can test it.

Opening (no heading)
- Hero (real image, public domain): "Canadian Bridge Expansion Joint.jpg" from Wikimedia Commons (https://commons.wikimedia.org/wiki/File:Canadian_Bridge_Expansion_Joint.jpg).
  - Caption idea: one road, but each section of the bridge moves on its own, and the joint is placed where they are allowed to differ.
  - The image is 800×600, so check sharpness in Step 6.
- Quote: the book's tip, short and attributed: "Higher coupling is allowed for narrower scopes; the broader the scope, the looser the coupling should be." (Richards and Ford, ch. 7)
- Hook (the real-world case, section 4): until 2019, Shopify's storefront pages ran inside the same Rails monolith as checkout, admin and the APIs.
  - The storefront needed speed and could accept more complex code to get it. Payments needed correctness and code that is easy to read.
  - Shopify rebuilt the storefront as its own single-purpose app that reads from replicas, and reported average server response times 4x to 6x faster.
  - The point for the reader: one program had been forced to serve two different sets of needs.
- Four questions:
  1. Why can't one list of characteristics cover a whole system?
  2. What exactly is the unit you split along?
  3. Which wires quietly glue parts back together?
  4. What does the answer tell you about monolith versus distributed?
- TL;DR Callout.
- Concepts: Scope (of a characteristic), Deployable (a unit you can release on its own).

## One system, many needs | Một hệ thống, nhiều nhu cầu (~300 words)
- Question it answers: why is "the system must be scalable and secure" usually the wrong sentence?
- Kata scene: one day at Going Green.
  - Saturday crowds at the kiosks and on the website asking for quotes.
  - The accountant closing the month and needing every payment traceable.
  - The assessment team adding rules for a phone model released this week.
  - One setting for the whole system either pays to scale the ledger, or slows down the assessment team.
- The book's point: older ways of listing characteristics assumed one set for the whole system, and the authors call that a fatal flaw. Link to post 4 for how the clusters were found.
- Visual: SVG figure 1 `SwaOneSetStrain`. The three Going Green areas are rows. Columns are "how many users", "how often it changes" and "how careful with records". One "whole system" line runs across, and red marks show where it over-serves or under-serves each row.
  - This is our own layout. It is not the book's cluster figure (Fig 7-6).
  - Each level gets a "say …" assumption in the sentence; no numbers are presented as Going Green's real figures.
- Concepts: Conflicting characteristics (two needs that pull against each other, such as deploy fast vs audit every change), Scope (only if not already used in the intro; otherwise Business driver gets a short recap with a link to post 2 and is not counted as new).

## The architecture quantum | Architecture quantum là gì (~400 words)
- Question it answers: what is the smallest piece a set of characteristics can belong to?
- Order of explanation:
  - Plain idea first: the smallest part of the system that can run on its own, together with its own data.
  - Analogy: flats in one building that each have their own water meter and main valve.
  - Example: Going Green's assessment rules plus their database.
  - Then the book's four features in plain words: deploys on its own, does one purposeful job, loosely wired to other quanta, and synchronous calls to other quanta count against it.
- Key consequence: the database is part of the quantum. A legacy system on one shared database is a quantum of one, however many services it has.
- Note on the word: the plural is "quanta", like data and datum. One line only.
- Visual: SVG figure 2 `SwaQuantumBoundary`. One Going Green quantum is drawn as a dotted boundary around its screen, service and database. Arrows show what may cross the boundary (a message, an API call) and what may not (a shared table).
- Concepts: Architecture quantum, Independently deployable.

## Four kinds of coupling | Bốn kiểu coupling (~350 words)
- Question it answers: "these parts are coupled" is too vague. Coupled how?
- The book's test: two things are coupled if changing one might break the other.
- Table with 4 rows, one per kind, each with a Going Green example:
  - Semantic: a phone must be assessed before it is paid for. The problem itself forces this, and no architecture removes it.
  - Implementation: one database or two? The team chooses this.
  - Static: Quote and Item Status both use the same address library, which puts them in the same quantum.
  - Dynamic: at runtime, Quote asks Pricing for today's price.
- One sentence links back: this is post 3's static vs dynamic split, moved up from code to whole deployables.
- Visual: the table, plus SVG figure 3 `SwaCouplingFourWays`, a small 2×2: "set by the problem / set by the team" against "visible in the wiring / visible only at runtime". Can be dropped to stay at 5 figures if the table is enough.
- Concepts: Semantic coupling, Implementation coupling. Static and dynamic coupling are defined in the table cells, so the box stays at two terms.

## What merges quanta | Cái gì gộp các quantum (~400 words, holds DEMO 1)
- Question it answers: you deployed two services separately. Why are they still one quantum?
- Kata scene: Assessment and Accounting each get their own service but keep one internal database. A schema change for a new phone model now needs the auditors' sign-off.
  - This is the book's own ch. 14 twist, where Going Green ends up with two quanta because the internal services share a database. Mention it as a preview only and link to post 11.
- Brittleness: the book's rename example (a field `State` becomes `StateCode`, and callers break that nobody knew about).
- Fowler's "integration database" as the industry name for the shared-database trap.
- Bounded context in one plain paragraph: each part keeps its own `Customer`, and the parts reconcile where they talk. Depth is left to post 7.
- Rule: tight coupling is fine inside a narrow scope; keep it loose across wide ones.
- Real visual: the 1943 Seaman's Pocket-Book drawing of a ship's watertight compartments (public domain, Wikimedia). A shared database is a door left open between two compartments.
- DEMO 1 `SwaQuantumWiring` ("Draw the wires, count the quanta"):
  - The reader sees six Going Green parts: Quote, Item Status, Receiving, Assessment, Accounting, Reporting.
  - They switch links on and off: shared database, shared library, synchronous call, message queue.
  - The demo groups parts into quanta, with a union over static links, and draws each boundary.
  - For each quantum it lists the merged characteristic needs and flags conflicts, for example "deploy several times a week" next to "every change audited".
  - Presets: "everything on one database" (1 quantum), "the three clusters" (3), "internal database shared" (2).
  - The last question in the demo: which link would you cut first, and what does cutting it cost? (Answer: data sync between two stores.)
  - Seeded, deterministic first render.
- Concepts: Bounded context, Brittle architecture.

## Calls that bind | Lời gọi trói buộc (~400 words, holds DEMO 2 and the second real-world source)
- Question it answers: two quanta with separate databases can still sink each other. How?
- Kata scene: the kiosk's quote screen calls Assessment's pricing rules synchronously.
  - Assessment redeploys several times a week, and the kiosk cannot quote during each deploy.
  - If month-end reporting slows Accounting and the payment-confirmation screen calls it directly, customers wait too.
- The rule: a synchronous call ties the caller's operational characteristics to the callee's. In practice that redraws the quantum boundary that static coupling set.
- Options:
  - Async through a queue (recap post 1's demo in one sentence, no repeat).
  - The kiosk keeps a local copy of today's price table, the same move Shopify made with read replicas.
  - Event-driven depth is left to post 12.
- Real-world source: Netflix's Hystrix wiki.
  - The arithmetic, sourced: an app that depends on 30 services, each up 99.99% of the time, is up 99.7%. That is 3,000,000 failures per billion requests and 2+ hours down per month.
  - Their observation: one slow dependency can tie up every request thread within seconds.
  - Hystrix itself is now in maintenance mode (README). Say so; the idea outlived the library.
- Real visual: the Hystrix wiki diagram `soa-3-640.png`, a single slow dependency blocking user requests.
- DEMO 2 `SwaSyncChain` ("How often can the kiosk give a quote?"):
  - The reader sets the uptime of each service the quote calls (Pricing, Assessment rules, Customer record) and how many calls are in the chain.
  - Each call can be flipped from "wait for answer" to "use cached copy / queue".
  - Output: the quote screen's uptime (the product of the synchronous ones) and minutes down per month. Cached or queued calls drop out of the product, and the "data may be a day old" cost appears instead.
  - The assumption that failures are independent is stated in the sentence, not as a disclaimer.
  - This teaches something different from post 1's throughput demo.
- Concepts: Dynamic coupling (at the system level), Cascading failure.

## Going Green, drawn | Vẽ lại Going Green (~350 words, owns the kata analysis)
- Question it answers: put it all together. Where do the boundaries go, and why does assessment get its own?
- Kata scene, paraphrased:
  - The three clusters: public-facing (scalability, availability, agility), back office (security, data integrity, auditability), assessment (maintainability, deployability, testability, which add up to agility; link to post 4 for composites).
  - The business reason: new phone models keep arriving, and the faster assessments are updated, the more of the newer, higher-value devices GG can resell.
  - The book's answer to "one design for all eight?": possible but hard, because they pull against each other.
  - So the clusters become the three quanta. The book calls this a good first step toward service size; link to post 14.
- Visual: SVG figure 4 `SwaGreenQuanta`.
  - Our own layout: the device's journey left to right (quote, receive, assess, pay, resell or recycle, report).
  - Three dotted quantum boundaries over it. Solid arrows for sync calls and dashed for async (the ch. 23 convention, which post 18 teaches).
  - A margin note on each boundary names the one characteristic that justifies it.
  - It deliberately does not follow the book's Fig 7-7 layout (see risks).
- Concepts: Quanta (plural), and one recap rather than a new term. If a second new term is needed: Service granularity (how big each deployable is), different from post 3's code granularity.

## Monolith or distributed? | Monolith hay phân tán? (~300 words)
- Question it answers: what does the scope tell you about the overall shape?
- Content: the book's four-step scope check, in our own form: four questions in prose plus a table. It is not a redrawn decision tree (Figs 7-1 to 7-4).
  1. Can one set of characteristics carry the whole system? If yes, choose a monolith with one database released together, and you are done.
  2. If no: where are the quantum boundaries?
  3. Data: one shared database, or split along the boundaries?
  4. Between quanta: synchronous or asynchronous?
- Visual: SVG figure 5 `SwaScopeQuestions`, a table-like figure that runs three systems through the four questions:
  - Going Green: 3 quanta.
  - A school timetable app (say 2 admins and a few hundred students), where one set fits, so a monolith.
  - Shopify storefront vs checkout: the real case, for 2 sets.
- Callout (note): scope in the cloud. With containers, the orchestrator's limits become part of the scope. With managed functions and databases, you rely on what the provider advertises. Elasticity is now a setting, but provider availability and security are new trade-offs.
- Hand-off: post 8 covers what you pay once you go distributed (the fallacies).
- Concepts: Distributed architecture, Lockstep deployment.

## Key takeaways (5 bullets) and ## Review questions (5 why/what-breaks questions, each naming its section). No visuals.

Visual totals:
- On-page SVG figures: 5 (`SwaOneSetStrain`, `SwaQuantumBoundary`, `SwaCouplingFourWays` (optional), `SwaGreenQuanta`, `SwaScopeQuestions`). If `SwaCouplingFourWays` is dropped, the count is 4, still within 4–6.
- Demos: 2 (`SwaQuantumWiring`, `SwaSyncChain`).
- Real visuals: 4.
  - Hero: bridge expansion joint, public domain.
  - Shopify's "Old / New Storefront Implementation" diagrams (`OldArchitecture.jpg`, `NewArchitecture.jpg`) in the hook or the last section.
  - 1943 watertight-compartments drawing, public domain.
  - Hystrix wiki `soa-3-640.png`.

4. REAL-WORLD CASE
- What: Shopify's storefront rewrite. Maxime Vaillancourt, Shopify Engineering, 2020-08-20.
  - The storefront ran in the same Rails monolith as checkout, admin and the APIs.
  - The storefront had stricter performance needs and could accept more complex code. Payment processing must favour correctness and readable code.
  - From January 2019 the storefront was rebuilt as a dedicated single-purpose app. It reads from dedicated read replicas, uses caches with a canonical data store as fallback, and checkout, admin and APIs stay in the monolith.
  - A Lua/OpenResty router sent sample traffic to a verifier that compared old and new responses. Circuit breakers fall back to the legacy path.
  - Reported results: average server response 4x–6x faster; Apdex +0.11 on average (+0.20 on cache misses); merchants saw about 500 ms better time-to-first-byte.
- Why it fits: it is a real version of Going Green's "public-facing vs back office" split. Two parts of one product needed different characteristics, so they became different deployables, each with its own data access.
- Second source (supports the sync section; not a second case): Netflix Hystrix wiki home. 30 × 99.99% → 99.7% uptime, 3,000,000 failures per billion requests, 2+ hours per month. I checked the arithmetic: 0.9999^30 = 0.99700, which is about 2.16 h per 30 days.
- Sources read:
  - https://shopify.engineering/how-shopify-reduced-storefront-response-times-rewrite
  - https://github.com/Netflix/Hystrix/wiki
  - https://github.com/Netflix/Hystrix (README, maintenance-mode notice)

5. SOURCES
- Book: *Fundamentals of Software Architecture* (2nd ed.), Mark Richards and Neal Ford.
  - Ch. 7 (main).
  - Ch. 14, for the Going Green two-quanta passage only, as a preview.
  - Checked against `books/fosa/full_text.txt` lines 4404–4851 (ch. 7 in full: quantum definition, four couplings, `State`→`StateCode`, the scope tip, Payment 500 ms example, decision steps, Going Green kata, cloud scoping) and 9450–9665 (ch. 14 Going Green).
- Web, read and planned for use:
  - Shopify Engineering, "How Shopify Reduced Storefront Response Times with a Rewrite": https://shopify.engineering/how-shopify-reduced-storefront-response-times-rewrite
  - Netflix Hystrix wiki, "Home": https://github.com/Netflix/Hystrix/wiki
  - Netflix Hystrix README (status): https://github.com/Netflix/Hystrix
  - Martin Fowler, "BoundedContext" (2014-01-15): https://martinfowler.com/bliki/BoundedContext.html
  - Martin Fowler, "IntegrationDatabase" (2004, updated 2015): https://martinfowler.com/bliki/IntegrationDatabase.html
  - Wikimedia Commons, Canadian Bridge Expansion Joint (public domain): https://commons.wikimedia.org/wiki/File:Canadian_Bridge_Expansion_Joint.jpg
  - Wikimedia Commons, Compartments and watertight subdivision of a ship's hull (Seaman's Pocket-Book, 1943; public domain): https://commons.wikimedia.org/wiki/File:Compartments_and_watertight_subdivision_of_a_ship%27s_hull_(Seaman%27s_Pocket-Book,_1943).jpg
- Read for the book-vs-web check only, not cited: Dan Lebrero's summary of *Software Architecture: The Hard Parts* (https://danlebrero.com/2022/03/30/software-architecture-the-hard-parts-book-summary/).
- Could not read: O'Reilly's preview of *The Hard Parts* ch. 2 (403).

6. QUIZ SIZE: 40 (8 sets), domain `human`. Score 5 of 5 (4 if Consequence is judged false; still 40).
- Breadth: TRUE. 7 content sections, about 2,400 words, many concepts: scope, the quantum's four features, four couplings, merge rules, sync binding, the kata analysis, the scope questions.
- Consequence: TRUE. A wrong boundary causes outages and data trouble, such as a shared database blocking deploys or a synchronous chain multiplying downtime (the Hystrix numbers).
- Dependency: TRUE. In `series.ts`, post 7 (components) builds on it. It is in the "picking a style" reading path. Posts 8, 11, 14 and 15 rely on quanta.
- Several things to judge: TRUE. Whether one set fits, which wire merges quanta, sync vs async across a boundary, where Going Green's lines go, monolith vs distributed.
- Work relevance: TRUE. Junior developers meet shared databases, shared libraries and "just call the other service" decisions in ordinary tickets.
- Quiz transfer ideas, in line with "test the idea, not the example": a clinic app (booking vs medical records), a school timetable app (one set fits, so a monolith), Silicon Sandwiches' map service called synchronously.

7. RISKS AND OPEN POINTS
1. Book vs web, quantum definition.
   - FoSA 2e lists "low external implementation static coupling" and "synchronous communication with other quanta".
   - *The Hard Parts* (2021), per Lebrero's summary since O'Reilly gave 403, lists "high static coupling" and "synchronous dynamic coupling".
   - These don't contradict each other: one describes the wiring inside a quantum, the other the wiring between quanta. The post should say so in one sentence so readers who meet either wording aren't confused.
   - The book's phrase "synchronous communication with other quanta" as a feature reads oddly. The post explains it as "sync calls pull quanta together", which is what the chapter's text says.
2. Book-internal tension: ch. 7 draws three Going Green quanta, while ch. 14's service-based design has two (the internal services share one database). It is a strong teaching point for "a shared database merges quanta", but the full ch. 14 design belongs to post 11. Use it as a one-paragraph preview and a demo preset only.
3. Figure-copy risk:
   - Figs 7-1 to 7-4 (decision tree), 7-5 (requirements), 7-6 (clusters) and 7-7 (Going Green quanta) are images I could not see in the text export.
   - `SwaGreenQuanta` uses a journey-timeline layout and `SwaScopeQuestions` a table, so they cannot match by accident. A reviewer with the PDF should still glance at Fig 7-7 before Step 6.
   - The cluster table (three parts × characteristics) appears in prose and SVG labels; paraphrase it, don't copy it.
4. Overlap:
   - Post 1 owns the Auction/Payment burst-and-queue demo, so this post uses an availability-chain demo in Going Green terms and does not reuse the book's 500 ms example.
   - Post 3 owns connascence and the code metrics; linked only.
   - Post 4 owns how clusters are found and the agility composite; linked only.
   - Post 7 owns DDD and bounded contexts in depth; this post gives one paragraph.
   - Post 9's planned case is Shopify's modular monolith. Using Shopify's storefront extraction here is a different story from the same company. Khang should OK the reuse, or I swap the hook for the Hystrix case alone.
   - Post 8 owns the fallacies; post 14 owns granularity.
5. Licences that need Khang's OK:
   - The bridge joint and ship drawing are public domain; no issue.
   - The Shopify diagrams are copyrighted and would be used with attribution, like the Fowler screenshot in post 1.
   - The Hystrix wiki images are in an Apache-2.0 repo, but the wiki's image licence isn't stated. Treat them as attributed fair use, or drop them and draw our own `SwaSyncChain` figure instead.
6. Numbers:
   - Shopify's "4x to 6x" is the 2020 post's own claim; a later status line on the same page says "4x". Quote "4x to 6x" attributed to the post, with the date.
   - Hystrix's 99.7% assumes independent failures. State that assumption in the sentence.
   - No Going Green numbers exist in the book; every kata number in figures and demos uses "say …" wording.
7. The hero image is small (800×600), so check sharpness in Step 6. Fallback: the CC BY-SA 4.0 Krems bridge joint (4000×3000), which needs share-alike credit and Khang's OK.
8. Step 3 (Khang's own experience) has not been collected; no personal story is assumed.

---

STEP 4 PROPOSAL: post 5 of 21, `arch-fitness-functions-governance` (act Foundations, book ch. 6, kata Going, Going, Gone, borrowed)

Read-only run: I did not create or edit any repo file. The only file written was scratch HTML under the session scratchpad (`/private/tmp/claude-502/-Users-nguyennhatkhang-Downloads-kmm-study/c29ff587-beb3-4093-846b-6dff03c33030/scratchpad/web/`).

Checked first:
- Post 1 defines "fitness function" in one line and promises "Post 5 writes a few".
- Post 4 (`arch-characteristics-defining-and-finding.mdx`, line 195) hands over "how to measure each part" of a composite such as agility.
- Post 3 owns Ca/Ce/I/A/D and the main sequence. This post only links back to it.
- The DDIA post `reliable-scalable-maintainable-data-systems` already teaches percentiles and tail latency ("Why averages hide tail latency"). This post links to it and does not re-teach it.
- Posts 2–4 use Silicon Sandwiches. This post uses only Going, Going, Gone (GGG).

1. FRONT MATTER
- Slug: `arch-fitness-functions-governance`
- Title EN: "Fitness functions: turning 'it must be fast and never drop' into checks that run every day"
- Title VI: "Fitness function: biến 'phải nhanh, không được sập' thành phép kiểm chạy mỗi ngày"
- Description EN (171 chars): "\"Fast\" and \"reliable\" mean nothing until you measure them. How to measure them, and how fitness functions keep an auction site's rules true in the build and in production."
- Description VI (216 chars): "Ghi \"phải nhanh, không được sập\" lên wiki thì vài tháng sau chẳng ai nhớ. Cách đo characteristic và dùng fitness function để build tự báo đỏ khi luật kiến trúc bị phá, và vì sao Netflix vẫn chạy khi AWS sập năm 2015."
- Category: `system-design`
- Tags: ["software-architecture", "fitness-functions", "architecture-governance", "chaos-engineering", "architecture-katas"]

2. ANGLE
For a developer in their first two years: GGG's architects wrote down "the auctioneer's connection must never drop, and bids must show up fast while an auction closes". The post shows how to turn those words into numbers, then into automated checks that fail the build or raise an alert when someone breaks them, so the rules still hold months later without anyone policing pull requests.

3. OUTLINE (English body about 2,400 words, at most 2 new terms per section, every visual mirrored in the VI block)

Opening (no heading)
- Hero (real image): a Boulton and Watt centrifugal governor. Wikimedia Commons "Boulton and Watt centrifugal governor.jpg", Andy Dingley, CC BY 3.0.
  - Metaphor: "governance" comes from the Greek *kubernan*, to steer (book). A governor holds an engine's speed in bounds by itself, with nobody watching.
  - Public-domain fallback if CC BY is not OK: "Preflight checklist (14443492762).jpg" (US Air Force, PD).
- Quote: the book's line from the chaos engineering passage, "it's not a question of if something will eventually break, but when." Attributed to Richards and Ford, ch. 6.
- Hook (real-world case): on Sunday 20 Sep 2015, DynamoDB in AWS US-EAST-1 started failing at about 3 a.m. PDT. Errors spread to about 22 other AWS services for six to eight hours. Netflix, which ran entirely on AWS, reported no "significant impact".
  - TechRepublic credits two things: chaos engineering, and multi-region active-active replication that let Netflix move traffic to another region.
  - Pivot to GGG: our auction site has written rules too. How do we know they still hold next month?
- Four questions:
  1. Why are -ilities hard to measure?
  2. What can you actually measure?
  3. How do you turn a rule into an automatic check?
  4. How do you keep those checks from turning into bureaucracy?
- TL;DR Callout.
- Concepts: **Governance** (steering the build toward the decisions, not policing people); **Region** (a separate group of cloud data centres in one area).

## Vague words | Những chữ mơ hồ (~280 words)
- Question it answers: why can't you check "the auction must be wicked fast"?
- Kata scene: three GGG teams each mean something different by "fast".
  - The bidder app team means how fast the page loads.
  - Operations means average response time.
  - The auctioneer team means "my entered bid shows on every bidder's screen at once".
- Content: the book's three reasons, paraphrased (not physics, wildly varying definitions, composite). The fix is to break the word into measurable parts and agree on one vocabulary. This picks up post 4's agility hand-off in one sentence.
- Visual: SVG `SwaVagueToMeasurable`. One vague sentence on the left splits into three measurable statements on the right, with the assumption stated in the label (for example "say: 99 of 100 bids reach bidders within 1 s during the last minute"). Our own layout.
- Concepts: **Ubiquitous language** (one agreed meaning per word across teams); **Objective measure** (a number two people would read the same way).

## Three kinds of measure | Ba kiểu đo (~320 words)
- Question it answers: what can you measure, and where do the numbers lie?
- Content:
  - Operational: bid latency. An average hides the 1% of slow bids, so also watch the maximum and statistical bands. Link to the DDIA post for percentiles.
  - Structural: no single metric for "good architecture", only narrow ones (next section; post 3).
  - Process: test coverage, which 100% with no assertions still does not prove; deploy success rate; deploy time; bugs per deploy.
- Visual: a table with three rows (operational, structural, process), each with a GGG example and a trap. Plus a warning Callout: "100% coverage, zero assertions".
- Concepts: **Operational measure**; **Process measure**.

## Counting paths | Đếm số nhánh trong code (~300 words)
- Question it answers: can you put one number on how tangled a function is?
- Kata scene: our own GGG function, `acceptBid(bid, auction)`, with three decisions: auction closed, bid below the current high, bidder blocked. That gives CC = 4. It is not the book's `decision(c1, c2)` example.
- Content:
  - Teach CC as "decision points + 1", then the E − N + 2 formula on a control-flow graph.
  - Thresholds: the industry says under 10 (McCabe/NIST, up to 15 with a written reason); the authors prefer under 5.
  - CC cannot tell essential complexity from accidental complexity.
  - Coupling metrics: one line and a link to post 3.
- Visual: SVG `SwaBidPaths`, the four paths through `acceptBid` drawn as a flow, with the count beside it. Not the book's Fig 6-1 graph.
- Concepts: **Cyclomatic complexity**; **Accidental complexity**.

## From rule to check | Từ quy tắc thành phép kiểm (~320 words)
- Question it answers: who makes sure the team follows the rule when the deadline is tomorrow?
- Content:
  - Modularity is "important but not urgent", so schedule pressure wears it down.
  - The lineage: XP → CI → DevOps → automated governance.
  - The fitness function idea comes from genetic algorithms, explained with one plain travelling-salesperson line. The book's definition ("any mechanism that provides an objective integrity assessment…") is quoted short.
  - A fitness function is a way of looking at existing tools (tests, metrics, monitors, chaos), not a new framework.
  - The five steps, paraphrased: pick a characteristic and a number, pick the mechanism, explain it first, wire it into the build or production, tune the threshold.
- Visual: SVG `SwaWhenCaught`, a timeline of when a stray import is noticed. Code review a week later means a week of damage; a build check catches it in minutes. Our own drawing of the book's "code review is too late" point.
- Concepts: **Fitness function** (the full definition, building on post 1's one line); **Continuous integration**.

## Guarding the structure | Giữ cấu trúc của hệ thống đấu giá (~350 words)
- Question it answers: how do you stop a dependency rule from eroding?
- Kata scene: GGG components from the book's ch. 8 list. Rules:
  1. No cycle between `AuctionSession` and `Payment`. Payment must never call back.
  2. The read-only `BidStreamer` and `VideoStreamer` may not depend on `BidCapture`.
  3. A distance-from-main-sequence threshold, one line plus a link to post 3.
- Content:
  - ArchUnit-style rules for GGG packages, as short pseudocode in the style of `slices().matching(...).should().beFreeOfCycles()` and `layeredArchitecture()...mayOnlyBeAccessedByLayers(...)`. Never the book's listings.
  - From the web, not the book: ArchUnit's `FreezingArchRule`. It records today's violations and fails only on new ones, so an old codebase can adopt a rule without fixing everything first.
- DEMO 1: `SwaFitnessRulesDemo`, "Accept the auto-import, watch the build".
  - The reader clicks IDE-style "auto-import?" prompts that add arrows between GGG components.
  - Three checks rerun live: no cycles, streamers are read-only, payment does not call back. Each shows green or red with a plain failure message.
  - A "freeze today's violations" toggle shows the same codebase with only new violations failing.
  - Seeded. Logic in a plain `.ts` model for `node --test`.
  - Distinct from post 3's metrics demo: pass/fail rules and build gating, no Ca/Ce/I/A/D numbers.
- Real visual: a screenshot of the ArchUnit User Guide's layered-architecture or cycle section.
- Concepts: **Cyclic dependency**; **Baseline (frozen violations)**.

## Guarding it while it runs | Canh hệ thống khi đang chạy (~350 words)
- Question it answers: some rules can only be checked in production. How?
- Kata scene: the auctioneer path is checked by a heartbeat every few seconds; bid delivery is watched during the closing burst.
- Content:
  - Chaos engineering as a production fitness function: Chaos Monkey and the Simian Army in a few lines (Conformity, Security and Janitor monkeys as governance, from the book).
  - principlesofchaos.org: steady state, hypothesis, minimize blast radius.
  - For GGG: kill one `BidCapture` instance during a closing minute, with a small blast radius first.
- DEMO 2: `SwaClosingMinuteDemo`, "Alert on the right number".
  - The reader sets how many bidders rush in during an auction's last 60 s and toggles "kill one BidCapture instance at 40 s".
  - The reader picks what the alert watches (average, p99 or max) and a threshold.
  - The chart shows the average staying green while p99 crosses the line. A separate auctioneer-heartbeat lane shows whether the auctioneer path stays up.
  - Seeded. Assumptions are stated in the labels.
- Real visual: a screenshot of the Netflix/chaosmonkey GitHub README (Apache-2.0 repo).
- Concepts: **Chaos engineering**; **Blast radius**.

## Four ways to sort checks | Bốn cách phân loại phép kiểm (~250 words)
- Question it answers: which checks run when, and how much do they cover?
- Content: atomic vs holistic and triggered vs continual, from *Building Evolutionary Architectures* (not FoSA ch. 6; see risks).
- Visual: SVG `SwaCheckGrid`, a 2×2 grid with GGG's checks placed in cells:
  - cycle rule: atomic + triggered
  - p99 bid alert: atomic + continual
  - closing-burst load test that checks latency and the auctioneer heartbeat together: holistic + triggered
  - chaos kill during live closings: holistic + continual
- Not a book figure: the book's Fig 6-2 shows mechanisms, not these axes.
- Concepts: **Atomic vs holistic**; **Triggered vs continual**.
- If over budget: merge this section into the previous one.

## The 2015 outage | Ngày AWS sập năm 2015 (~280 words; holds the real-world case)
- Question it answers: what does a continual check buy you, and what does it cost?
- Content:
  - The case in detail.
  - Adrian Cockcroft's "about 25 percent" extra cost for active-active, which he called an "insurance policy". This is the First Law from post 1.
  - Back to GGG: the auctioneer path earns this insurance. A replay of old auction videos probably does not. This sets up post 6 (quantum).
- Visual: SVG `SwaOutage2015`. The AWS timeline on one lane (~3 a.m. DynamoDB errors, spread to ~22 services, DynamoDB normal just after 9 a.m., Auto Scaling until ~11:30 a.m. PDT) and Netflix's traffic shift on the other. Only TechRepublic's times.
- Concepts: **Active-active**; **Failover**.

## Checklists, not bureaucracy | Checklist, không phải thủ tục (~250 words)
- Question it answers: how do you keep fitness functions from becoming red tape or a game?
- Content:
  - The Checklist Manifesto idea (pilots and surgeons are not ignorant; details slip in repeated work).
  - Gaming the metric: tests with no assertions. Counter-rule: every test asserts something.
  - "Explain before imposing" (the book's tip, quoted short): no ivory-tower checks.
  - Tune thresholds per project.
- Real visual: public-domain US Air Force "Running the checklist" or "Preflight checklist" photo, Wikimedia Commons.
- Optional SVG `SwaRatchet`: frozen violation count falling week by week. Drop it if we would exceed 6 SVGs.
- Concepts: **Gaming the metric**; **Ivory-tower architect**.

## Key takeaways (5 bullets) | ## Review questions (5, each naming the section that answers it)

Visual totals:
- 2 demos.
- 6 SVG figures: `SwaVagueToMeasurable`, `SwaBidPaths`, `SwaWhenCaught`, `SwaCheckGrid`, `SwaOutage2015`, plus `SwaRatchet` as the optional 6th (5 without it).
- 4 real visuals: governor hero, ArchUnit guide screenshot, Chaos Monkey README screenshot, preflight checklist photo. An optional 5th is the public-domain "Canary coal mine.jpg" (US Bureau of Mines) as a metaphor for continual checks.
- Prefix `Swa*`.
- Optional YouTube (found but not watched, so not listed as a source): Neal Ford, "The Intersection of Architecture Fitness Functions and Metrics" (#GSAS23, id g4m7CRxPNMY).

4. REAL-WORLD CASE
- What: Netflix during the 20 Sep 2015 AWS US-EAST-1 outage.
  - DynamoDB errors from ~3 a.m. PDT spread to about 22 services, for 6–8 hours in total.
  - Netflix reported no "significant impact". TechRepublic credits chaos engineering (Chaos Monkey, Latency Monkey, Chaos Gorilla) and multi-region active-active replication that let it redirect traffic away from the failing region.
  - Cockcroft: active-active adds "about 25 percent" to costs, "an insurance policy".
- Why it fits:
  - A continual, holistic fitness function in production that paid off on a real day.
  - It also shows the cost side, so the First Law appears.
  - It maps straight onto GGG's "the auctioneer must never drop" rule.
  - The event itself is not in the book; the book only mentions the Simian Army in general.
- Source read: https://www.techrepublic.com/article/aws-outage-how-netflix-weathered-the-storm-by-preparing-for-the-worst/ (2015-09-21)

5. SOURCES
- Book: *Fundamentals of Software Architecture* (2nd ed.), Richards and Ford.
  - Ch. 6 (main). I checked the full text, `books/fosa/full_text.txt` lines 3815–4404: three reasons, operational/structural/process, CC section and thresholds, governance and *kubernan*, genetic-algorithm origin and definition, cycle / distance / ArchUnit / NetArchTest examples, gaming the metric, Simian Army, Checklist Manifesto.
  - Ch. 8 (GGG components, lines ~5610–5700).
  - Ch. 19 (GGG characteristics differ by role, lines ~15020–15060).
- Web, read and planned:
  - TechRepublic, "AWS outage: How Netflix weathered the storm by preparing for the worst" (2015-09-21): https://www.techrepublic.com/article/aws-outage-how-netflix-weathered-the-storm-by-preparing-for-the-worst/
  - ArchUnit User Guide (layered rule, `beFreeOfCycles`, `FreezingArchRule`): https://www.archunit.org/userguide/html/000_Index.html
  - Principles of Chaos Engineering (last updated March 2019): https://principlesofchaos.org/
  - Netflix/chaosmonkey README (Apache-2.0, needs Spinnaker): https://github.com/Netflix/chaosmonkey
  - Google SRE Book, "Service Level Objectives" (averages hide the tail; SLI/SLO): https://sre.google/sre-book/service-level-objectives/
  - Will Larson, "Building Evolutionary Architectures" notes (2019-11-15; atomic/holistic, triggered/continual, static/dynamic): https://lethain.com/building-evolutionary-architectures/
  - Wikipedia, "Cyclomatic complexity" (E − N + 2P, decisions + 1, McCabe/NIST 10, up to 15 with justification): https://en.wikipedia.org/wiki/Cyclomatic_complexity
  - Thoughtworks, Paula Paul and Rosemary Wang, "Fitness function-driven development" (2019-01-11; fitness functions as pipeline gates by -ility). Optional: https://www.thoughtworks.com/insights/articles/fitness-function-driven-development
- Read for background, not planned as citations: Wikipedia "Chaos engineering" (Chaos Monkey 2011, open-sourced 2012 under Apache 2.0).
- Could not read (403): Netflix Tech Blog "The Netflix Simian Army" and "Chaos Engineering Upgraded"; O'Reilly *Building Evolutionary Architectures* ch. 2; IEEE Computer Society piece. None of these will be cited.

6. QUIZ SIZE: 40 (8 sets). Score 5 of 5 (at least 4 even if dependency is judged weak).
- Breadth: TRUE. Eight content sections and about 2,400 words: three measure kinds, CC, governance, structural checks, production checks, two classification axes, anti-gaming.
- Consequence: TRUE. These checks decide whether the auctioneer path drops or a region outage becomes a non-event. Production availability is at stake, not just style.
- Dependency: TRUE. In `series.ts`, post 6 (quantum) builds on this post. Posts 1, 2 and 4 forward-link to it. The layered/ArchUnit post (9) and the summary reuse it. It is only in the "Read it all" path.
- Several things to judge: TRUE. Which statistic to alert on, the threshold, essential vs accidental complexity, atomic vs holistic, triggered vs continual, freezing vs fixing, whether a check is worth its cost.
- Work relevance: TRUE. CI checks, coverage gates, alerts and code review are part of every junior developer's week.

7. RISKS AND OPEN POINTS
1. Book vs web, classification axes: atomic/holistic and triggered/continual are not in FoSA ch. 6 (I grepped the full text). They come from *Building Evolutionary Architectures*, which I could not open (O'Reilly 403). My source for them is Larson's notes. Options: cite Larson plus the BEA book by title, or drop the section. Khang to decide.
2. Book vs web, CC formula: the book glosses N as "lines of code" and E as "possible decisions", and computes 3 − 2 + 2. Standard McCabe uses nodes and edges of the control-flow graph. The post teaches "decisions + 1" (which gives 3 for the book's function too) and the graph version, without repeating the book's wording. The thresholds also differ: McCabe/NIST say 10 (15 with a written reason); the book says "industry under 10, we prefer under 5". The post states both.
3. Chaos Kong claim: the book says Chaos Kong "has helped Netflix avoid such outages". The only 2015 source I could read credits chaos engineering and active-active in general, and names Chaos Gorilla (an availability zone), not Chaos Kong. The post will not tie the 2015 recovery to Chaos Kong specifically.
4. Unverified detail in an existing post: the DDIA post says Chaos Monkey runs "during business hours". None of the sources I read confirm it, so this post will not repeat it.
5. Numbers: only TechRepublic's (≈3 a.m., ~22 services, 6–8 h, ~9 a.m., ~11:30 a.m. PDT, Cockcroft's "about 25 percent", which is a tweet quoted by the article). The GGG latency targets are invented and stated as assumptions in the sentence ("say…").
6. Licences needing Khang's OK:
   - Hero governor photo is CC BY 3.0 (attribution only, but not public domain like post 1). Public-domain checklist photo as fallback.
   - The ArchUnit guide and Chaos Monkey README screenshots are copyrighted pages used with attribution, like post 1's Fowler screenshot.
   - Google SRE book figures (CC BY-NC-ND) are not planned.
7. Copy risk:
   - Never show the book's code listings (JDepend `CycleTest`, distance loop, ArchUnit/NetArchTest examples), `decision()` function, or Figs 6-1 to 6-4.
   - Our GGG pseudocode follows ArchUnit's public API docs.
   - Demo 1's component graph must not copy Fig 6-3's three-box cycle or Fig 6-4's layer stack.
8. Overlap:
   - Post 3: D and coupling are only linked; Demo 1 has no metrics.
   - DDIA post: percentiles are linked; Demo 2's point is choosing what to alert on, not the tail itself.
   - Post 6 (quantum): the "different parts need different characteristics" idea is only a forward link.
   - Post 9 (layered): ArchUnit layer rules return there in depth.
9. Human-domain quiz: the book's remark that generative AI tends to produce accidental complexity can appear as one line in the post at most. The `human` quiz cannot test it.
10. Word budget: eight content sections at ~2,400 words is tight. The fallback is merging "Four ways to sort checks" into "Guarding it while it runs".
11. Step 3 not done: Khang's own experience with CI gates, alerts or incidents has not been collected. No personal story is assumed.