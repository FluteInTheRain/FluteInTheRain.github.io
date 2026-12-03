# Proposal for post 13 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 13 of 21, `arch-space-based-load-spikes` (act Styles, book ch. 16)

Checked first:
- Post 12 (event-driven) owns async messaging, queues as buffers, backlog math and "fact vs command"; its "when to choose" line already says the auction kata fits event-driven. This post starts from a different pain: the database, not the queue, is the narrow part. Data pumps are linked to post 12 once; no backlog chart redrawn (the pump gets a lag number, not a queue-length chart).
- Going, Going, Gone already used: post 1 (the brief), post 3 (components, actors), post 5 (what "fast" means, auctioneer connection, bid-time fitness functions), post 6 (quantum link only), post 12 (one aside: a bid is a fact). New scene here: the last two minutes of a closing lot, when thousands of bids hit the same item. Not repeated: actors, fast-bid definition, bid-as-fact.
- Used cases not reused: Shopify, Netflix, Segment, GitLab, Hystrix, Prime Video, Thoughtworks Radar, Amazon, Unix pipes, Datadog, Slack.
- Posts 14 and 15 plain text only. Post 6's quantum is linked once for "the database is outside the quantum".
- The series hook says "hot path"; post says "the part of a request the user waits for" once, then "hot path".

1. FRONT MATTER
- Slug: `arch-space-based-load-spikes`
- Title EN: "Space-based: take the database out of the hot path"
- Title VI: "Space-based: đưa database ra khỏi luồng xử lý chính"
- Description EN (about 150 chars): "When thousands of users arrive in minutes, the database becomes the limit. See how memory-based units and data pumps keep going, and what that costs." (check 180 cap)
- Description VI: "Khi hàng nghìn người đổ vào trong vài phút, database trở thành giới hạn. Bài này cho thấy các unit giữ dữ liệu trong bộ nhớ cùng data pump xử lý ra sao, và cái giá phải trả." (check 220 cap)
- Category `system-design`; tags ["software-architecture", "space-based", "caching", "scalability"]; `cover` = landscape image (section 5).

2. ANGLE
Going, Going, Gone: in the last two minutes of a famous lot, many bidders hit one item. Adding web and app servers does nothing because every bid waits for the same database. Space-based removes the database from the user's wait: data sits in memory inside each processing unit, and a pump carries changes to the database later. The post shows what that buys (spikes survived), what it breaks (two units can disagree for a moment, restarts are slow, testing is hard) and who should not use it. Ratings used as facts in words (scalability, elasticity, responsiveness 5 of 5; simplicity and testability 1 of 5; fault tolerance 2 of 5; cost four dollar signs); never the table.

3. OUTLINE (English about 2,500 words; at most 2 new terms per section; each section has a visual mirrored in VI)

Opening (~200 words)
- Hero: real photo, an auctioneer at the front (section 5). Kata: "lot 88 closes at 20:00; 30,000 people refresh and bid". TL;DR Callout. Concept: space-based style.

## The funnel and its narrow end | Cái phễu có đầu hẹp (~330 words)
- Question: why does adding servers not help when everyone waits for one database?
- Scene: web, app, database as a funnel; 20 web servers, one database that handles a fixed number of writes per second (own numbers, assumption in the sentence). Scale the middle and the queue just moves. Bigger database or caching in front help only so far (caching reads does nothing for a write like a bid).
- Visual: SVG `SwaFunnelDb` (wide web tier, narrow database).
- DEMO 1 `SwaFunnelDemo`: sliders for users per second and servers; shows waits and where the bottleneck is (uses `dbPathThroughput`).
- Concepts: hot path, bottleneck.

## Units that carry their own data | Unit mang theo dữ liệu (~380 words)
- Question: what is inside one unit, and why is it enough to answer a bid?
- Scene: a processing unit holds the bid logic plus a copy of the lot's data in memory (the in-memory data grid) and a way to keep copies in step (replication). Bid on lot 88 is checked and stored in memory, the user sees "accepted" without touching the database. Unit per auction idea in one paragraph.
- Visual: SVG `SwaProcessingUnit` (layers inside one box).
- Concepts: processing unit, data grid.

## Middleware that starts and stops units | Lớp điều phối đứng ngoài (~330 words)
- Question: who sends a bid to the right unit, and who adds units when the crowd arrives?
- Scene: the four helpers in plain words (router for requests and sessions, grid that keeps same-named caches in sync, optional coordinator for requests spanning units, deployment manager that starts and stops units on load; Kubernetes in practice). Pre-start units before 20:00 because starting under load is too late. Names only where needed; no table.
- Visual: SVG `SwaMiddlewareMap`.
- Concepts: virtualized middleware, deployment manager.

