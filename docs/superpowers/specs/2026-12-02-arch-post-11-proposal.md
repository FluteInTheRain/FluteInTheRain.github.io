# Proposal for post 11 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 11 of 21, `arch-service-based` (act Styles, book ch. 14; series entry `A.serviceBased`, `src/data/series.ts` ~line 1997)

Checked first:
- Post 9 (`arch-layered-and-modular-monolith.mdx:196`) promises only: "each module is a future service ... Post 11 picks that up." So post 11 must show a module becoming a deployed service and what that costs. Post 6 (`arch-quantum-scope.mdx:150`) promises: Going Green's internal services share one database, so the internal side is one quantum, "Post 11 covers that design." Post 11 must redraw that with the service-based reading.
- Owned elsewhere, only linked: post 8 (network call, data/doors, fallacies, "before you split"), post 6 (quantum, shared DB merges quanta), post 7 (components), post 9 (module, open/closed layer), post 5 (fitness functions).
- Used cases, not reusable as main: Shopify, Netflix, Segment, GitLab, Hystrix, Prime Video, Thoughtworks Radar, Amazon. No published post covers shared-database schema ownership, per-domain entity libraries or ACID vs compensating updates.
- Ratings used as facts in prose (cost $$, simplicity 3, modularity 3, maintainability/testability/deployability/evolvability 4, scalability 3, fault tolerance 3, elasticity 2, 1 to many quanta), never the table.

1. FRONT MATTER
- Slug: `arch-service-based`
- Title EN: "Service-based: a few big services, one shared database, and the rules that keep it cheap"
- Title VI: "Service-based: vài service lớn, một database chung, và những quy tắc giữ cho nó rẻ"
- Description EN (~170 chars): "Split one program into a handful of domain services that share a database. See what you gain, what the shared tables cost, and how Datadog is unwinding one at scale."
- Description VI: "Tách một chương trình thành vài domain service dùng chung database. Bài này cho thấy được gì, bảng dùng chung tốn gì, và Datadog đang gỡ một database chung ở quy mô lớn ra sao."
- Category `system-design`; tags ["software-architecture", "service-based-architecture", "shared-database", "distributed-systems"]

2. ANGLE
Silicon Sandwiches now has three shops, a delivery partner and eight developers. One program hurts (everyone deploys together), but microservices sound like a bill nobody budgeted. The post shows the middle road: five to twelve domain services, one UI (or a few), one database split into logical areas. It shows what each change touches, why a payment failure is a plain rollback here, why the shared database is the real design decision, and when to stop and split more.

3. OUTLINE (EN about 2,500 words; at most 2 new terms per section; every section has a visual mirrored in VI)

Opening (no heading, ~220 words)
- Hero: real photo of a food hall (separate stalls under one roof, one shared storeroom behind): Commons `File:Mother Road Market interior Tulsa OK 2025-10-22 19-21-08 1.jpg`, CC BY 4.0, G. Edward Johnson (licence and author read via API 2026-12-02; credit in caption). Stalls = services, storeroom = database.
- Scene: eight developers, three shops, one weekly release that keeps slipping. Four questions answered. TL;DR Callout. Concept: domain service (a deployed program that owns one business area).

## From modules to services | Từ module thành service (~380 words)
- Question: what does a module from post 9 become when it gets its own deploy?
- `PlaceOrder`, `Payment`, `Kitchen`, `Delivery`, `Menu` each deployed alone; UI calls them by plain web requests; a "service locator" (a lookup the UI or a gateway does to find the right service) is new term 2. Keep it to about 12 services with a shared database: why (testing, deployment, database connections).
- Visual: SVG `SwaFromModulesToServices` (five boxes in one block, then five boxes with a network line between them and one shared base). Concepts: domain service, service locator.

