# Proposal for post 12 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 12 of 21, `arch-event-driven-broker-mediator` (act Styles, book ch. 15)

Checked first:
- Post 2 (`arch-thinking-like-an-architect`, "Weighing a choice") owns topic vs queue-per-receiver (wiretap, shared message contract, SNS to SQS fanout) and ends "Post 12 goes deeper". This post does not redo that scene. It starts one step later: the order is already an event, now who reacts, in what order, and what happens when a step fails.
- Post 6 owns the quantum and "calls that bind"; post 8 owns the network fallacies; post 9 owns "mediator" in a modules sense (one sentence there). Here the mediator is the event style's one, linked once. Posts 13 to 15 are plain text only.
- `event-sourced-order-view` is a different idea (events as storage); link it once as further reading, no code from it.
- Series hook says "choreography"; the book calls it the broker topology. Post uses "broker topology (also called choreography)" once, then "broker".

1. FRONT MATTER
- Slug: `arch-event-driven-broker-mediator`
- Title EN: "Event-driven: let the parts react, or put one boss in the middle"
- Title VI: "Event-driven: để các phần tự phản ứng, hay đặt một người điều phối ở giữa"
- Description EN: "A new order is a fact, not a request. See how a broker lets parts react on their own, when a mediator is worth its cost, and what to do when a step fails. Slack's queue outage as proof."
- Description VI: "Một đơn hàng mới là một sự việc đã xảy ra, không phải một yêu cầu. Bài này cho thấy broker để các phần tự phản ứng ra sao, khi nào mediator đáng giá, và xử lý bước lỗi thế nào. Ca thật: sự cố queue của Slack."
- Category `system-design`; tags ["software-architecture", "event-driven", "message-broker", "mediator"]

2. ANGLE
Silicon Sandwiches (kata of post 1): an order must reach kitchen, payment, stock and texting. Same four jobs, two ways to wire them: parts react to a fact announced on a broker, or one mediator tells each part what to do. The post shows what each wiring makes cheap (speed, new listeners) and what it makes hard (following the flow, undoing a half-done order, testing). Ratings used as facts in words (event-driven: responsiveness, fault tolerance, evolvability 5 of 5; simplicity and testability 2 of 5; cost three dollar signs); never the table.

3. OUTLINE (English about 2,500 words; at most 2 new terms per section; every section has a visual mirrored in VI)

Opening (~200 words)
- Hero: real photo, orchestra with conductor (see section 6). Kata: "order #4102 placed; four parts must act". Post 2 said "broadcast, done"; now the other questions. TL;DR Callout. Concepts: event-driven style.

## Fact or command | Sự việc hay mệnh lệnh (~300 words)
- Question: is "order placed" the same kind of thing as "charge the card"?
- Scene: "order placed" already happened, nobody replies; "charge the card" is an order to one receiver, and a reply is expected. Plain test: can it be refused? Own examples, not the book's flight/classroom quiz.
- Visual: SVG `SwaEventVsMessage` (two arrows: one-to-many fact, one-to-one command).
- Concepts: event, message (command).

## The relay race | Chạy tiếp sức (~380 words)
- Question: how does an order move when nobody is in charge?
- Scene: broker topology in plain words: the initiating event, a broker that delivers, processors that each do one job and announce what they did (derived event), then forget it. Kitchen announces "sandwich ready", texting reacts, and later an analytics part can subscribe with zero change elsewhere (extensible event). Chain ends when all processors are idle.
- Visual: SVG `SwaBrokerRelay`. DEMO 1 `SwaBrokerDemo` ("Place order #4102"): step through the events; toggle "add a loyalty part" and see that no existing part changes.
- Concepts: event broker, derived event.

## Why it feels fast | Vì sao nó nhanh (~340 words)
- Question: why does the customer see "order received" in milliseconds even when the work takes seconds?
- Scene: responsiveness (time to tell the user) vs performance (time to finish the work); a lunch rush where orders arrive faster than the kitchen part works, so a queue grows and the broker is a buffer. Backlog math in a line: arrivals minus work per second. Warn that one synchronous call between parts quietly merges them into one quantum (post 6) and drags the speed back. Own numbers with assumptions stated in the sentence.
- Visual: SVG `SwaSyncVsAsyncTimeline`, SVG `SwaBacklogChart` (queue length over a 10-minute rush).
- DEMO 2 `SwaRushDemo`: slider for orders per minute vs workers; shows backlog, wait of the last order, and the moment the queue never drains.
- Concepts: responsiveness, backlog.

