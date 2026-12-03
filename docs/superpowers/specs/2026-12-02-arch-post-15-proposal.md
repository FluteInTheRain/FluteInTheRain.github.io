# Proposal for post 15 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 15 of 21, `arch-choosing-a-style-and-patterns` (act Styles, book ch. 19 and 20)

Checked first:
- Posts 9-12 each own their style's star facts and kata scene; post 13 (space-based) and 14 (microservices) are being written in parallel: plain text only, no links. This post re-teaches no style. It gives the questions that pick between them, then moves on to patterns that live inside any style. Links allowed: posts 6, 8, 9, 10, 11, 12.
- Used scenes: Silicon Sandwiches in posts 2, 3, 4, 8, 9, 10, 12; Going Green in 6, 10, 11; Going, Going, Gone in 1 and 8 (component split only, never a style choice). Plan: Going, Going, Gone is the main thread (first time it picks a style), Silicon Sandwiches only as a quick contrast.
- Post 12 already covers broker vs mediator; the orchestration/choreography section here is one paragraph plus a link, new angle only (the same trade-offs reappear outside events).
- Existing posts to reuse: `event-sourced-order-view` (event sourcing as storage, and the Confluent CQRS clip it embeds), `backend-layered-architecture` (layers, one link). No hexagonal post exists; `backend-database-access-layer` not checked.
- Not used as case: Shopify, Netflix, Segment, GitLab, Hystrix, Prime Video, Thoughtworks Radar, Amazon, Unix pipes, Datadog, Slack.

1. FRONT MATTER
- Slug `arch-choosing-a-style-and-patterns`; category `system-design`; tags ["software-architecture", "architecture-styles", "architecture-patterns", "hexagonal-architecture", "cqrs"]
- Title EN: "Choosing a style: seven questions, three forks, and patterns that fit any of them"
- Title VI: "Chọn style: bảy câu hỏi, ba ngã rẽ, và các pattern dùng được ở mọi style"
- Description EN (under 180): "Nine styles, one decision flow. Ask the right questions in order, see how Going, Going, Gone lands on its style, and learn hexagonal, CQRS and orchestration. Case: Basecamp." (~170, count with a script)
- Description VI (under 220): "Chín style, một luồng quyết định. Hỏi đúng câu theo đúng thứ tự, xem Going, Going, Gone chọn style ra sao, rồi học hexagonal, CQRS và orchestration. Ca thật: Basecamp." (count with a script)

2. ANGLE
A first-job developer is told "pick the style" on day one and has nine names in their head. The post turns the names into a flow of questions that can be answered from the brief: the three forks (one quantum or several; where the data lives; call and wait, or send and move on), asked after the characteristics are known. Going, Going, Gone walks the flow end to end; Basecamp shows a team that answered the first fork "one program" on purpose, wrote down why, and kept it for years. The last third separates patterns from styles: a pattern fits inside any style and is judged by its trade-offs, never as a "best practice".

3. OUTLINE (EN about 2,500 words; at most 2 new terms per section; each section has a visual mirrored in VI)

Opening (~170): Going, Going, Gone from post 1, day three, the lead asks "so, microservices?". Hero/cover (see 5). TL;DR Callout. Concepts: none new.

## Questions before names | Câu hỏi trước tên gọi (~300)
- Question: what do you need to know before any style name is allowed in the room?
- Scene: seven inputs in own words (what the business does, which characteristics matter, the data you already have, the cloud bill, who pays and who might merge, how well the team ships, whether the problem's shape matches the style's shape). Characteristics beat domain: nearly any style can run auctions; they differ in how well they carry the characteristics.
- Visual: SVG `SwaSevenInputs` (seven cards feeding one funnel, own drawing).
- Concepts: architecture isomorphism, "least worst" design.

