# Software Architecture quizzes: per-set audit (2026-12-04)

Read-only audit of the 120 sets of posts 01-15 on `main` (five Sonnet agents, EN text read in full, VI grepped). Verdicts CLEAN / PARTIAL / REPLAY are defined in `2026-12-04-arch-quiz-applied-design.md`. Each row names the post case a set or question replays; authoring agents read their post's rows before rewriting.

Note: "the book" wording (Richards and Ford) is listed but is not on the caller's flag list; "the post"/"this series"/"post N" are the flagged forms.
Judgement note: sets whose scenario is fresh but whose question applies a post's example with the same trigger/shape/fix are called renamed replays only where the match is exact; looser concept applications are left CLEAN.

## arch-big-picture
Post cases: Prime Video monitor (Lambda/Step Functions/S3 to one program, -90%), Auction vs Payment (500 ms, direct vs queue demo), sandwich shop four-questions walk-through (noon rush), "use React" vs "framework that redraws" (guide, don't specify) + only-one-product exception, UI dev reads DB directly (layer rule + fitness function), 3 katas (Silicon Sandwiches, Going Green, Going, Going, Gone), Johnson/Fowler quote.
| set | verdict | what it replays / which questions | post-reference wording |
|---|---|---|---|
| 01 clinic online booking | REPLAY | Renamed sandwich-shop-adds-online-ordering walk-through: noon rush becomes 7 a.m. rush, outside map service becomes outside SMS provider (s01q3 diagram), characteristic = survive the rush (s01q1), one program vs services (s01q4) | s01q2 "in the post's sense" |
| 02 library goes online | REPLAY | Four-questions walk-through of the post's sandwich example (s02q1, s02q2); renewals direct vs queued = Auction/Payment queue demo (s02q4); kata's four sections (s02q5, needs post's kata definition); "logical components" name is not in the post (s02q2) | s02q1, s02q2 "the book" |
| 03 auction close | REPLAY | Going, Going, Gone kata as context; Auction/Payment 500 ms (ctx, s03q3 queue); Prime Video (s03q2 verbatim story); auctioneer must never drop (s03q4) | ctx "from the post"; s03q2 needs the Prime Video story |
| 04 ride-hailing dispatcher | CLEAN | Fresh scenario. Borderline: s01/s04 questions ask "which note/law" so they need the three law names, and s04q5 echoes Prime Video's "with less traffic the first design might be cheaper" | none |
| 05 school timetable | PARTIAL | s05q1 = renamed React vs "framework that redraws" (PostgreSQL vs "atomic-save database"); s05q2 = renamed only-one-product exception; s05q4 = renamed UI-reads-DB rule + fitness function; s05q3 spectrum demo placement | s05q1, s05q3 "the book" |
| 06 payroll run | PARTIAL | Fresh scenario and arithmetic (s06q2, s06q3, s06q5 fresh). s06q1 = renamed guide-don't-specify (money library vs exact format); s06q4 = layer-rule/fitness-function shape (bank files written outside the service) | none |
| 07 Going Green | REPLAY | Going Green kata as context and s07q4 (three areas, split vs modules); context rule "kiosk never reads payment records, wiki only, no check" = renamed UI-reads-DB example; s07q2 four duty groups, s07q3 fitness function. s07q5 tea shop is fresh | s07q5 "the post's rules" |
| 08 concert tickets | PARTIAL | s08q1 one-at-a-time Seats service waiting = Auction/Payment 500 ms demo renamed; s08q2 = only-one-product exception renamed; s08q3 fitness function gap. s08q4, s08q5 (reweigh old decision) are fresh | s08q4 "the post's rules" |

Counts: CLEAN 1 (04), PARTIAL 3 (05, 06, 08), REPLAY 4 (01, 02, 03, 07).

## arch-thinking-like-an-architect
Post cases: Silicon Sandwiches order broadcast to kitchen/dispatch/SMS (topic vs queue per receiver, address wiretap, shared message contract, fanout middle option), "text the customer when ready" ticket (strategic vs tactical), payment-provider depth vs breadth, Clipper/DOS stale expertise, 20-minute rule, Thoughtworks Technology Radar (Adopt/Trial/Assess/Caution), local promotions A/B/C table + least-worst demo, Frozen Caveman ("what if we lose Italy?"), order framework Bottleneck Trap (take a feature 1-3 sprints out, proof of concept "throwaway" stays), architect elevator.
| set | verdict | what it replays / which questions | post-reference wording |
|---|---|---|---|
| 01 dental booking | REPLAY | Renamed order broadcast: booking must reach desk, calendar, reminders = order to kitchen, dispatch, SMS (ctx, s01q1, s01q5 topic downsides); calendar-sync breadth = payment-provider breadth (s01q2); reminder-text tactical (s01q4) | s01q1 option "Book now" none; none flagged |
| 02 Going Green freshness | REPLAY | Going Green kata (ctx); lead who picked tools 8 years ago = Clipper/stale expertise (s02q2); 20-minute rule (s02q1, s02q4); radar quadrants (s02q5); expert in everything trap (s02q3) | ctx "from this series"; s02q1 "the book's rule"; s02q3 "the post say" |
| 03 timetable change | REPLAY | Renamed topic vs queue per receiver: add canteen = add promotions subscriber (s03q3); addresses visible to all = address wiretap (s03q2, s03q4); one receiver then more (s03q5) | none |
| 04 Going, Going, Gone close | REPLAY | Going, Going, Gone kata (ctx); message contract (s04q1), per-receiver queues vs topic (s04q2, s04q3), fanout middle option (s04q5), wiretap (s04q4) | ctx "from this series" |
| 05 furniture search | PARTIAL | Fresh scenario but A/B/C options with decisive facts and least-worst ranking mirrors promotions A/B/C table and demo (s05q4); s05q2 asks what "the post" says about "it depends"; s05q1 business driver, s05q3, s05q5 are fresh applications | s05q2 "the post" |
| 06 Silicon Sandwiches again | REPLAY | Silicon Sandwiches kata (ctx), promotions A/B/C demo (s06q1, s06q4, s06q5), bottleneck sprint plan (s06q2), Frozen Caveman map service (s06q3) | ctx "from the post"; s06q3 "the post suggest" |
| 07 delivery architect | REPLAY | Renamed Bottleneck Trap: routing library = order framework, tracking page 3 sprints out = feature 1-3 sprints out, throwaway proof of concept (s07q1-q4); s07q5 fresh-ish | s07q1, s07q2, s07q3 "the book" |
| 08 hospital lab | REPLAY | Renamed topic vs queue (billing sees only name/price = address wiretap, s08q3, s08q4); network fault raised in every review = Frozen Caveman (s08q2); keep core module vs take later feature + 20 min (s08q5); s08q1 fresh | s08q5 "the post's advice" |

Counts: CLEAN 0, PARTIAL 1 (05), REPLAY 7 (01, 02, 03, 04, 06, 07, 08).

## arch-modularity-cohesion-coupling-connascence
Post cases: left-pad/npm 22 Mar 2016 (273 packages, line-numbers pinned 0.0.3, 1.0.0 in 10 min, 2.5 h), Silicon Sandwiches modules Orders/Promotions/Payment/Delivery/Menu with Ca/Ce/I/A table, granularity three-cut figure (one folder / 5 / 20), promo percentage vs fixed rounding bug (Algorithm), connascence examples (status === 3, createPayment(orderId, amount, tip) swap, assignDriver before quote, two drivers same order, order total in two DBs, shared orders queue), Menu in zone of pain but harmless, DiscountPolicy interface A 0 to 0.25, OrderHelper LCOM kata class.
| set | verdict | what it replays / which questions | post-reference wording |
|---|---|---|---|
| 01 clinic booking app | PARTIAL | Fresh scenario. s01q4 twelve tiny modules = renamed 20-tiny-pieces granularity figure; s01q3 one folder was fine = post's one-folder cut; s01q2 coincidental cohesion needs the post's scale (concept) | none |
| 02 school timetable arrows | CLEAN | Counting Ca/Ce/I from a fresh map; only concepts and the formula | none |
| 03 Going Green pays out | REPLAY | Going Green kata (ctx); s03q2 asks about the book vs Wikipedia I = 0 "completely stable" remark (post story); s03q3 compute I, A of Payout like the Payment row; s03q5 interface-later = DiscountPolicy | ctx "post 1"; s03q2 "The book says" |
| 04 shop A-I chart | PARTIAL | Fresh scenario. s04q2 Catalog (names/prices, rarely changes, in zone of pain, ok) = renamed Menu callout; s04q3 add an interface raises A = DiscountPolicy example | none |
| 05 after left-pad | REPLAY | left-pad incident re-told in ctx (22 Mar 2016, 273 packages, 2.5 h); s05q2 1.0.0 vs line-numbers 0.0.3 pin (post story, needs it); s05q4 pinning; s05q5 npm policy change | none |
| 06 auction code review | REPLAY | Going, Going, Gone kata (ctx); placeBid arg swap = createPayment amount/tip swap (s06q1); state 'C' = status === 3 (s06q2, s06q3, s06q5); hash on both sides = Orders/Payment rounding (s06q4) | ctx "post 1" |
| 07 cinema runtime | REPLAY | Renamed dynamic list: lock() before assign() = assignDriver before quote (Execution, s07q5); two requests for seat F7 = two drivers one order (Timing, s07q2); price in two DBs = order total in two DBs (Values, s07q3, s07q5); shared queue (Identity, s07q4); s07q1 "why does the book rank" | s07q1 "the book" |
| 08 Silicon Sandwiches fix first | REPLAY | Silicon Sandwiches kata (ctx) with the post's exact items: status === 3, rounding, createPayment(orderId, amount, tip), assignDriver()/quote(), shared orders queue, discountFor(cart) | ctx "the post" |

Counts: CLEAN 1 (02), PARTIAL 2 (01, 04), REPLAY 5 (03, 05, 06, 07, 08).

## Cross-cutting
- No stem or context uses "trong bài", "bài viết", "theo bài", "series này" in EN; flagged forms are only "the post", "this series", "post 1" (lists above). Grep also hit "the book" in: big-picture s01q2opt, s02q1, s02q2, s05q1, s05q3; thinking s01q1opt, s02q1, s07q1-q3; modularity s03q2, s07q1.
- Katas appear as scenario in: big-picture 03, 07; thinking 02, 04, 06; modularity 03, 06, 08.


Note: "the book" wording (Richards and Ford) is flagged alongside "the post" because it asks for the source's stance. Explanation-only mentions are listed but do not change a verdict.

## arch-characteristics-defining-and-finding
Post cases: Pokemon GO 2016 launch (1x/5x/50x, synchronized retries), Vasa warship, Silicon Sandwiches brief (lunch rush, map service, local deals, payment-processor security, agility, feasibility, five-line decode), restaurant menu vs Saturday rush, trading firm low latency, finance firm end-of-day fund prices, clinic vs sandwich shop security (review Q1), ticket site 10:00 vs hotel (review Q2), katas Going Going Gone / Going Green (mentioned).
| set | verdict | what it replays / which questions | post-reference wording (ids) |
|---|---|---|---|
| 01 | PARTIAL | Fresh university sign-up. s01q3 asks why "the book" avoids "non-functional" (needs the book's stance). 8:00 rush echoes lunch rush shape but domain is new | s01q3 stem + option c ("the book"); expl. s01q3 "in the post" |
| 02 | PARTIAL | Bookshop with outside payment company, shop never sees card numbers = renamed Silicon Sandwiches security case (s02q3 same answer: habits suffice; s02q4 flips it). Others (families, elasticity chart, "all critical") fresh | none in stems |
| 03 | REPLAY | Context lists the three katas; s03q1 Going Green brief, s03q2 Silicon Sandwiches map service (post's "graceful degradation"), s03q3 Going Going Gone, s03q4 Going Green, s03q5 Silicon Sandwiches i18n | s03q2 ("the post"); context ("from the series") |
| 04 | PARTIAL | Fresh pharmacy chain. s04q3 = ministry report ~ finance-firm fund-prices example, stem says "following the same reasoning as the post's fund-pricing example". Agility composite (q1,q2) is a concept, fresh scenario | s04q3 stem ("the post's") |
| 05 | REPLAY | Studio launch burst = Pokemon GO renamed (burst past estimate, written number as ceiling, synchronized retries s05q4). Context names Pokemon GO; s05q2 is the post's case verbatim | context ("The post's real case"); s05q2 stem ("the post") |
| 06 | CLEAN | Bike-share, fresh. "Top three / full ranking fails / least worst" are concepts applied to a new case (s06q2 relies on the "they say all of them" claim, answerable from common sense) | explanations only (s06q1 "post's advice", s06q2/q3 "the book") |
| 07 | PARTIAL | Fresh three-team review. s07q1 broker low latency = trading-firm example renamed; s07q3 security-via-one-hardened-service = post's many-services security point; s07q5 is Silicon Sandwiches (customizability dropped). q2, q4 fresh | s07q5 stem ("Silicon Sandwiches analysis", "the book names"); expl. s07q4 "fund-pricing deadline in the post" |
| 08 | REPLAY | Context is the Going Going Gone kata ("from the series"); s08q3 is Silicon Sandwiches feasibility; s08q4/q5 reuse the kata | context ("from the series"); s08q5 stem ("the post's advice"); s08q3 stem names Silicon Sandwiches |

## arch-fitness-functions-governance
Post cases: Netflix vs AWS DynamoDB outage 20 Sep 2015 (Chaos Monkey, Latency Monkey, Chaos Gorilla, active-active), Cockcroft "about 25 percent" cost, Going Going Gone (acceptBid CC 4, three ArchUnit rules, auto-import cycle Payment/AuctionSession, FreezingArch rule, closing-minute alert avg vs p99 with BidCapture killed, auctioneer heartbeat, replay page), "1 bid in 100 ten times slower", McCabe CC limits 10/15 (book prefers <5), Checklist Manifesto, assertion-free coverage `placeBid()`.
| set | verdict | what it replays / which questions | post-reference wording (ids) |
|---|---|---|---|
| 01 | PARTIAL | Fresh clinic booking. s01q4/q5 (average hides slow tail, p99 alert) = renamed "1 bid in 100 is slow" example; s01q1-q3 generic. Low-confidence: concept application in a new domain | explanations only (s01q1,q3 "the book", s01q4 "the post") |
| 02 | PARTIAL | Fresh school timetable. s02q2 = acceptBid renamed (3 checks, CC 4, add a fourth = post's review Q2) and needs the book's "under 5" limit; s02q5 cites "the book says under 5" | s02q2 stem ("the book's preferred limit"); s02q5 stem ("the book says") |
| 03 | REPLAY | Renamed "Guarding the structure": Payments imports nothing else (= Payment rule), build vs Friday review (= post's imports-all-week example), IDE auto-import (s03q3), cycle (s03q1), freezing baseline (s03q4,q5 = FreezingArchRule demo) | s03q2 stem ("the book prefers") |
| 04 | REPLAY | Renamed closing-minute demo: "99 of 100 within a time", rush multiplies load, average alert stays silent, p99/count alert fires, same fix. q5 (cheaper plan, no promise) is the only fresh angle | none |
| 05 | PARTIAL | Fresh bank scenario for chaos steady state / blast radius (q3-q5). s05q1 "fits the post"; s05q2 asks Netflix's reason after AWS move (post/book case) | s05q1 stem ("the post"); s05q2 stem ("Richards and Ford's account", Netflix) |
| 06 | CLEAN | Concert ticket site: atomic/holistic, triggered/continual applied to new cases; no post story needed | explanations only (s06q... none) |
| 07 | REPLAY | Context is Going Going Gone kata "from the post" (auctioneer, bids, replay page, active-active). s07q1 Netflix 2015 outage, s07q2 Cockcroft 25%, s07q3 region drawing, s07q4 closing-minute, s07q5 auctioneer vs replay | context ("from the post"); s07q1 ("TechRepublic's account") |
| 08 | PARTIAL | Fresh payroll company. s08q1 "why does the book compare fitness functions to a pilot's checklist" (post story: Gawande); s08q2 = assertion-free coverage callout renamed. q3-q5 generic (ivory tower, reasons) | s08q1 stem ("the book"); s08q3 option a ("a limit the book sets") |

## arch-quantum-scope
Post cases: Shopify storefront split 2019 (Rails monolith, replicas/caches, 4x response), Going Green kata (kiosk crowds, accounting/audit, assessment weekly rules, three clusters, shared internal DB with new column, shared address library), `State` to `StateCode` rename, Netflix Hystrix arithmetic (30 services x 99.99% = 99.7%, thread exhaustion diagram), quote screen waiting on Pricing/Assessment, review Q5 school timetable (2 admins, few hundred students), review Q2 (three services 99.9%), Silicon Sandwiches (mentioned).
| set | verdict | what it replays / which questions | post-reference wording (ids) |
|---|---|---|---|
| 01 | REPLAY | Clinic = Going Green renamed: booking crowds (kiosks), audited records with review gate (accounting/assessment), one deployable, new column waits for audit (s01q5 = post's shared-DB new-column example) | s01q1, s01q2 expl. ("the book") |
| 02 | REPLAY | Bookshop: Catalog+Orders on one DB, shared address library (post's Going Green library), field rename `zip`/`postalCode` = `State`/`StateCode` (s02q5), Orders waits on Catalog redeploy = quote waits on Assessment (s02q4), s02q1 book's coupling test | s02q1 stem ("The book gives a one-line test") |
| 03 | PARTIAL | Fresh food-delivery. s03q1 semantic (accept then assign = "assess before pay"), s03q3 one DB or two (implementation row), s03q4 waiting chain; each applies a table row to a new case. Borderline PARTIAL/REPLAY | none |
| 04 | REPLAY | Going Green kata; s04q1 "the book's analysis of Going Green" (three clusters), q3/q4/q5 quote screen waiting on services and cached price table | s04q1 stem ("the book's analysis") |
| 05 | PARTIAL | Fresh bank home screen. s05q2/q3/q5 = Hystrix arithmetic and thread-exhaustion cascade renamed (99.99% x services, requests hold every thread); s05q1 "in the book's terms" | s05q1 stem ("the book's terms") |
| 06 | PARTIAL | Timetable app copies the post's review Q5 (2 admins, few hundred students); s06q1, s06q2 are that question. Results-portal half (q3-q6) is fresh | none in stems |
| 07 | REPLAY | Context retells Shopify "as told in the post"; s07q1, s07q2, s07q5 are Shopify. Ticket-site half (q3, q4) is fresh | context ("as told in the post"); s07q2 stem ("By the post's rule") |
| 08 | REPLAY | Silicon Sandwiches kata "from the series" (map service, noon rush, deals); s08q1,q2,q4,q5 reuse it | context ("from the series"); s08q5 stem ("follow from the post") |

## Counts
- arch-characteristics-defining-and-finding: CLEAN 1 (06), PARTIAL 4 (01,02,04,07), REPLAY 3 (03,05,08)
- arch-fitness-functions-governance: CLEAN 1 (06), PARTIAL 4 (01,02,05,08), REPLAY 3 (03,04,07)
- arch-quantum-scope: CLEAN 0, PARTIAL 3 (03,05,06), REPLAY 5 (01,02,04,07,08)

Hard post-reference wording in stems/context/options: characteristics 01q3, 03 ctx+q2, 04q3, 05 ctx+q2, 07q5, 08 ctx+q5; fitness 02q2, 02q5, 03q2, 05q1, 05q2, 07 ctx, 08q1, 08q3(opt); quantum 01q1, 02q1, 04q1, 05q1, 07 ctx+q2, 08 ctx+q5. VI "đề bài" hits mean "the brief", not the post. No "trong bài" or "theo bài" in VI stems beyond fitness 07 ctx ("trong bài") and quantum 07q2 ("Theo quy tắc trong bài").


Wording grep note: "the post / this post / this series / trong bai / bai viet / theo bai / series nay" appear in NO set. Closest wording is "the book" / "Richards and Ford" / "the authors" / "post 3" (listed per post). Hits on "sach" in VI that are just "danh sach" (list) are ignored.

## arch-component-based-thinking
Post cases: Going, Going, Gone kata (Bidder/Item/Auction/Payment Manager list; bid arriving as item sold touches 3 components; actors bidder/auctioneer/system; Bid Capture / Auctioneer Capture / Bid Tracker split; Auction Session "opens, takes payment, sends emails, ranks bidders" role sentence; Auction Session -> Payment after-sale Demeter move, 4 arrows out -> 1, Payment 0 -> 3; "winner hears only after payment" temporal coupling; loop), GitLab ADR 002 (2024-05-07, bounded contexts, product categories vs org chart, RuboCop, Staff+ review), house floor plan hero, logical vs physical packaging figure.

| set | verdict | what it replays / which questions | post-reference wording (question ids) |
|---|---|---|---|
| set-01 | PARTIAL | Fresh clinic domain. s01q5 is a renamed replay of the post's opening (one story spread over 3 of 4 Manager components, fix = name by job); s01q3 asks what "the book" advises (logical before physical) | s01q3 "the book advise" |
| set-02 | REPLAY | Silicon Sandwiches kata (series kata from another post), walks the post's actor/action/bucket sort (customers, staff, "the system", Notifier bucket; workflow vs actor start) | none |
| set-03 | PARTIAL | School domain fresh. s03q1 needs the post's list of suffixes (Manager, Handler, Engine...); s03q3 renamed Auction Session role sentence (4 jobs, glue words) | s03q1 "the book list" |
| set-04 | REPLAY | Going Green kata + Going, Going, Gone Bid Capture split (s04q2 five bidders what-if, s04q5 merge back Auctioneer Capture); kiosk/clinic questions are the same scale-vs-reliability split renamed | none |
| set-05 | REPLAY | Renamed Auction Session/Payment Demeter case: Checkout does 4 after-sale steps, moved into Inventory, 4 arrows total, "ship only after payment" = temporal coupling | context "as in post 3" |
| set-06 | REPLAY | s06q1 Auction Session role sentence; s06q2 gym Class Booking = Bid Capture split renamed; s06q3 food-app Managers = Entity Trap; s06q4 logical vs physical packaging figure; s06q5 auction app with services vs components | none |
| set-07 | REPLAY | GitLab ADR 002 (s07q1 org chart rejected, s07q3 product categories as start, s07q5 RuboCop list in code); s07q2 org-chart cut renamed to school; s07q4 renamed Demeter + temporal coupling | none |
| set-08 | REPLAY | Going, Going, Gone Auctioneer Capture without auctioneer (s08q4), Notifier/SMS winner + Payment (s08q5); s08q2 Contest Manager and s08q3 ticket app are Entity Trap renamed | s08q3 stem "Book" is just a ticket-Book(ing) word, not a post reference |

Counts: CLEAN 0, REPLAY 6, PARTIAL 2.

## arch-monolith-or-distributed
Post cases: Silicon Sandwiches kata (technical cut Common/Local/Purchase/Delivery vs domain cut; "franchise 12 lunch discount" change-ripple demo; database-swap change), five style dials, checkPromotion latency (20-35 ms, 1 in 100 slow at 150-450 ms, 100-call histogram, 8 calls = ~8 in 100 slow, p95/p99, 500 ms timeout demo), Recipes 400 KB record vs 200 B name at 50/s (stamp coupling), attack surface, fee -> deliveryFee rename silently drops discounts, refund compensating update times out, five services touch one order (observability), Segment 2018 (shared queue, 140+ destinations merged into one service, Centrifuge, fault isolation and cache costs), five "before you split" latches.

| set | verdict | what it replays / which questions | post-reference wording (question ids) |
|---|---|---|---|
| set-01 | PARTIAL | Clinic fresh. s01q2 asks which cost Richards and Ford name for domain cuts (needs the post's list); s01q4 clinic both-cuts change-ripple diagram and s01q5 timetable Screens/Rules/Database are the ripple demo renamed | s01q2 "Richards and Ford" |
| set-02 | CLEAN | Online shop; deployment unit, style = bundle of choices, remote call replaces function call. s02q2/s02q5 use the five-dials framework but are answerable by reasoning (note: borderline) | none |
| set-03 | REPLAY | Same worked example as the post's histogram + tail demo: 1 in 100 slow, 100-call histogram with average ~60 ms (post 61), page with 8 calls "average fine, hangs now and then" (s03q5) and 4-call variant (s03q3) | none |
| set-04 | PARTIAL | Pharmacy scenario fresh; s04q2 (20 ms timeout on a call answering 20-35 ms) reuses the checkPromotion numbers; s04q5 8 parallel calls from the tail demo | none |
| set-05 | REPLAY | Recipes stamp coupling renamed: s05q3 Timetable needs only a name (Promotion needs sandwich name), s05q4 100 KB vs 100 B at 20/s with GB-per-hour sum, s05q5 caller-selects-fields fix | none |
| set-06 | REPLAY | Rename of a provided field silently breaks consumer (fee -> deliveryFee) s06q1-q3; refund undo times out (s06q4); five services one slow request + request id (s06q5) | none |
| set-07 | REPLAY | Segment story: s07q1, s07q3, s07q4, s07q5 name Segment directly; s07q2 courier queues = shared queue vs queue per destination renamed | none (names Segment) |
| set-08 | PARTIAL | Clinic fresh. s08q4 asks a what-if about Segment's story (needs it); s08q1 "check your own round trip and p99 first" is the post's advice; s08q2 uses the five latches figure | s08q3 option d "The book forbids..." (distractor only) |

Counts: CLEAN 1, REPLAY 4, PARTIAL 3.

## arch-layered-and-modular-monolith
Post cases: Shopify 2020 (2.8M lines Ruby, 500k commits, 37 components, Packwerk, deprecated references list, storefront rendering and card vaulting split out), Silicon Sandwiches kata (cook marks order 17 ready; loyalty points through 4 folders; "show opening hours" pass-through; place-order/payment/kitchen/delivery/menu modules; 3 devs, 6 weeks), 80-20 sinkhole demo (normal day 20%, look-up day 25 of 30), shared Services layer (date helpers, audit, logging) open below closed Business, auction-site layer fitness rule, screen dev reads DB directly then table change breaks two layers, big ball of mud, package-prefix / link-count (limit 5) / forbidden-pair checks, mediator vs direct, library-per-module, book ratings (layered 1/5, modular 2/5).

| set | verdict | what it replays / which questions | post-reference wording (question ids) |
|---|---|---|---|
| set-01 | REPLAY | Clinic renamed: s01q3 swap screen framework without touching queries (post's review Q1 / order-17 explanation); s01q5 screen reads database directly, table renamed, two layers break = post's "Keeping the rules alive" story; s01q4 request path figure | none |
| set-02 | REPLAY | School renamed: shared Helpers layer (dates, audit, logging) open below Rules = post's Services layer; s02q3 open Rules layer "for speed" = post review Q4 | none |
| set-03 | PARTIAL | Shop fresh. s03q1-q3 need the authors' 20% / 80% rule of thumb (a number from the post); s03q5 25 of 30 pass-through = the post's look-up day | s03q2, s03q3 "the authors" |
| set-04 | REPLAY | s04q3 and s04q5 are Shopify deprecated-references / block-new-only (Packwerk) renamed or named ("style Shopify described in 2020"); s04q2 open Business layer "to save time" = post review Q4 | none (names Shopify) |
| set-05 | PARTIAL | Clinic fresh. s05q3 pass-through log needs 20/80 thresholds ("authors' rule of thumb"); s05q4 needs the post's modularity rating 2 of 5 | s05q3 "the authors" |
| set-06 | CLEAN | School modular monolith; ball of mud, library-per-module versioning, package-prefix check, coordinator/mediator coupling. Applies post ideas to fresh scenarios; no post story or number needed | none |
| set-07 | REPLAY | s07q2 Shopify storefront vs checkout private class (Packwerk); s07q1 bike-shop repair reminders = loyalty-points shape (screen, rule, query, table); s07q3 layers-pain; s07q5 asks what "the book suggests" (modular monolith first) | s07q5 "the book suggest" |
| set-08 | PARTIAL | Fresh teams. s08q3 needs Shopify's card-vaulting split (post story); s08q4 food-truck Friday rush replays the post's closing point (both styles 1 of 5 scalability) | none (s08q3 names Shopify) |

Counts: CLEAN 1, REPLAY 4, PARTIAL 3.

## Overall
Totals over 24 sets: CLEAN 2, REPLAY 14, PARTIAL 8. Katas (Going Going Gone, Silicon Sandwiches, Going Green) and named companies (GitLab, Segment, Shopify) drive most REPLAY verdicts; renamed worked examples (same numbers/shape/fix) drive the rest. Borderline calls: component set-01/set-03 and distributed set-02 could be read as CLEAN or PARTIAL.


Note on wording: no stem or context uses "the post", "this post", "this series", "post N", "trong bai"/"bai viet"/"theo bai"/"series nay". Several stems say "the book" (the source book the post summarises); listed per post as post-reference wording. "Post 6" appears only inside an explanation (event-driven set-05), not in stems or contexts.

## arch-pipeline-and-microkernel
Post cases: Unix pipes history (McIlroy 1964 memo, Thompson 1973 one night, Version 3 Unix), Silicon Sandwiches nightly report (read export / drop voided / $2 fee / sum; 12 till records, 7 vs 10 orders, $81.90 vs $99.30), order 7 missing price (stop / skip / set aside), share-of-total back-pipe demo, Going Green device-model core + plug-ins (Aster A1/A2, Brio Tab 10, Reedly 3, registry, adapter, helper v1/v2), Jenkins plug-ins (Subversion, JUnit), Eclipse/browser, book ratings (pipeline 4/3/2/1, microkernel 4/3).
| set | verdict | what it replays / which questions | post-reference wording |
|---|---|---|---|
| 01 clinic lab report | CLEAN | fresh scenario; concepts only (roles, pipe, tester, contract rename) | none |
| 02 tax-form app | CLEAN | fresh; counting records and back-arrow are concept transfer of the demos, not the cases | none |
| 03 school timetable | PARTIAL | s03q1 needs the book's ratings (4/1); s03q3 = renamed order-7 "set aside" run; s03q4/q5 = renamed reorder demo (order changes counts) | s03q1 "does the book give" |
| 04 photo-upload | REPLAY (borderline) | renamed Going Green device-model core: monthly new models, branch per model vs plug-in (s04q2), plug-in calling plug-in (s04q3), remote plug-in (s04q5) | explanation only ("9 to 12 commits" chart) |
| 05 tax product | CLEAN | fresh; registry/contract/adapter/version conflict asked as concepts | none |
| 06 Unix pipes | REPLAY | whole set is the McIlroy 1964 / Thompson 1973 story (context + s06q1, q2, q4, q5) | none (ctx cites dates) |
| 07 three teams | PARTIAL | s07q4 = Silicon Sandwiches (nightly report + promotions) verdict from the post; s07q3 asks what "the book predicts"; q5 relies on book 1/5 ratings | s07q3 "does the book predict" |
| 08 price import | PARTIAL | s08q4 = Going Green plug-ins sharing a database (named kata); s08q3 needs the post's "filter-role: tester" tag idea; q1/q2 fresh (stop/skip/aside) | none in stems |

## arch-service-based
Post cases: Silicon Sandwiches (5 modules place-order/payment/kitchen/delivery/menu, 3 shops, 8 devs, delivery fix shipped Friday), food hall, order+payment rollback (expired card, compensating update, 7/3/0 features redeployed), one entity library vs per-area (invoice 2 of 6, order line 4 of 6, country code 6 of 6), Going Green redrawn (Quote/Receive/Assess/Pay/Track/Recycle/Report, two DBs, one-way firewall, split Assess per device type), Datadog shared DB (326 to 257 tables, ~30 schemas, 3 phases, 2024-2026), rule of ~12 services, book ratings.
| set | verdict | what it replays / which questions | post-reference wording |
|---|---|---|---|
| 01 clinic booking | PARTIAL | s01q2 needs the book's "about 12" number; s01q5 = post's "change spans services / services call each other" warning sign (fresh domain) | s01q2 "the book's rule of thumb" |
| 02 ticket shop | PARTIAL | s02q2 asks where "the book" puts orchestration (UI/gateway, post's rule); rest fresh | s02q2 "does the book put" |
| 03 school timetable | CLEAN (borderline) | same failure shape as order-saved/payment-fails rollback, but fresh domain and tests the idea; no post fact needed | none in stems |
| 04 city library | CLEAN (borderline) | one library vs per area, lock common: concept transfer of the entity-library demo | none |
| 05 Second Chair | REPLAY | renamed Going Green redrawn: Quote/Collect/Inspect/Pay/Track, copies only for customer-facing, screens by audience, two DBs/quanta, rules change weekly (Assess) | none |
| 06 shared tables | REPLAY | renamed Datadog: six teams, one DB, no table owners, upgrades need all to agree, schema break, phase-1 private schemas (s06q1, q3, q4); s06q2 needs the 12 rule | none |
| 07 meals charity | PARTIAL | s07q1, q4, q5 ask what "the book" says (screen/backend/db squads, redraw boundaries, why 12 is a warning); s07q3 uses the 12 rule | s07q1, s07q4, s07q5 "the book" |
| 08 ticketing co. | PARTIAL | s08q2 = renamed "Assess changes constantly, split it" (Pricing 31 deploys); s08q1 = book's "stepping stone"; others fresh | none in stems (explanations say "the book") |

## arch-event-driven-broker-mediator
Post cases: Silicon Sandwiches order #4102 (kitchen/payment/stock/texting; Loyalty part joins with 0 edits), "turn to page 145" command, 3 s kitchen work (3.1 s vs 0.03 s), lunch rush (3 stations x 30/min, 120/min for 10 min, 300 backlog; 2 stations never drain), Texting bad phone number + repair part (order 4 last), poison event, expired card + mediator restart, data vs key-based, anemic event, Slack job queue 2017 (Redis memory full, Kafka, Kafkagate, JQRelay, 1.4 billion jobs), book's auction kata, book ratings (5/2).
| set | verdict | what it replays / which questions | post-reference wording |
|---|---|---|---|
| 01 facts/commands | PARTIAL | s01q4 = renamed Loyalty extensible event (new SMS part, 0 existing parts change); rest fresh. Context only lists "a sandwich shop order" | none |
| 02 speed/backlog | PARTIAL | s02q5 = the demo's 2 stations x 30/min, 60/min after minute 10, queue never drains (Silicon Sandwiches rush); s02q3 = renamed 3 s vs 30 ms responsiveness example; ctx names the lunch rush | none |
| 03 failures/loops | PARTIAL | s03q3 = renamed repair part resubmits, arrives late (Texting order 4); s03q2 retry-forever = post's reasoning | none |
| 04 mediator plan | PARTIAL | s04q5 = Silicon Sandwiches mediator vs broker restart; s04q3 = renamed expired-card halt at step 1; ctx names Sandwiches | none |
| 05 waiting calls | CLEAN | fresh; concept questions on sync calls | none (explanation cites "Post 6") |
| 06 payload | CLEAN | fresh scenarios for data vs key vs anemic | none |
| 07 repair/queue | REPLAY | s07q2, q3, q5 are the Slack 2017 job queue (Redis memory, Kafka in front, JQRelay-style rate valve); q1/q4 repair part | none |
| 08 choosing style | PARTIAL | s08q1 = book's auction kata fits; s08q3 needs the post's one-quantum-or-many rule; s08q2 uses the book's 2/5 testability | s08q3 "The book says" |

## Summary counts
| post | CLEAN | PARTIAL | REPLAY |
|---|---|---|---|
| arch-pipeline-and-microkernel | 3 (01, 02, 05) | 3 (03, 07, 08) | 2 (04 borderline, 06) |
| arch-service-based | 2 (03, 04; both borderline) | 4 (01, 02, 07, 08) | 2 (05, 06) |
| arch-event-driven-broker-mediator | 2 (05, 06) | 5 (01, 02, 03, 04, 08) | 1 (07) |

Wording scan = grep of EN stems/options/context for "the post", "this post", "the book", "post N", "the page", "trong bài" etc. "the book" is listed because the post says "the book" a lot; it is a weaker flag than "the post".

## arch-space-based-load-spikes
Post cases: Going, Going, Gone auction (lot 88, top bid 410 -> 420, 30,000 watchers, units started before 20:00, unit owns each lot, 410/405 collision), funnel demo (100 bids/s per server, DB 400/s, 20 vs 40 servers), pump demo (150/s vs writer 100/s, 60 s rush, 3,000 queued), collision demo (5 units, 20 upd/s, 50,000 rows, 100 ms, 14.4/h), Pokemon GO (Datastore), China Railways 12306 (VMware Tanzu 2013, GemFire, vendor-hosted, pump not described), book star ratings, "10,000 users" mark.
| set | verdict | what it replays / which questions | post-reference wording |
|---|---|---|---|
| 01 | CLEAN | Clinic bar chart, trading screen, bidder crowd are fresh; funnel idea only. s01q3 "bidder crowd" is auction-flavoured but needs no story. | none |
| 02 | PARTIAL | s02q4 = exact lot 88 worked example (top bid 410, bid 420 arrives). Other four are definitions or fresh (clinic, concert shop). | none |
| 03 | PARTIAL | s03q2 (start units before the sale, not when crowd arrives) and s03q5 (clinic vaccine at 08:00, add units after queue grows) both rename the post's "start units before 20:00" case (post review Q3). Others fresh. | none |
| 04 | CLEAN | Pump arithmetic (200/s vs 150/s, 30 s) uses new numbers; no case needed. Persistent pump, memory budget, dashboard are fresh. | none |
| 05 | CLEAN | Rollout restart, game store, timetable system are fresh scenarios of the cold-start idea. | s05q5 option c says "the book scores the style 5 out of 5" (distractor, options only) |
| 06 | CLEAN | Doctor list, middleware drawing, seat map, traffic doubling: all fresh. s06q5 needs the "update rate squared" idea, not a story. | none |
| 07 | PARTIAL | s07q4 = China Railways account (vendor-hosted, self-reported, GemFire, page has no pump): unanswerable without the post. s07q1 asks why the book scores 5/5 (rating, mild). Rest fresh. | s07q4 options say "The page ..." (refers to the case page, ctx "the China Railways account") |
| 08 | REPLAY (borderline) | s08q1 = post's one-unit-owns-each-lot; s08q3 = post's collision case renamed (live bids in replicated cache over 30 units, collide, bids lost); s08q4 auction lab test 5,000 vs 30,000 echoes the post's 30,000 watchers and "test in production". s08q2, s08q5 are clinic and fresh. 3 of 5 on the auction kata. | s08q1 stem "in the book's auction example" |

Counts: CLEAN 4 (01,04,05,06), PARTIAL 3 (02,03,07), REPLAY 1 (08, borderline).

## arch-soa-and-microservices
Post cases: Going, Going, Gone (shared Bidder record read by 6 programs, add-a-field ripple 7 of 7, minimum-step ticket 4 of 7, card expiry, bounded contexts bidding/billing/seller, saga after winning bid: charge card, hold item, shipping fails, refund, order pending), granularity demo (12 services = 11 calls, 55 ms; 9 tiny services, "checkout splits across three"), SOA 2005 licences-per-machine, ESB/orchestration engine queue (Conway), shipping container picture, Uber 2020 (2,200 services, 50 services/12 teams, 10 touch points, DOMA 70 domains, gateway per domain), 30 services on one database = one quantum.
| set | verdict | what it replays / which questions | post-reference wording |
|---|---|---|---|
| 01 | REPLAY | Whole set is the Bidder ripple renamed: shared Customer service read by six consumers, add a field (birthday), retest all; also engine team as queue (q5 = engine owner queue), licences-per-machine (q2), business service definition (q1). Same trigger, failure, fix. | none |
| 02 | PARTIAL | s02q3 (Billing keeps own copy of address) and s02q4 (shared Member class in a library) rename the post's bidding/billing own-copy and shared Bidder class cases; s02q5 (two services, one database) renames the post's database-per-service point. Library scenario is otherwise fresh; q1, q2 definitions. | none |
| 03 | PARTIAL | s03q4 = post's nine-tiny-services / grains of sand case (review Q3) renamed to a ticket purchase. s03q1, q2, q3 ask what "the book" says (three guidelines, micro = job). q5 fresh. | s03q1, q2, q3 stems: "the book" |
| 04 | CLEAN | Clinic, bookshop: entity trap, transactions, undo code are fresh. s04q5 applies the post's "most workflows need sagas" rule but needs no story. | none |
| 05 | PARTIAL | s05q2 = Uber 2020 DOMA gateway (post case; stem partly explains). s05q5 (discount rule moved into sidecar) renames the post's "bid rule in the sidecar rebuilds the shared service". Rest fresh. | s05q2: "In Uber's 2020 post" (VI side also uses "bai") |
| 06 | REPLAY | Saga after a charge is the post's winning-bid case renamed: s06q1 (card charged, Seats fails, no rollback), s06q2 (saga drawing, undo steps), s06q3 (shipping failed, refund timed out, order pending). s06q4, q5 are generic orchestration/choreography. | none |
| 07 | CLEAN | Service mesh, retry rule, broken walls, duplicate vs share: clinic scenarios are fresh. | none |
| 08 | REPLAY | s08q3 = Uber 2020 case (50 services, 12 teams); s08q4 = Going, Going, Gone minimum-step rule in a shared Bid service (the post's intro ticket); s08q2 = 30 services on one database = one quantum (post's closing check, renamed number); context names GGG and Uber. s08q1, q5 fresh. | s08q3 "In 2020 Uber wrote" |

Counts: CLEAN 2 (04,07), PARTIAL 3 (02,03,05), REPLAY 3 (01,06,08).

## arch-choosing-a-style-and-patterns
Post cases: Going, Going, Gone (Bid Capture keeps no data, Payment provider 500 ms each, 40 auctions end in 10 s, 5 s checkout timeout, microservices beats event-driven), Silicon Sandwiches (one quantum, microkernel or modular monolith), Basecamp / "The Majestic Monolith" 2016 (6 platforms, ~12 programmers, one program, cargo culting), hexagonal (per-service Profile, shared monitoring, db-as-plug flaw), CQRS demo (1,000 reads / 10 writes, lag budget, 500 writes), orchestration vs choreography, three forks, isomorphism, style map, three outputs.
| set | verdict | what it replays / which questions | post-reference wording |
|---|---|---|---|
| 01 | PARTIAL | s01q1, s01q2, s01q3 ask what the post's flow / three forks / book ratings are. Clinic app and timetable team fresh. | s01q1, s01q2 "the post"; s01q3 "the book" |
| 02 | PARTIAL | s02q1 "in the post's words" (quantum definition), s02q2 asks the post's two fork-2 answers. q3-q5 fresh (online shop, shared DB box). | s02q1 "the post's words" |
| 03 | PARTIAL | s03q3 (ticket checkout, 1 payment/s, 30 checkouts, 6 s timeout) renames the post's Payment queue worked example (500 ms, 40 payments, 5 s); s03q4 same shape (which line needs a queue past the limit); s03q1 asks the book's default. | s03q1 "the book's default" |
| 04 | PARTIAL | s04q3 (clinic chain: lowest cost, one team, one set of needs, no bursts) = Silicon Sandwiches shape renamed; s04q2 (30 shops want variations) = post's isomorphism / microkernel example; s04q4 = hexagonal db-as-shared-adapter flaw. Borderline REPLAY (3 of 5). | none |
| 05 | REPLAY | s05q1 Bid Capture (GGG design), s05q2 Payment queue (GGG), s05q4 "reason the post gives" for microservices over event-driven (GGG), s05q5 Silicon Sandwiches second brand. Only q3 (CQRS ticket shop) is fresh. | s05q4 "the post"; context names the katas |
| 06 | REPLAY | Hexagonal section replayed: s06q3 (every team writes its own monitoring) = post's hexagonal problem; s06q4 (db is just an adapter) = post's honest flaw; s06q5 (sign-in in twenty services) same shape; s06q1 asks what the post says is lost. s06q2 fresh. | s06q1, s06q3, s06q5 "the post" |
| 07 | PARTIAL | s07q5 asks why "the post" says orchestration/choreography must be weighed again; s07q2 style map needs the post's map positions. s07q1, q4 apply the CQRS lag rule to new numbers (fresh); q3 fresh. | s07q5 "the post" |
| 08 | REPLAY | s08q1 (five-person team, web/Android/iOS, one program) = Basecamp renamed; s08q3 = Basecamp post (size tied to team, copied by big company); s08q5 asks what the post says to produce (three outputs). q2, q4 fresh-ish. | s08q3 "the Basecamp post"; s08q5 "According to the post" |

Counts: CLEAN 0, PARTIAL 5 (01,02,03,04,07), REPLAY 3 (05,06,08).

## Notes
- Posts 14 and 15 are the worst on direct "the post" wording: post 15 has 9 stems with "the post" (s01q1, s01q2, s02q1, s05q4, s06q1, s06q3, s06q5, s07q5, s08q5) plus s08q3 options.
- Post 13 and 14 use "the book" in stems (s08q1; s03q1, s03q2, s03q3).
- No stem or context in these three posts says "this post", "this series", "post N", "trong bai", "bai viet", "theo bai".
