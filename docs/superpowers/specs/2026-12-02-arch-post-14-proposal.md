# Proposal for post 14 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 14 of 21, `arch-soa-and-microservices` (act Styles, book ch. 17 and 18)

Checked first:
- Post 6 (`arch-quantum-scope`, line 224) ends: characteristic scope is "a good first step" toward service size, "Post 14 picks that up". Granularity section must pay that off: size a service by what each part needs (scale, availability), not by entity.
- Post 11 owns the shared database and domain services ("Post 14 covers microservices", line 233). Here the shared database appears only as the thing that kills independence, one paragraph, linked once.
- Post 8 owns fallacies and tail latency; post 12 owns broker vs mediator. Here choreography and orchestration get one section aimed at undoing work (saga), linked to post 12 once. Post 15 onward plain text only.
- Used cases not to reuse: Segment (post 7), Shopify, Netflix, GitLab, Hystrix, Prime Video, Thoughtworks Radar, Amazon, Unix pipes, Datadog, Slack. Series table suggested Prime Video; replaced by Uber.
- Kata scenes used: Going Green in posts 1, 6 (quantum), 11 (shared DB); Going, Going, Gone in posts 1, 5 (actors), 8 (promises, "fast") and one line in post 12. Book picks microservices for the auction, so this post uses Going, Going, Gone with a new scene: the day the team must add a new bid rule, and what happens after a winning bid. No scene repeats.

1. FRONT MATTER
- Slug: `arch-soa-and-microservices`
- Title EN: "SOA and microservices: why reuse everything failed, and what owning your walls fixed"
- Title VI: "SOA và microservices: vì sao tái sử dụng mọi thứ thất bại, và tự sở hữu ranh giới đã sửa gì"
- Description EN (<=180): "Why one central bus and shared services made every change risky, and how bounded contexts, owned data and thin gateways fixed it. Uber's 2,200 services as the case." (check length with a script)
- Description VI (<=220): "Vì sao một bus trung tâm cùng các service dùng chung khiến mọi thay đổi đều rủi ro, và bounded context, dữ liệu riêng, gateway mỏng đã sửa điều đó ra sao. Ca thật: 2.200 service của Uber."
- Category `system-design`; tags ["software-architecture", "microservices", "soa", "bounded-context"]
- Cover (landscape, required by blog-index.test.ts): see section 5.

2. ANGLE
Going, Going, Gone gets a small rule change: "a bid may not rise less than the minimum step". Under orchestrated SOA the rule lives in shared enterprise services and a central engine, so one change reaches many teams and one shared schema. Under microservices the rule lives inside one bounded context with its own data. The post is about what independence really costs: size of service, duplicated data, no shared transaction, and who coordinates. Ratings as facts in words only (microservices: modularity, maintainability, testability, deployability, evolvability, scalability, fault tolerance 5 of 5 or 4 to 5; simplicity 1, responsiveness 2, five dollar signs; SOA: simplicity, maintainability, testability, deployability, evolvability all 1, four dollar signs); never the table.

3. OUTLINE (English about 2,500 words; at most 2 new terms per section; each section has a visual mirrored in VI)

Opening (~200): hero photo of a telephone switchboard (every call goes through one operator). Scene: the bid-step rule change. TL;DR Callout. Concepts: service-oriented architecture.

## Everything goes through the middle | Mọi thứ đi qua giữa (~300)
- Question: what did "service-oriented" look like in 2005, and why did it seem sensible?
- Scene: four kinds of service in plain words (business, enterprise, application, infrastructure) around one orchestration engine; why it made sense when licences per machine were costly (reuse saved money). Test: "are we in the business of...?" with own auction examples (`PlaceBid` yes, `CreateBidder` no).
- Visual: SVG `SwaSoaLayers`. Terms: enterprise service, orchestration engine (ESB).

## Reuse is coupling | Tái sử dụng là coupling (~320)
- Question: what does one shared `Bidder` service cost?
- Scene: the auction has bidders, sellers and winners; one canonical `Bidder` must hold what all three views need; a change ripples to every consumer and forces a shared test and release. Own example, not the book's insurance one. Technical partitioning: a domain change cuts across every layer; the bus team becomes a bottleneck (Conway, one line).
- Visual: SVG `SwaReuseRipple`. DEMO 1 `SwaRippleDemo`: pick a change ("add field to Bidder"), toggle SOA vs bounded contexts, see which services must redeploy and test.
- Terms: canonical entity, technical partitioning (one line; post 9 owns it).