## The database catches up later | Database theo sau (~380 words)
- Question: how does the record still reach the database, and what if the pump breaks?
- Scene: data pump (change only: key, new value, action), writer applies it to the database, reader loads data only when every copy is gone (cold start; a restart race picks one unit to reload). Domain writer vs one writer per pump in one sentence. Database is "system of record that trails behind". Watch pump lag; lost pump messages need persistence and acknowledgement, at the price of speed.
- Visual: SVG `SwaDataPump` (unit, pump, writer, DB, reverse arrow for reader), SVG `SwaColdStart`.
- DEMO 2 `SwaPumpDemo`: bids per second vs writer rate; shows pump lag, how stale the database is, and what a crash loses with and without a persistent pump.
- Concepts: data pump, data writer/reader.

## Two copies, two answers | Hai bản sao, hai đáp án (~400 words)
- Question: what happens when two units accept a bid at nearly the same moment?
- Scene: replicated cache (every unit has the full set; fast, survives crashes, small and slow-changing data) vs distributed (data split across units; consistent, large, hot data, a crash loses a share). Own walk-through with lot 88: A takes 410, B takes 405 before news arrives, each overwrites the other; the book's formula in words: collisions rise with more copies and faster updates, fall with bigger caches and quicker replication. Choose per kind of data: lot catalogue replicated, live bid of one lot owned by one unit (distributed). Collision numbers computed by the model with own inputs.
- Visual: SVG `SwaCollision` (two timelines crossing), SVG `SwaCacheChoice` (two cache types with own examples).
- DEMO 3 `SwaCollisionDemo`: units, bids per second, cache rows, latency; shows collisions per hour and, in "replicated" mode, a lost 410; "owner unit" mode fixes it.
- Concepts: replicated cache, distributed cache; collision rate (explained, not a new term count).

## China Railway: ticket rush on a grid | Đường sắt Trung Quốc (~380 words, real case)
- Content: section 4. Visuals: real photo of a station crowd, SVG `SwaRailBefore` (many UNIX systems plus one database vs ten primary servers with memory; schematic, no invented counts), optional screenshot of the source post.
- Takeaway: the same crowd every year made the database the bottleneck; the fix moved ticket data into memory. Honest limit: vendor-hosted account.

## When to choose it | Khi nào chọn (~300 words)
- Question: does Going, Going, Gone need this style?
- Rule: sharp spikes or very large steady crowds (the book gives roughly 10,000 users at once as a rule of thumb), data that fits in memory, tolerance for short-lived disagreement. Wrong when data is big, reads hit the database often, units restart a lot, answers must be exactly consistent at once, or budget and testing matter. Peak-load tests often only happen in production. Teams and governance: watch memory per unit times units, pump lag. Contrast within the post only with its own earlier styles (post 11 and 12), never with languages.
- Visual: SVG `SwaSpacePickStyle` (checklist strip).

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)

Visual totals: 3 demos, 9 SVG figures, 2 real visuals = 14 in about 2,500 words (about 1 per 180 words, inside 200-250 target).
Prefix `Swa*`; all demo logic in `src/components/swa-spacebased-model.ts` (plain TS, no Astro/React imports; never reuse `swa-event-model.ts` or `swa-demo-model.ts`).
Build-in rules: EN+VI `aria-label` through sr-only `data-lang` spans; unique svg ids per render; no hyphens in JS identifiers; later posts only as plain text; quiz figure `alt` neutral; description lengths checked against the schema caps.