## When a step fails | Khi một bước lỗi (~400 words)
- Question: if texting breaks on a bad phone number, who fixes it and what happens to the other orders?
- Scene: nobody is waiting on the call, so there is no caller to throw to. Retrying forever blocks the queue; ignoring loses the order. The workflow-event idea in plain words: hand the broken message to a repair part and carry on; repair tries rules, else puts it in front of a person, then resubmits. Cost: repaired messages arrive late and out of order. A poison event is one that two parts keep re-announcing to each other forever.
- Visual: SVG `SwaRepairLoop` (main queue, repair part, human desk, resubmit arrow).
- DEMO 3 `SwaRepairDemo`: 8 orders, one with a bad phone number; choose "retry forever / drop / hand to repair"; see queue, lost orders, and order of completion.
- Concepts: workflow event (repair part), poison event.

## One boss in the middle | Một người điều phối ở giữa (~380 words)
- Question: what if the order must go payment first, and stock only if payment worked?
- Scene: mediator topology: the mediator receives the initiating event and sends commands in steps (parallel inside a step, serial between steps); parts reply to the mediator, not to everyone. Card expired at step 2: mediator halts, keeps state, restarts later. A broker cannot easily do that. Costs: mediator must scale, parts are coupled to its plan, dynamic flows are hard to describe (so hybrids are common). One mediator per domain avoids a single point of failure. Pick tool by flow size in one sentence each (simple routing, branching, long flow with a human).
- Visual: real photo (signal box lever frame, section 6) plus SVG `SwaMediatorSteps`.
- DEMO 4 `SwaWiringDemo`: same order, expired card; toggle broker vs mediator; shows which parts ran, what stays half-done, who knows the state.
- Concepts: mediator, command flow.

## What the event carries | Sự việc mang theo gì (~230 words)
- Question: should "order placed" carry the whole order or just its number?
- Content: data-based (fast, but contract changes ripple, stale copies) vs key-based (small, but every receiver must ask the database). Anemic event: "profile updated" with no hint of what changed. Choose per event.
- Visual: SVG `SwaPayloadCompare` (two envelopes, own content).
- Concepts: anemic event.

## Slack: the queue that filled up | Slack: queue đã đầy (~380 words, real case)
- Content: see section 4. Visuals: screenshot of the Slack Engineering post (figure with `sourceUrl`), SVG `SwaSlackBuffer` (before: web, queue in memory; after: web, durable log, relay, queue; schematic only, no invented counts).
- Takeaway: a queue is a buffer only while it has room; the fix was a bigger, durable buffer in front plus a rate-limited relay.

## When to choose it | Khi nào chọn | (~250 words)
- Question: does Silicon Sandwiches need this style?
- Rule: ratings in words (responsiveness, fault tolerance, evolvability high; simplicity, testability low; costly), good for react-to-things problems with parallel work (auctions, orders); wrong when most work is request/answer or strict step order and easy testing matter. Quantum link: many quanta only if parts have their own data.
- Visual: SVG `SwaEventPickStyle` (two-question strip, own wording).

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)

Visual totals: 4 demos, 10 SVG figures, 3 real visuals: 17 in about 2,500 words (about 1 per 150 words, above the 200-250 target; 2 demos may merge if the post runs long).
Prefix `Swa*`; all demo logic in `src/components/swa-event-model.ts` (plain TS, no Astro/React imports; never `swa-demo-model.ts`).
Build-in rules from posts 7-9: EN+VI `aria-label` through sr-only `data-lang` spans; unique svg ids per render (prefix with a per-component counter or `Astro.props`-derived id); later posts only as plain text ("post 14 covers..."), no links; quiz figure `alt` is a visible caption, so neutral.

4. REAL-WORLD CASE (verified 2026-12-02)
- What: Slack's job queue, used for work like sending notifications and fetching link previews. Slack Engineering, "Scaling Slack's Job Queue" (published 2017-12-06, updated 2020-06-25). Jobs sat in Redis. About a year before the article (no exact date given), resource contention in the database slowed job runs, jobs piled up until Redis reached its memory limit; then new jobs could not be added, so every action that depended on the queue failed, and taking jobs out also needed memory, so the queue stayed stuck after the database recovered; recovery took manual work. Fix: Kafka placed in front of Redis as a durable buffer (Kafkagate writes jobs, JQRelay moves them to Redis at a rate operators can limit or pause). Reported scale: over 1.4 billion jobs on the busiest days, up to 33,000 jobs per second, 16 Kafka brokers, 32 partitions per topic, 2-day retention. Failed jobs were retried a set number of times, then parked on a permanent-failure list for manual repair (same shape as the repair part).
- Why it fits: a documented backlog outage, ties to async-as-buffer, backlog and failure handling; not used in posts 1-9. Honest limit: it is a job queue, not a full event-driven style; the post says so and uses it for the buffer and repair ideas only.
- Source opened (fetched 2026-12-02): https://slack.engineering/scaling-slacks-job-queue/ . Not fetched: the Uber reliable-reprocessing (retry and dead-letter queue) post (https://www.uber.com/blog/reliable-reprocessing/) returned HTTP 429 twice, so it is unverified and not used; retry later as an optional second source.
- Unverified: the exact outage date and duration (article gives neither); anything about Slack today (article is 2017, updated 2020).