## Three forks | Ba ngã rẽ (~380)
- Question: in what order do the hard choices come?
- Scene: fork 1 one quantum or several (post 6 link; one set of characteristics for the whole system means a monolith may be enough); fork 2 where the data lives (one database, or each service owns its data); fork 3 sync by default, async when needed (async buys speed and scale, pays in races, lost messages and hard debugging; post 8 link). Own examples, not the book's table.
- Visual: SVG `SwaDecisionFlow` (three diamonds, outputs are topologies, not names).
- DEMO 1 `SwaPickStyleDemo` (see 6): answer the forks and tick which characteristics the brief demands; recommendation, runner-up and "what you give up" are computed by the model.
- Concepts: quantum (recap in a clause), default-sync rule.

## Nine styles, three families | Chín style, ba nhóm (~340)
- Question: which styles are even candidates once fork 1 is answered?
- Scene: facts in words only: one-quantum styles are cheap and simple but weak at scaling and fault tolerance (layered, modular monolith, pipeline, microkernel; posts 9 and 10); service-based sits in between (post 11); event-driven, space-based, microservices, orchestration-driven SOA are distributed, strong on one family of characteristics each, and cost more (posts 12, plus 13 and 14 as plain text). Own picture: styles placed on two axes (simple to costly, one quantum to many), no stars, no table.
- Visual: SVG `SwaStyleMap` (bubbles on a cost-vs-quanta plane, each bubble labelled with one strength).
- Concepts: none new (SOA mentioned once as the orchestrated, costly one).

## Going, Going, Gone picks | Going, Going, Gone chọn (~420)
- Question: what does the flow output for an auction with different needs per role?
- Scene: fork 1 gives several quanta (bidder, auctioneer, streamer differ in availability and scale), so distributed; candidates event-driven and microservices both fit, microservices wins because it carries differing characteristics per part, while events still carry bids; fork 2 each service owns its data, the bid capture part keeps none; fork 3 async where flow rates differ, with Payment taking one payment per 500 ms as the reason for a queue. Our arithmetic with stated assumptions ("Assume 40 auctions end within 10 seconds: that is 40 payments and 20 seconds of work; a queue absorbs it"). Quick contrast: Silicon Sandwiches comes out as one quantum, one database, synchronous (modular monolith or microkernel; posts 9, 10).
- Visual: SVG `SwaAuctionTopology` (services, queues, five quanta outlined, own drawing), SVG `SwaPaymentQueue` (payments backing up, then drained).
- Concepts: bounded service per role (plain words), buffer queue.

## Basecamp wrote it down | Basecamp đã viết lý do ra giấy (~330, real case, section 4)
- Visual: screenshot of the post (figure with `sourceUrl`) and SVG `SwaBasecampScale` (own drawing: one app, six platforms, about 12 programmers, schematic).

## Patterns are not styles | Pattern không phải style (~480)
- Question: what do you do when two styles need the same fix?
- Scene: a style is a whole shape; a pattern is a repeatable answer to one problem, usable inside several shapes. "Best practice" is the trap: it tells you to stop weighing. Pick the pattern first, then the tool that implements it.
- Reuse: domain code is better duplicated than coupled, but logging, monitoring and auth want one shared way. Hexagonal (ports and adapters): the domain in the middle, each outside thing (web, database, queue, payment) plugs in through a port with a swappable adapter. Honest flaw in words: it treats the database as a plug, yet in service-based and microservice designs the schema belongs with the domain, so use hexagonal as "keep the domain apart from the plumbing", not "hide the data". Sidecar and service mesh named in one sentence as the distributed answer.
- CQRS: one side writes, one side reads from its own copy; worth it only when reads and writes differ sharply in volume, shape or access rules; cost is a copy that lags. Link `event-sourced-order-view` once (events as storage is a separate idea).
- Orchestration vs choreography: one paragraph, link post 12; the trade-offs repeat in any distributed style.
- Visual: SVG `SwaHexagon` (domain core, three ports, adapters outside, a database adapter drawn in the ring), SVG `SwaCqrsSplit` (write store, sync arrow with a lag label, read store).
- DEMO 2 `SwaCqrsDemo` (see 6): reads per second vs writes per second and a lag budget; says "one store is fine" or "split", with the reason.
- Concepts: pattern vs best practice, port and adapter, CQRS (3 terms over two subsections; hexagonal and CQRS get their own `###`).