## Inside one service | Bên trong một service (~330 words)
- Question: where does a business request get orchestrated, and who calls whom?
- Each service is internally layered or a small modular monolith (post 9). One entry class inside the service runs the steps of a request; services do not call each other for ordinary work. Orchestrate at the UI or gateway, couple at the database.
- Visual: SVG `SwaInsideOneService` (entry class, business layer, data layer inside a service box). Concepts: API facade (the service's front door), in-service orchestration.

## Coarse grain keeps the transaction | Hạt thô giữ được transaction (~400 words)
- Question: what happens when payment fails halfway through an order?
- Scene: expired card. In one service, one database transaction rolls back. If order and payment were two tiny services, the order row already exists and needs a "compensating update" (an undo written by hand). The price: changing order code means retesting and redeploying payment code in the same service. Ratings in words: testability 4, deployability 4.
- Visual: SVG `SwaRollbackVsCompensate` (two timelines). DEMO 1 `SwaGrainDemo` ("Slice the shop: what must you redeploy, what can fail halfway?"): reader drags 8 sandwich-shop features into 1, 3 or 6 services; demo shows, for a chosen change, services to redeploy, and for a chosen failure, whether rollback is atomic or needs a compensating update. Deterministic seed; logic in `src/components/swa-servicebased-model.ts`. Concepts: ACID rollback, compensating update.

## The shared database is the design | Database dùng chung mới là thiết kế (~420 words)
- Question: if all services read the same tables, what stops one table change breaking everyone?
- Anti-pattern: one giant library of table classes shared by all services, so every table change redeploys every service. Fix: split the schema into logical areas (`common`, `customer`, `order`, `kitchen`, `billing`), one small library per area; a change in `billing` touches only services that use it; the `common` library is locked and changed only by the database owners. Make areas as fine as the data allows.
- Visual: SVG `SwaOneLibVsPerDomain` (same change ripples to 6 services vs 2). DEMO 2 `SwaSchemaDemo` ("Change a table: who gets redeployed?"): pick a table change; toggle one library vs per-area libraries; see the redeploy list. Concepts: logical partition of a database, entity library.

## Going Green, redrawn | Going Green, vẽ lại (~330 words)
- Question: how many quanta, and which services need extra copies?
- Seven domain services (own names: `Quote`, `Receive`, `Assess`, `Pay`, `Track`, `Recycle`, `Report`; our own labels); only customer-facing ones run several copies (elasticity is only 2, scalability 3); UIs split by audience; two databases in two network zones, one-way firewall, so two quanta; the internal side is still one quantum (the promise from post 6). Fault isolation: if `Receive` stops, the other six keep working. Volatility: `Assess` changes weekly, the change stays in one service.
- Visual: SVG `SwaGoingGreenServices` (own layout, quantum outlines). Concepts: none new.

## Datadog: one database, many teams | Datadog: một database, nhiều team (~400 words, real case)
- See section 4. Visuals: page screenshot of the article (figure with `sourceUrl`); SVG `SwaThreePhaseUnwind` (tables grouped, then private schemas, then separate instances; schematic, no invented counts).

## Too many calls, too many services | Quá nhiều lời gọi, quá nhiều service (~300 words)
- Question: how do you tell the style is wrong, and where do you go next?
- Warning signs: a normal change spans several services; services call each other often; more than about 12 services; teams split by screen/backend/database rather than by domain. Next step: keep the style and split only the service that needs it (the "stepping stone"). Never "all or nothing"; forward pointer as plain text to the microservices post (no link).
- Visual: SVG `SwaSplitOnlyOne` (six services stay, one splits into three). Concepts: stepping stone (migration), change scope.

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)

Visual totals: 2 demos, 8 SVG figures, 2 real visuals (hero, Datadog screenshot) = 12 in ~2,500 words, about 1 per 210 words. Prefix `Swa*`; logic in `src/components/swa-servicebased-model.ts` (plain TS, no Astro/React imports, never `swa-demo-model.ts`).
Build lessons from posts 7-9: sr-only EN+VI aria-label spans (`data-lang-en/vi`) on every SVG and demo; per-render unique svg ids (marker/gradient ids from a counter or prop); later posts only as plain text; run `node --test` before claiming done.