4. REAL-WORLD CASE (verified 2026-12-02)
- What: China Railways Corporation's online ticket booking. Source: VMware Tanzu blog (originally Pivotal), "Case Study: Scaling Reservations for the World's Largest Train System, China Railways Corporation", published 2013-11-07. Facts reported: holiday booking overloaded the relational database, causing outages, booking errors and payment failures; a 2011 project replaced 72 UNIX systems plus the RDBMS with 10 primary and 10 backup x86 servers running Pivotal GemFire (an in-memory data grid), holding 2 TB (about one month of ticket data) in memory; proof-of-concept ticket calculation 50 to 100 times faster; latency stayed in 10 to 100 ms as load grew; pilot built in two months, full rollout four months later across 5,700 stations; average 2.5 million tickets a day, peak up to 40,000 visits per second and 1.4 billion page views a day.
- Why it fits: a ticketing spike, an in-memory grid replacing the database in the hot path, named numbers; not used in posts 1-12. Honest limits: vendor-hosted, self-reported ("exceeded all metrics"); the page gives two peak ticket figures that disagree (5 and 10 million a day), so the post quotes neither as fact or flags the gap; it does not describe the pump or writers, so the post says "the idea matches, the page does not show the internals".
- Source opened (fetched 2026-12-02): https://blogs.vmware.com/tanzu/case-study-scaling-reservations-for-the-world-s-largest-train-system-china-railways-corporation/
- Contrast opened and verified: Google Cloud blog "Bringing Pokemon GO to life on Google Cloud" (2016-09-30, Luke Stone): traffic reached 50x the target and ten times the worst-case estimate, using Cloud Datastore as the main database plus GKE with over a thousand extra nodes. One sentence in the post: another way to survive a spike is to buy a database that scales out; space-based is for when that is not enough or too costly. URL: https://cloud.google.com/blog/products/containers-kubernetes/bringing-pokemon-go-to-life-on-google-cloud
- Checked and rejected: Ticketmaster Eras Tour (Cockroach Labs analysis, 2023-07-31, is third-party and names no confirmed database cause; Ticketmaster's own page returned 404); Hazelcast "Top Ten US Bank" (anonymous, undated); no first-party engineering postmortem for a ticket on-sale with an in-memory grid was found.
- Unverified: whether China Railway's design used write-behind pumps; any figure after 2013.

5. REAL IMAGES (licence read from the Commons API 2026-12-02; titles and descriptions only, agents cannot view images, so a person must look at each before use)
- Cover and hero (landscape): `File:Housing and Property Auction.jpg`, CC BY 2.0, 4000 x 2667, credit advokatsmart.no (description: auctioneer at the front with gavel and block). Hero crop 16:10 is safe at this size.
- Station crowd: `File:North 1F entrance of Beijing West Railway Station (20180201144216).jpg`, CC BY-SA 4.0, 4608 x 3072 (description: passengers crowding the first day of the 2018 Chunyun rush). Fallback: `File:North Entrance (2F) of Beijing West Railway Station (20150105124759).JPG`, CC BY-SA 4.0, 2816 x 1880.
- No photo is needed for processing units or pumps; they are drawn.

6. DEMO TEST PLAN (`node --test src/components/swa-spacebased-model.test.ts`)
- `dbPathThroughput(servers, perServer, dbWritesPerSec)`: returns min of both; adding servers beyond the database limit changes nothing.
- `pumpLag(bidsPerSec, writerRate, seconds)`: 0 when writer is faster; 300 for 150 vs 100 over 6 s (assert exact); `persistent` false loses queued items on a crash, true loses 0.
- `collisionsPerHour(units, updatesPerSec, rows, latencyMs)`: monotone: more units raises, more rows lowers, lower latency lowers; the book's worked inputs (5 units, 20 updates/s, 50,000 rows, 100 ms) give about 14.4 per hour (checked against the formula, own variable names); zero rows or latency throws a clear error.
- `placeBid(mode, bids)`: replicated with 410 and 405 arriving crossed ends with both copies wrong; `owner` mode keeps 410 everywhere.
- `coldStart(units)`: none alive means a reader must load (returns `fromDatabase`); one alive returns `fromPeer`.
- No randomness; same input gives same output.

7. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 16 (`~/.agents/skills/fosa/chapters/ch16-space-based-architecture.md`; star values from `style-ratings.md`, facts only; formula described, own numbers). Discussion questions for ch. 16 (appendix, `books/fosa/full_text.txt`, about line 20591 on) as quiz seeds. Kata: Going, Going, Gone.
- VMware Tanzu and Google Cloud posts above. Internal: posts 6, 11, 12.

8. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 5 of 5 on the matrix (breadth ~2,500 words, consequence, dependency for post 19, several things to judge, work relevance).
- Figures (8 or more, `src/components/quiz/figures/Saq13*.astro`, own drawings, one per set): a funnel with a marked bottleneck (where does the limit sit); two units with crossed updates (what value ends where); a pump with a slow writer (read the lag); a unit with a large cache (memory per unit times units, can it scale); a restart picture with all copies gone (what must happen); a middleware map with one piece missing (which); a before/after of a ticket site (what changed); a two-cache choice sketch (which data fits which).
- Figure `alt`: neutral caption of what is drawn ("Two boxes joined by arrows crossing in the middle"), never the flaw or the answer.
- Book seeds moved into new settings (a clinic booking app, a concert ticket shop, a stock-trading screen): why the name; what sets it apart; the four middleware parts; the writer's role; when a reader is used; small vs big cache and collisions; replicated vs distributed; top three strengths; why testability is low.
- Anti-bias script (run before reporting): count the longest option per language separately for EN and VI; correct option the longest in at most 9 of 36 single-answer questions in EACH language; answer letters spread across a-e (report count per letter). Wrong options real misconceptions with `whyWrong`; no letter references in explanations; no AI in stems; at most a quarter on China Railway or Going, Going, Gone facts.
- Case track: China Railway rush and a day at the auction (a teammate's design with a flaw, e.g. a replicated cache for the live bid of every lot).

9. OPEN QUESTIONS FOR KHANG
- China Railway (vendor-hosted, 2013, honest limits) as the case, or wait for a first-party postmortem that may not exist?
- Pokemon GO as a one-sentence contrast (scale out the database instead): keep or cut?
- Three demos here; merge pump and collision if the post runs long?
- Images need a human look before use (title and description only).


---
Status 2026-12-02: APPROVED by Khang (case as proposed; other open points follow the recommendation).