## Own your walls | Tự sở hữu ranh giới (~380)
- Question: what if "Bidder" means something different in each part and each part keeps its own?
- Scene: bounded context in plain words: code, rules and data behind a wall, only contracts cross it. Duplicate on purpose: bidding keeps a bidder's limit, billing keeps the card. Database per service; a few services may share one on purpose (post 11). Shared code libraries quietly break the wall. Enforced heterogeneity as a short anecdote only if sourced; else skip.
- Visual: SVG `SwaBoundedContexts`. Terms: bounded context, database per service.

## How big is a service | Một service lớn cỡ nào (~380)
- Question: how do you know a service is too small or too big?
- Scene: three tests from the book in own words: one clear purpose, things that must change together in one transaction stay together, services that chat constantly get merged. Characteristic scope (post 6): bid capture needs high availability and scale, billing does not. Traps: grains of sand (too small, every bid is six calls) and entity trap (one service per table). "Micro" describes the job, not the line count.
- Visual: SVG `SwaGranularityScale`. DEMO 2 `SwaGranularityDemo`: slider 1 to 12 services for the bid path; shows calls per bid, added wait with stated assumptions, and number of cross-service transactions.
- Terms: granularity, grains of sand.

## Reuse that is safe | Tái sử dụng an toàn (~300)
- Question: if code is not shared, how does every team get logging and circuit breakers?
- Scene: separate domain coupling (avoid) from operational coupling (welcome). A sidecar sits beside each service and a platform team owns it; all sidecars together form a mesh with one console. Plain examples: retries, metrics, mTLS. Brief aside: Monzo (see section 4b) governs call links by scanning code.
- Visual: SVG `SwaSidecarMesh`. Terms: sidecar, service mesh.

## Talking and undoing | Nói chuyện và hoàn tác (~340)
- Question: after a winning bid, who charges the card, books shipping, tells the seller, and what if shipping fails?
- Scene: choreography (each service reacts; post 12 explains the broker) vs a small orchestrator that owns one workflow. No shared transaction, so undo by hand: saga with compensating actions (refund the card). Pending state while it runs. If most workflows need sagas, services are too small (rule of the book).
- Visual: SVG `SwaSagaTimeline`. DEMO 3 `SwaSagaDemo`: choose where shipping fails; watch refund, pending states, and the final state per service.
- Terms: saga, compensating action.

## Uber: 2,200 services, one feature, ten touch points | Uber (~400, real case, see 4)
- Visuals: screenshot of Uber's DOMA post (figure with `sourceUrl`), SVG `SwaUberDoma` (schematic: services grouped into domains, five layers, a gateway per domain; no invented counts beyond the sourced ones).
- Terms: domain (grouping of services), gateway.
- Takeaway: independence without boundaries between groups becomes a "networked monolith"; boundaries were added around groups.

## When to choose it | Khi nào chọn (~280)
- Question: does the auction need this, and does a smaller team?
- Rule: pick for independent release, scale and fault isolation with mature automation; avoid when cross-service transactions dominate, speed per request is king, or the team cannot yet release safely. SOA: use only the bus idea for joining old systems. Quantum: many quanta only with database per service (book question 9 of ch18: one shared database makes one quantum).
- Visual: SVG `SwaMicroPick`. Key takeaways (5), Review questions (5, each naming its section).

