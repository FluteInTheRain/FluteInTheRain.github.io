# Proposal for post 8 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

---

STEP 4 PROPOSAL: post 8 of 21, `arch-monolith-or-distributed` (act Styles, book ch. 9, kata Silicon Sandwiches)

Checked first (headings of posts 1-6 read). Post 6 `arch-quantum-scope` already has "Calls that bind" (sync chains, Netflix Hystrix, availability multiplying), "Monolith or distributed?" (the four-question worksheet, Shopify storefront split) and ends "Post 8 covers that price". Post 7 (component thinking) is not published yet. So post 8 does NOT redo quanta, sync-chain availability, Hystrix or Shopify. It covers what post 6 left out: how the top level is cut (technical vs domain), what a style fixes, and the fallacies one by one (latency tails, payload size, security surface, versioning, undoing work, seeing what happens). Post 9 (layered and modular monolith) will pick up the Shopify modular monolith, so it is not used here.

1. FRONT MATTER
- Slug: `arch-monolith-or-distributed`
- Title EN: "Monolith or distributed: how you cut the system, and the bill the network sends"
- Title VI: "Monolith hay phân tán: cách chia hệ thống, và hóa đơn mà network gửi tới"
- Description EN (about 170 chars): "Cut by technical layer or by business domain, then see which false beliefs about the network you sign up for when one program becomes many, shown on a sandwich chain."
- Description VI: "Chia theo tầng kỹ thuật hay theo nghiệp vụ, và những niềm tin sai về network mà bạn mang theo khi tách một chương trình thành nhiều. Giải thích trên hệ thống chuỗi tiệm bánh mì, kèm ca Segment gộp hơn 140 service về một."
- Category: `system-design`
- Tags: ["software-architecture", "distributed-systems", "partitioning", "fallacies-of-distributed-computing"]

2. ANGLE
A first-job developer is told "split the order system into services." Before that, two questions: how do we cut it (by layer or by business area), and are we ready for what a network call does to our assumptions? Silicon Sandwiches (national common rules plus local shop customisation) is the thread. The post ends on a team that went the other way, from 140+ services back to one.

3. OUTLINE (EN body about 2,500 words; at most 2 new terms per section; every section has a visual, mirrored in the VI block)

Opening (no heading, ~200 words)
- Hero (real image, licence to be checked): a Wikimedia Commons photo of a cable ferry or a rope bridge, "the gap you now have to cross every time". Unverified, pick in Step 6.
- Hook (kata scene): the Silicon Sandwiches lead says "let's make Purchase, Promotion and Delivery into three services by Friday." Nobody has said how the code is organised today or what the first slow call will do. TL;DR Callout, Concepts box with 1 term: "architecture style".

## Two ways to cut it | Hai cách chia (~400 words)
- Question: when the system is drawn as boxes, does the top level follow the technology or the business?
- Kata scene: two designs for the sandwich chain. Cut A: top level `Common` and `Local` customisation, plus workflow parts. Cut B: top level Purchase, Promotion, MakeOrder, Recipes, Delivery, each holding its own common/local split. Then one change request: "franchise 12 gets a new lunch discount." Count the places touched in each cut. Domain cut: one box, but customisation code repeated in several boxes. Technical cut: customisation in one place, but every business change crosses layers and one shared database.
- Visual: SVG `SwaTwoCuts` (our own drawing: the same twelve code blocks sorted into columns vs into rooms, a change request drawn as a coloured line). Not the book's figure.
- DEMO 1 `SwaChangeRippleDemo` ("Where does this change land?"): reader picks the cut, then fires 4 change requests (new discount, new payment type, swap the database, change the delivery fee); a tally shows boxes touched and teams that must meet. Result is a trade, not a winner: the database change favours the technical cut. Logic in `swa-demo-model.ts`, seeded.
- Concepts: technical partitioning, domain partitioning.

## What a style fixes | Một style định sẵn những gì (~300 words)
- Question: when someone says "microservices", what have they already decided?
- Content: a style name bundles five choices: how parts are arranged, one deployment or many, how often and how big the releases are, how parts talk, one database or many. Monolith = one deployable; distributed = several, connected by network calls. Short, plain history line (desktop + database server, then three tiers) only to show styles come from the era's limits; Java serialization as a one-line example of an old era's choice that stuck. The book's own five-way split is paraphrased, not reproduced.
- Visual: SVG `SwaFiveDials` (five dials on a panel, one setting for "monolith" and one for "distributed" drawn as two needle positions).
- Concepts: deployment unit, remote call (terms for later sections).