5. REAL IMAGES (licence checked via the Commons API on 2026-12-02; content seen by title only, agents cannot view images, so Khang or the writer must look at each before use)
- Hero (conductor, for the mediator idea): `File:Babylon Orchestra Berlin.jpg`, CC BY-SA 4.0, 5568 x 3712. Check that a conductor is visible; else use `File:Oksana Lyniv Toronto 2023.jpg` (CC BY-SA 4.0).
- Central control: `File:Lever frame in the Sourbrodt train station signal box (DSCF5829).jpg`, CC BY 4.0, 4583 x 3100 (one person sets every route, like a mediator).
- Slack engineering post screenshot via `fetch_real_image.py screenshot`; credit Slack Engineering.
- No relay-race photo found on Commons (only an unrelated defence image); the relay idea is drawn as an SVG.

6. DEMO TEST PLAN (`node --test src/components/swa-event-model.test.ts`)
- `runBroker(order, parts, failures)`: with 4 parts returns derived events in a fixed order; adding a part changes no other part's output; a part that fails does not stop the others.
- `runMediator(order, steps, failures)`: expired card at step 2 returns status `halted` with state saved and steps 3+ not run; `resume` after fixing runs steps 3+ once.
- `backlog(arrivalsPerMin, workers, perWorkerPerMin, minutes)`: arrivals below capacity returns 0; 120 arrivals vs 90 capacity for 10 minutes returns 300; `drainMinutes` is Infinity when arrivals >= capacity (assert exact choice).
- `handleFailure(queue, policy)`: `retry-forever` never finishes (capped by max ticks, reports blocked); `drop` loses 1; `repair` loses 0 and moves the repaired order to the end (out of order).
- `isPoison(events)`: A emits B and B emits A is true; a chain ending in a part that does not re-emit is false.
- No randomness; same input twice gives same output.

7. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 15 (`~/.agents/skills/fosa/chapters/ch15-event-driven-architecture.md`; star values from `style-ratings.md`, facts only). Discussion questions (appendix, `books/fosa/full_text.txt`) as quiz seeds. Katas: Silicon Sandwiches; Going, Going, Gone only as a one-line aside.
- Slack Engineering post above; AWS SNS-to-SQS fanout doc (already cited in post 2).
- Internal: post 2, `event-sourced-order-view`.

8. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 5 of 5: breadth (about 2,500 words), consequence (wiring is hard to change later), dependency (posts 13 to 21 compare against it), several things to judge, work relevance.
- Figures (8 or more, `src/components/quiz/figures/Saq12*.astro`, own drawings, one per set): event-flow with one part that replies (event or command?); a queue-length chart for a rush; a flow with a loop (spot the poison event); a mediator plan with a serial step that could be parallel; a broker flow where one part makes a synchronous call (spot the merged quantum); two envelopes (which payload fits); a repair loop with a missing resubmit path; a deployment sketch with one mediator for the whole company.
- Figure `alt`: neutral caption describing what is drawn ("A flow of five boxes and the arrows between them"), never the flaw or the answer.
- Book seeds, rewritten into new settings (a clinic booking app, a school timetable, a ticket shop): event vs message; extensible derived event; data-based vs key-based; workflow repair and ordering; mediator vs broker trade; responsiveness vs performance; sync calls and quanta; when not to use the style.
- Balance: correct options not systematically the longest; answer letters spread a to e (record the count per letter in the report); wrong options are real misconceptions with `whyWrong`. At most a quarter on SS or Slack facts. No AI in stems. Case track: the Slack outage and a day at SS (a proposal or flow with the flaw).

9. OPEN QUESTIONS FOR KHANG
- Slack (job queue, honest limit above) as the case, or wait and retry Uber's retry/dead-letter post when it stops returning 429?
- Four demos is heavy; keep all four or merge repair and wiring?
- Step 3 (your own experience with queues/events) not collected; no personal story assumed.
- Images must be eyeballed before use (title-only verification).


---
Status 2026-12-02: APPROVED by Khang (case as proposed; other open points follow the recommendation).