Visual totals: 3 demos, 8 SVG, 3 real images (cover, hero, Uber screenshot) about 14 in 2,500 words (1 per 180 words, meets target).
Prefix `Swa*`. Demo logic only in `src/components/swa-microservices-model.ts` (plain TS, no Astro/React imports; never reuse another post's model). Build-in rules: EN+VI `aria-label` via sr-only `data-lang` spans; unique svg ids per render; no hyphens in JS identifiers; later posts only plain text.

4. REAL-WORLD CASE (verified 2026-12-02, fetched pages)
- Main: Adam Gluck, "Introducing Domain-Oriented Microservice Architecture", Uber Engineering, 2020-07-23. https://www.uber.com/us/en/blog/microservice-architecture/ (the shorter /blog/microservice-architecture/ URL returned 404; use the us/en one). Facts opened: about 2,200 critical microservices; trivial features became hard; one root-cause hunt crossed about 50 services across 12 teams; one integration needed 10 touch points; teams edited each other's services creating "networked monoliths"; estimated microservice half-life 1.5 years. DOMA: 2,200 services classed into 70 domains (about 50% of domains implemented then), five layers (infrastructure, business, product, presentation, edge), a gateway per domain, and logic and data extensions.
- Why it fits: it is the honest sequel to "microservices fixed SOA": splitting is not enough, boundaries around groups are needed; ties to granularity, bounded context and gateway; not used in posts 1-12. Limit: Uber states no result numbers after DOMA, so the post reports none. Say "in 2020 the post says X", nothing about Uber today.
- 4b secondary (verified): Martin Fowler and James Lewis, "Microservices" (published 2014-03-10), https://martinfowler.com/articles/microservices.html : own database per service, "smart endpoints and dumb pipes" against the ESB, accepting eventual consistency and compensating actions. Used for the SOA contrast in one paragraph. Monzo, "We built network isolation for 1,500 services" (2019-11-06), https://monzo.com/blog/we-built-network-isolation-for-1-500-services : 1,500+ services, 9,300+ unique connections, about six callees per service after isolation; used in one aside, optional.
- Not found: a documented ESB or SOA project failure with numbers; the book's own downfall list covers it, so the SOA part is told through the book's insurance-style reasoning rewritten as the auction scene, flagged "constructed example". Unverified: the "70 domains" is quoted from the Uber page via fetch summary, re-read the page when writing.

5. REAL IMAGES (licence and size checked via the Commons API 2026-12-02; agents cannot view images, so Khang must look at each; verified by title and metadata only)
- Cover (landscape, at least 1600 px, 16:10 crop safe): `File:Eimskip container terminal at Port of Reykjavík.jpg`, CC BY 4.0, 5252 x 3761 (many separate boxes, each moves on its own). Fallback: `File:Port of Halifax PSA Atlantic Hub.jpg`, CC BY 4.0, 8064 x 6048.
- Hero in body (central bus idea): `File:Wisconsin Bell Telephone Company Switchboard.jpg`, CC BY-SA 4.0, 3000 x 1747. Fallback: `File:Telephone operators at Weiss Collection.jpg`, CC BY-SA 4.0, 1552 x 1000.
- Uber post screenshot via `fetch_real_image.py screenshot`; credit Uber Engineering.

6. DEMO TEST PLAN (`node --test src/components/swa-microservices-model.test.ts`)
- `rippleSet(change, services, style)`: `soa` with the `Bidder` field change returns all consumers plus the engine; `contexts` returns only the owning service; unknown change returns an empty set.
- `bidPathCost(serviceCount, perCallMs)`: calls per bid equal `serviceCount - 1`; wait grows linearly; 1 service gives 0 calls and 0 ms.
- `transactionsAcross(serviceCount, groups)`: grouping entities that share a transaction gives 0 crossings; one service per table gives the max.
- `runSaga(steps, failAt)`: no failure ends `done` with no compensations; failure at step 3 compensates steps 2 and 1 in reverse order and ends `rolledBack`; states are `pending` until the last step.
- No randomness; same input twice gives same output.

7. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 17 and 18 (`~/.agents/skills/fosa/chapters/ch17-orchestration-driven-soa.md`, `ch18-microservices.md`; star values from `style-ratings.md`, facts only). Appendix discussion questions: ch17 Q1 to 6, ch18 Q1 to 9 (`books/fosa/full_text.txt`, lines 20610 to 20645) as quiz seeds, rewritten.
- Uber, Fowler and Lewis, Monzo pages above. Internal: posts 6, 8, 11, 12.

8. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 5 of 5: breadth (about 2,500 words), consequence (service boundaries are hard to move), dependency (posts 15 to 21 compare against it), several things to judge, work relevance.
- Figures (8 or more, `src/components/quiz/figures/Saq14*.astro`, own drawings, one per set): a canonical service with six arrows in (which change ripples where); two contexts with a shared database (is the wall real?); a bid path of nine tiny services (grains of sand); a service per table (entity trap); a gateway containing business logic; a saga timeline with a missing undo for step 2; a sidecar mesh with one service calling another's database; a one-quantum deployment of 30 services on one database.
- Figure `alt`: neutral caption of what is drawn, never the flaw or the answer.
- Book seeds in new settings (a clinic app, a ticket shop, a library): bounded context and why critical; data isolation; protocol-aware heterogeneous interoperability; orchestration vs choreography with an example each; database per service vs shared; two biggest risks; why agility, testability, deployability score high; three causes of slow performance; the single-quantum microservices topology; SOA drivers, downfall factors, partitioning type, reuse types, modern use.
- Balance: script-count correct-option length in EN and VI separately, target at most 9 of 36 single-answer questions as the longest; answer letters spread a to e with the count per letter in the report; wrong options are real misconceptions with `whyWrong`. At most a quarter on Uber facts. No AI in stems. Case track: a Uber-style "too many hops" day and a flawed bid-rule proposal.

9. OPEN QUESTIONS FOR KHANG
- Uber DOMA as the main case (no ESB failure with numbers found). OK, or search further for a documented SOA failure?
- Use Going, Going, Gone (not Going Green) with the bid-step scene. OK?
- Three demos (ripple, granularity, saga) fine, or merge ripple into granularity?
- Images (cover, hero) need Khang's eyes; Monzo aside keep or drop?


---
Status 2026-12-02: APPROVED by Khang (case as proposed; other open points follow the recommendation).