4. REAL-WORLD CASE (verified 2026-12-02; not in the used list)
- What: Datadog Engineering, "Breaking up a monolith: How we're unwinding a shared database at scale" (Fabiana Scala and Tali Gutman, 2025-06-17). One large shared Postgres used by many teams; table count 326 in Dec 2023 and 257 in early Apr 2025 (more than 70 tables removed). Pain: data outgrowing one machine, noisy neighbours, brittle schema changes that affect other teams, access control, upgrades needing company-wide coordination, incidents "much more severe". Plan: (1) logical separation (domain schemas, no foreign keys across domains; Q1 2024 to mid-Q1 2025), (2) access reduction (proxies, narrower ACLs; to 2026), (3) physical separation to separate instances (cutover under 5 seconds; two product teams done). About 30 schemas created.
- Why it fits: a shared database was the right cheap start and later became the cost the post teaches; the first step they took (logical areas) is exactly the post's schema-partition rule, so the case shows the stage before splitting databases. The article does not call itself "service-based"; the post says so and frames Datadog as "shared database at scale", not as a style example.
- Sources opened 2026-12-02: https://www.datadoghq.com/blog/engineering/unwinding-shared-database. Also opened for background, not quoted as main: https://multithreaded.stitchfix.com/blog/2016/05/03/un-sharing-the-database/ (Randy Shoup, 2016-05-03: shared database early speed, later single point of failure and team coupling), usable as a one-line second voice.
- Unverified: number of services using the Datadog database (not stated); what remains shared today (not stated); present state after June 2025. Rejected: Khan Academy Goliath (opened two posts; they do not state service count, boundaries or data layout, ~40 services per a third party) and Uber "macroservices" (only seen in search results, not opened).

5. DEMO TEST PLAN (`node --test src/components/swa-servicebased-model.test.ts`)
- `redeployList(change, grain)`: a payment-rule change redeploys 1 service when order and payment are merged, 1 when separate but with a 2-way call; counts deterministic; unknown change id throws a clear error.
- `failureOutcome(step, grain)`: payment failure after order insert is "rollback" in one service, "compensate" across two; zero-step failure returns "nothing to undo".
- `affectedServices(tableChange, libraryMode)`: one shared library gives all services; per-area gives only users of that area; `common` area change returns every service; empty area returns [].
- `serviceCountVerdict(n)`: boundaries at 12 and 13 (decide inclusivity in the test); 0 and negative rejected.
- Same input twice gives same output; no randomness; model has no DOM imports.

6. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 14 (`~/.agents/skills/fosa/chapters/ch14-service-based-architecture.md`; stars read from the figure, in `style-ratings.md`, used as facts only). Discussion questions (appendix, `books/fosa/full_text.txt` lines 20399-20760) seed the quiz. Own wording and layout; no book figure or table reproduced.
- The Datadog article above; Stitch Fix as optional second voice.
- Internal: posts 6, 8, 9 (plain mentions or existing links to published posts only).

7. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 5 of 5: breadth, consequence (a coarse or fine split is costly to undo), dependency (posts 12-14 and "choosing" compare with it), several things to judge, work relevance.
- Figures (at least 8, one per set, `src/components/quiz/figures/Saq11*.astro`, own drawings): service map with one service calling three others; table-change ripple with two library layouts; a payment-failure timeline; a deploy-frequency chart per service; quantum outlines with one extra database; a 14-service map; two team charts (by domain vs by layer); three schema layouts to classify. Quiz figure `alt` is printed as a visible caption: describe what is drawn, never the answer or a verdict word.
- Book seeds, reworded into new settings (a clinic, a school timetable, a ticket shop): why service count is capped; where orchestration lives; ACID vs compensating update; one entity library vs per-area; UI split by audience; when not to use it; what makes a service a good split candidate.
- Balance: correct option not systematically the longest (check lengths when writing); answer letters balanced across a-e (multi-answer included) before reporting; at most a quarter on Datadog facts and Silicon Sandwiches scenes. No AI in stems. VI written from meaning, not mirrored.

8. RISKS AND OPEN POINTS
- Datadog is not a "service-based" self-label and its end state is separate databases; the post must frame it honestly as the cost side of sharing. If Khang wants a pro-style case instead, none verifiable was found.
- Book figures: the topology, domain-service and Going Green pictures and the star chart are the book's; we draw our own with different names and layout.
- Overlap with post 9 (modules) and post 6 (Going Green quanta): one short recap line each, then new content only.
- "Up to about 12 services" is the authors' rule of thumb, not a study; say so.
- Step 3 (Khang's own experience with services sharing a database) not collected; no personal story assumed.


---
Status 2026-12-02: APPROVED by Khang (case as proposed; other open points follow the recommendation).