## Fashion and your own call | Mốt và quyết định của bạn (~170)
- Question: should you follow what is popular?
- Content: trends change for real reasons (new tools, old pain); know them so any exception is deliberate. Output of the process: a topology, a short written decision for the hardest parts (next post covers decisions), and a check that guards the key rule (post 5).
- Visual: SVG `SwaThreeOutputs` (topology, decision note, fitness check).

## Key takeaways (5), ## Review questions (5, each naming its section)

Visual count: 2 demos, 11 SVGs, 1 screenshot, 1 cover plus 1 photo = about 16 in 2,500 words (1 per 155 words; target is 200 to 250, so some SVGs may merge).
Prefix `Swa*`; all demo logic in `src/components/swa-choosing-model.ts` (plain TS, no Astro/React imports). Build-in rules from posts 7-12: EN+VI `aria-label` through sr-only `data-lang` spans; per-render unique svg ids; no hyphens in JS identifiers; later posts plain text only; `description` caps 180 EN, 220 VI.

4. REAL-WORLD CASE (verified 2026-12-02)
- What: Basecamp (37signals), "The Majestic Monolith", David Heinemeier Hansson, Signal v. Noise, 2016-02-29. Argues one integrated application beats splitting into services at their size: about 200 controllers with 900 methods and 190 model classes with 1,473 methods (front end not counted), about 12 programmers plus 7 designers, six platforms (web, iOS, Android, Mac, Windows, email), millions of users and apps they are committed to maintain. Core rule quoted: "Don't distribute your computing!"; a reason given is that one person can understand the whole system. It also admits the shared sign-in service, Basecamp ID, already created some knowledge silos. This is fork 1 answered "one quantum", with reasons, in writing.
- Why it fits: a public, dated rationale from a team that chose on purpose; not used in posts 1-12; ties to forks 1 and 3. Honest limit: an opinion piece, not an ADR; numbers are 2016; not proof the choice suits other teams (the post says the opposite fits large organisations).
- Source opened: https://signalvnoise.com/svn3/the-majestic-monolith/ (the old `m.signalvnoise.com` URL 301-redirects there). Optional second case opened: Nick Craver, "Stack Overflow: The Architecture, 2016 Edition", https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/ (one core Q&A application for all sites, 11 web servers in Feb 2016, 4 SQL servers; text says "I'm saying it works. I'm not saying it's a good idea"). Not planned for the text; usable as one sentence.
- Unverified: current state of Basecamp's architecture; the article's date beyond the page showing it; counts above were summarised by the fetch tool, so recheck against the page before quoting.

5. REAL IMAGES (licence read from the Commons API 2026-12-02; titles only, agents cannot view images, so a human must look before use)
- LANDSCAPE cover (at least 1600 wide, crops to 16:10): `File:South Lynn Harbour junction track bed 12.jpg`, CC BY-SA 4.0, 7360 x 4912 (track junction, the fork metaphor). Check it really shows a branching track; fallbacks `...track bed 13.jpg`, `...7.jpg` (same licence and size). Put a crop-safe subject near the centre.
- Optional photo for the hexagon idea: `File:Western honey bee on a honeycomb.jpg`, CC BY-SA 4.0, 6500 x 4948 (cells are hexagons; only a visual hook, caption must say so).
- Optional plug image for "ports and adapters": `File:Travel adapters and power strips in Montevideo grocery store.jpg`, CC0, 4032 x 3024.
- Basecamp post screenshot via `fetch_real_image.py screenshot`; credit Signal v. Noise.