## A call that crosses the network | Một lời gọi qua network (~400 words)
- Question: what changes the day `placeOrder` calls `checkPromotion` over the network instead of in memory?
- Content: fallacies "the network is reliable" and "latency is zero". Plain words: a method call cannot fail to arrive; a network call can, and can be slow only sometimes. Average vs the slow 5% or 1% (p95, p99). A 60 ms average can sit on top of a much slower tail (the book's idea, own numbers stated as assumptions in the sentence). Timeouts as the first answer. Link back to post 6 for chains and Hystrix; no repeat.
- Visual: SVG `SwaTailLatency` (histogram of 100 calls with the average line, p95 and p99 marked; own data).
- DEMO 2 `SwaTailLatencyDemo` ("Your order page calls N services"): reader picks 1 to 8 remote calls per page load and a timeout; a seeded simulation of 1,000 page loads shows average, p95, p99 and the share of pages that hit a timeout. Teaches that more calls per page push the tail, not the average. Model: `swa-demo-model.ts` (seeded PRNG, percentile function).
- Concepts: tail latency (p95/p99), timeout.

## Too much data, too many doors | Quá nhiều dữ liệu, quá nhiều cửa (~350 words)
- Question: what do "bandwidth is infinite", "the network is secure" and "transport costs nothing" cost in a sandwich app?
- Content: the wish-list-style example moved to Silicon Sandwiches: the Promotion service asks Recipes only for the sandwich name but receives the whole recipe record. Define stamp coupling; fixes: a narrower endpoint, field selection, a contract the consumer owns. Security: each new deployable adds an endpoint to protect (attack surface). Money: gateways, proxies and traffic are billed. Own arithmetic with assumptions stated in the sentence.
- Visual: SVG `SwaStampCoupling` (a narrow answer envelope vs a thick folder; bar of daily megabytes both ways).
- Concepts: stamp coupling, attack surface.

## Nobody owns the whole network | Không ai sở hữu cả network (~300 words)
- Question: what else breaks that code review does not show?
- Content: topology changes, many administrators, mixed hardware, then the three the book's authors add: versioning, compensating updates (what if the undo fails), observability. Kata scene: Delivery changes a field name on Monday; Promotion still reads the old one; a refund has to undo a payment and the undo times out.
- Visual: SVG `SwaElevenLine` (the 11 beliefs sorted into three own groups: "the wire", "the people", "the changing code"; each tagged with the first thing to do about it). Own grouping, not the book's list layout.
- Concepts: compensating update, observability.

## Segment: from 140 services back to one | Segment: từ hơn 140 service về một (~450 words; real case)
- Question: if distribution has a bill, when does a team find that it is not worth it?
- Content (all from the article, see section 4): Segment forwards customer events to 100+ third-party APIs. Each destination got its own service and repo; a slow destination's retries flooded the shared queue and delayed the others; more than 50 new repos in a stretch; shared libraries drifted; three engineers mostly kept it running; test suites took up to an hour. Fix: a queue-per-destination replacement (Centrifuge), one worker service, one repo, one version of each dependency. Result as the team reports it. Costs they accepted: a crash can now hit every destination, in-memory caches hit less. Tie to the fallacies: versioning, many administrators (many repos), observability burden, and to section 1 (the cut). Note, in the author's words, this is about their workload, not a ban on services.
- Visuals: real image, the article's own diagram (before/after), used as `Figure` with source link, as post 6 does for Shopify (image file to be fetched in Step 6; not yet verified); SVG `SwaSegmentBeforeAfter` (own: slow destination blocking the shared queue, then isolated by the new queue design).
- Concepts: none new.

## Before you split | Trước khi tách (~250 words)
- Question: what do I check first?
- Content: a five-line walk: do we know our current round-trip time and its p99; does each call have a timeout and an owner; how narrow are the payloads; who handles a failed undo; can we see one request across all services. Points forward to the style posts (9-14), each of which rates itself on these.
- Visual: SVG `SwaBeforeYouSplit` (a pre-flight checklist drawn as a gate with five latches).

## Key takeaways (4-5) and ## Review questions (5, each naming its section). No visuals.

Visual totals: 2 demos, 6 own SVG figures (`SwaTwoCuts`, `SwaFiveDials`, `SwaTailLatency`, `SwaStampCoupling`, `SwaElevenLine`, `SwaSegmentBeforeAfter`, plus `SwaBeforeYouSplit` = 7), 2 real images (hero, Segment diagram). About 11 visuals for 2,500 words, one per about 225 words. All `Swa*`, demo logic in `swa-demo-model.ts`.

Demo model test plan (`node --test`): (a) change-ripple: each of the 4 changes returns the expected touched-box counts per cut, deterministic, and the database change is cheaper in the technical cut; (b) percentile helper: known small arrays give exact p50/p95/p99; (c) same seed gives the same simulation; (d) more calls per page never lowers p95 for a fixed seed; (e) timeout 0 or negative is rejected; (f) share-of-timeouts is within 0 to 1.

4. REAL-WORLD CASE
- Segment (Twilio), "Goodbye Microservices: From 100s of problem children to 1 superstar", Alexandra Noonan, 2018-07-10.
- Facts read: destinations over 100 types; hundreds of thousands of events per second; retries for one failing destination flooded a shared queue; 50+ new repos for 50+ new destinations; three full-time engineers mostly on upkeep; tests up to 5 minutes each and up to an hour in total; 140+ services consolidated into one; 120 unique dependencies on one version each; one engineer can deploy in minutes; shared library improvements 32 to 46 in a year; accepted costs: "fault isolation is difficult", in-memory caches spread over 3000+ processes.
- Why it fits: it is the reverse of what readers expect, it names the fallacies in practice (versioning, many owners, observability), and no earlier arch post uses it. Prime Video (post 1), Shopify (post 6, 9) and Netflix Hystrix (post 6) are not reused.
- Caveat to write into the post: one company, 2018, one workload; their own conclusion is about fit.
- Sources opened:
  - https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices (opened, facts above)
  - https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing (opened: Deutsch and others at Sun, 1994 list of seven, eighth added about 1997 by Gosling; Richards and Ford added three in 2020)
- Not verified: Segment's original image URLs and licence; hero photo; Deutsch's own primary text; any figure beyond what the article states.

5. QUIZ PLAN (v2, domain `human`, 40 questions, 8 sets of 5, `MATRIX_V2[40]` in `src/data/quiz/matrix.ts`; confirm the `human` slot table there, since AGENTS.md says `human` posts use `track: case` instead of AI tracks)
- Tracks: `case` for the scenario questions, no AI questions. Test the idea, not the example: at most about a quarter on Segment or Silicon Sandwiches facts.
- 8+ figure questions with own `Bq*` figures: read a change-request ripple on a cut, read a p95 marker on a histogram, pick which payload shape is stamp coupling, sort a failing situation into the right belief, read before/after queues, choose a latch on the checklist gate, read a team-and-codebase diagram (new situation: a clinic booking app), read a call chain with timeouts.
- Book-seeded (ch. 9 discussion questions, rewritten, moved into new settings, never pasted): list the eight beliefs, three challenges a distributed system has that a monolith does not, what stamp coupling is and how to fix it, technical vs domain partitioning, style vs pattern. New settings: a clinic booking app, a school timetable system, a small online shop.
- Reread anchors: the English heading slugs above. `node scripts/quiz/validate.ts` and `npm run check:quiz-mix arch-monolith-or-distributed` before reporting.

6. SOURCES
- Book: Fundamentals of Software Architecture 2e, ch. 9 (main); ch. 8 and 18 only for forward pointers; kata facts paraphrased. Chapter file `~/.agents/skills/fosa/chapters/ch09-foundations.md` read; line-checking in `books/fosa/full_text.txt` still to do in drafting.
- Segment article and Wikipedia page above.

7. OPEN QUESTIONS FOR KHANG
- Use Segment as the one case (recommended), or Deutsch's fallacy history only?
- Accept 7 own SVG figures plus 2 demos, or drop `SwaFiveDials` to keep post 9 lighter?
- Post 6 already holds the four-question worksheet; should post 8 link to it only, as proposed?


---
Status 2026-12-02: APPROVED by Khang (case as proposed; other open points follow the recommendation).