6. DEMO TEST PLAN (`node --test src/components/swa-choosing-model.test.ts`)
- `recommend(answers)`: `{ quanta: 'one' | 'many', data: 'shared' | 'per-service', comm: 'sync' | 'async', demands: Characteristic[] }` returns `{ style, runnerUp, gives_up: string[], why: string[] }`. Cases: one quantum + cost and simplicity demands returns a modular monolith or layered result; add customizability returns microkernel; many quanta + per-role scale and availability returns microservices; many quanta + elasticity demand for bursts returns space-based; many quanta + reacting to events + responsiveness returns event-driven; one quantum with a shared database but several teams returns service-based. Same answers twice give the same output; no randomness; every result lists at least one thing given up.
- Guard cases: demanding both lowest cost and highest elasticity returns a `conflict` flag naming the pair; `many` quanta with `shared` data adds a warning (the shared database merges quanta, post 6).
- `needsQueue(arrivalsAtOnce, secondsPerItem, timeoutSec)`: 40 items at 0.5 s each with a 5 s timeout returns true (last waits 20 s); 5 items returns false.
- `cqrsAdvice(readsPerSec, writesPerSec, lagBudgetSec)`: ratio below 5 returns `single`; 1000 reads vs 10 writes with a lag budget of 2 s returns `split`; any ratio with lag budget 0 returns `single` with reason "reads must see the write at once".
- Rank order of styles for a given demand set is a pure function (assert exact order for two demand sets).

7. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 19 (`~/.agents/skills/fosa/chapters/ch19-choosing-architecture-style.md`) and ch. 20 (`ch20-architectural-patterns.md`); star values from `style-ratings.md` as facts in own words and own drawing (styles on cost and quanta axes); never the table. Book's ch. 19 discussion questions and the Going, Going, Gone resolution (five quanta, microservices over events, queues as buffer) as seeds, rewritten in new settings.
- Basecamp post above; Cockburn's hexagonal write-up not yet opened (verify the one-line definition before quoting, or leave attribution to the book).
- Internal: posts 6, 8, 9, 10, 11, 12; `event-sourced-order-view`; `backend-layered-architecture`.

8. QUIZ PLAN: 40 questions (8 sets), v2, domain `human` (a person picks the style; no `track: ai`), tracks interview + case (20 case questions per AGENTS.md human rule). Score 5 of 5: breadth (nine styles plus patterns), consequence (the choice is expensive to undo), dependency (posts 16 to 21 build on it), several things to judge, work relevance.
- Figures (8 or more, `src/components/quiz/figures/Saq15*.astro`, own drawings, one per set): a decision flow with one fork answered (which style follows); a topology with a shared database between three services (spot the merged quantum); two queue lengths over time (which needs a buffer); a hexagon with the database drawn inside the core (what is the flaw); a CQRS split with a lag label (which requirement breaks it); orchestrator hub vs peer events for the same workflow (which trade); a style map with one bubble unlabeled (which style); a team-and-platform sketch like Basecamp's (monolith or split).
- Figure `alt`: neutral caption of what is drawn ("Three boxes joined to one cylinder"), never the flaw or answer.
- Book seeds in new settings (a clinic app, a ticket shop, a school timetable): characteristics before domain; quantum decides fork 1; sync by default; async for different flow rates; isomorphism fit and misfit; hexagonal data flaw; CQRS use case; pattern vs best practice; fashion trade-off.
- Balance: with a script, count the correct option as longest per language separately (EN and VI), target at most 9 of 36 single-answer questions each; answer letters spread a to e, report the count per letter; wrong options are real misconceptions with `whyWrong`. At most a quarter on Basecamp or kata facts. No AI in stems.

9. OPEN QUESTIONS FOR KHANG
- Basecamp (opinion piece, 2016) as the case, or Stack Overflow's write-up as the main case (more numbers, less argument)?
- Patterns take about a third of the post (hexagonal, CQRS, one paragraph on orchestration): split it into its own post, or keep it here as proposed?
- Going, Going, Gone as the main thread: post 14 may also use it for microservices; confirm which post owns the full auction diagram.
- Cover must be eyeballed (title-only verification); event sourcing gets only a link, no section.


---
Status 2026-12-02: APPROVED by Khang (case as proposed; other open points follow the recommendation).
