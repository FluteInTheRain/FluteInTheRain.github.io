# Proposal for post 20 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 20 of 21, `arch-intersections-and-laws` (act Practice, book ch. 26 and 27)

Checked first:
- Post 1 (`arch-big-picture`, section "Three laws") already states all three laws, both corollaries of the First Law in plain words, the auction payment example and the design-vs-architecture spectrum demo (`SwaSpectrum`). This post does not restate the laws from zero: it links post 1 once and adds only what post 1 left out: the reuse example of Corollary 1 (abstraction plus low volatility), the Out of Context antipattern, "redo it when the context changes" shown on a timeline, the one-line spectrum test ("an architecture decision is one where each option has significant trade-offs") and the objective arbiter vs evangelist stance.
- Post 2 (`arch-thinking-like-an-architect`) owns weighting by business concern (`SwaThinkingLeastWorst`, "Ask the business", "least worst") and queue vs topic (`SwaThinkingTopicVsQueues`). The book's queue vs topic example in ch. 27 is therefore left out entirely. The weighting demo here is different on purpose: it does not ask the reader to set weights to break a tie; it keeps one recorded decision fixed and moves time forward, so the reader sees the context drift away from the recorded "why" (Corollary 2 plus the Second Law), with one sentence linking post 2.
- Post 14 (`arch-soa-and-microservices`) owns "Reuse is coupling" and domain vs operational coupling (sidecar). This post links post 14 once and adds only the second condition (low volatility) and where shared code sits on a spectrum.
- Post 15 (`arch-choosing-a-style-and-patterns`) defines architecture isomorphism (problem shape vs architecture shape) and picks microservices for Going, Going, Gone and a modular monolith or microkernel for Silicon Sandwiches. Here the business-environment intersection uses the book's "domain-to-architecture isomorphism" (direction of the business vs style) in one paragraph and links post 15 for the word; the kata styles are taken as post 15 left them.
- Post 5 (`arch-fitness-functions-governance`) owns ArchUnit and structure checks; post 9 owns layer rules and closed layers. The implementation section names the tools in one line and links post 5; no rule code repeated.
- Post 13 (`arch-space-based-load-spikes`) owns replicated vs distributed caches, collisions and "memory per unit times units" as a governance note. The memory demo here is a different question (an implementation choice silently defeating a microservices scaling goal); it links post 13 once for "replicated cache" and does not redefine it.
- Post 6 owns the quantum and Going Green's three quanta; post 10/11 own Going Green's assessment plug-ins and service-based design. The systems-integration paragraph links post 6 once.
- Post 19 (teams, this batch) owns team topologies and the architect's role with teams. Here team topology is one paragraph that links post 19 (same batch, may be linked).
- Kata scenes already used: Going, Going, Gone in posts 1, 3, 5, 6, 12, 13, 15, 16, 17; Silicon Sandwiches in 2, 4, 9, 10, 15, 18; Going Green in 1, 6, 10, 11, 19. New scenes here: GGG launch week, where the bid services crash from memory at a load the style was chosen for (book's order-entry worked example moved into the kata with own numbers); SS's layer rule broken "for speed" plus the plan to expand overseas; Going Green's assessment rules shared between kiosk and website, revisited two years later. Not repeated: actors, fast-bid definition, lot-closing spike, payment queue.
- Used cases not reused: GitLab ADR 002, Shopify, Netflix, Segment, Hystrix, Prime Video, Thoughtworks Radar, Amazon/AWS, Unix pipes, Jenkins, Datadog, Slack, China Railway, Pokémon GO, Uber DOMA, Basecamp, Backstage/Spotify ADRs, Cloudflare 2023, Hackney.
- Post 21 plain text only. No programming-language comparisons (the book's ArchUnit family of tools is named per ecosystem in one line at most, never compared).
- No book figure or table reproduced: the intersection checklist table (ch. 26), the shared library vs shared service table (27-1) and the queue vs topic tables (27-2/3) are not redrawn. The post's own factor list for Going Green's decision uses its own factors, wording and layout.

1. FRONT MATTER
- Slug: `arch-intersections-and-laws`
- Title EN: "Intersections and laws: why the right style can still fail"
- Title VI: "Giao điểm và các định luật: vì sao chọn đúng style vẫn có thể hỏng"
- Description EN (160 chars, cap 180): "A style's ratings are only a promise. Code, servers, data, teams and the business decide whether you get them. Then the three laws, tested against twenty posts."
- Description VI (180 chars, cap 220): "Chọn đúng style mới là lời hứa. Code, hạ tầng, dữ liệu, team và hướng đi của doanh nghiệp quyết định lời hứa đó có thành thật hay không. Rồi nhìn lại ba định luật sau hai mươi bài."
- Category `system-design`; tags ["software-architecture", "trade-offs", "infrastructure", "decision-making"]; `cover` = landscape image (section 5, resized to 1600 wide, pre-cropped 16:10).
- `sources`: book (FoSA 2nd ed., ch. 26, 27, authors Mark Richards and Neal Ford), GitHub post-incident analysis (section 4).

2. ANGLE
Going, Going, Gone picked microservices because the style rates top for scalability. In launch week it falls over at a load it was chosen to carry. Nobody made a bad call: the developers added a cache for speed, the platform team packed services onto a fixed set of machines, and each choice was sensible for its own goal. The post answers: why does the right style still fail, and where do you look? A style's ratings are a potential; the code, the servers, the data, the engineering habits, the teams, the systems around it and the direction of the business decide whether you get them. The book calls these the intersections. The real case is a public outage where the database failover did exactly what it was configured to do and the application could not live with the result. Then the three laws, revisited with what twenty posts have shown: reuse needs two conditions, the same question gets a new answer when the context moves, and most choices sit on a spectrum. For first-job developers: after reading, they can walk a design past each intersection and ask the one question each needs.

3. OUTLINE (English about 2,500 words; at most 2 new terms per section; each section has a visual mirrored in VI)

Opening (~180 words)
- Hero: real photo of a large highway interchange from above (section 5): many roads meeting, each built well, the traffic only works if they line up. Kata scene: GGG launch week, assumption inside the sentence ("say the team planned for 150,000 people bidding at once and the bid services fell over at about 100,000"). Architects say "the developers built it wrong", developers say "the servers were too small". TL;DR Callout. Concept: none new.

## A style is a promise | Style chỉ là lời hứa (~250 words)
- Question: if microservices rates top for scalability, why did it not scale?
- Scene: ratings describe what a style can give, not what you get. "Just because an architecture can support high scalability doesn't mean it will" kept as the idea in own words (at most a short quoted phrase). The eight places to check, in plain words, each with one GGG example: the code, the servers and network, the data, how the team builds and ships, how teams are split, the other systems it talks to, company-wide standards, where the business is heading (plus a ninth on generative AI, see the open question).
- Visual: SVG `SwaLawsIntersectionWheel` (the style in the middle, eight roads meeting it; own layout, not the book's table).
- Concepts: intersection, alignment.

## Code that drifts | Code trôi khỏi kiến trúc (~280 words)
- Question: how does code undo an architecture without anyone deciding to?
- Scene: Silicon Sandwiches (post 15's modular monolith) has two rules that make frequent menu and schema changes cheap: only the data module talks to the database, and screens never call it directly. Under deadline the screen code queries the database "just for one report", and a developer merges logic and SQL "so it is easier to test". The next schema change touches every layer. Code must match three things: the qualities the style was picked for, the structure (folders and namespaces mirror the components), and the rules. "That's an implementation detail" is the sentence that lets the drift in. Governance: one line naming ArchUnit-style checks, link post 5 once; link post 9 once for layer rules.
- Visual: SVG `SwaLawsConstraintDrift` (stack with a forbidden arrow from screen to database drawn in `--red`, and the ripple of one schema change).
- Concepts: architectural constraint, structural integrity (folders mirror components).

## When memory runs out | Khi bộ nhớ cạn (~330 words)
- Question: what happens when the code is tuned for one goal and the architecture for another?
- Scene: GGG Bid Capture needs lot details owned by the catalogue service, and calling it on every bid is slow. The developers give every Bid Capture instance a read-only copy of the lot data in memory (replicated cache, link post 13 once). Responsiveness improves, coupling drops: a good decision. Then the crowd grows, autoscaling starts more instances, every instance brings the whole copy, and the fixed set of machines runs out of memory at a load well below the plan. Architecture optimised for scale; implementation for speed. Both right, not aligned. Fix: agree which quality wins at this point (shard the copy, keep only hot lots, or give the platform elastic machines) and write it down. Own numbers, assumptions in the sentence.
- Visual: SVG `SwaLawsTwoGoals` (two arrows from the same box pulling in different directions: "scale out" and "answer fast", with the memory bar under them).
- DEMO 1 `SwaLawsMemoryDemo`: sliders for bidders at once, bidders per instance, cache size per instance; a fixed cluster of machines; switch "full copy in every instance / split the copy across instances / elastic machines". Shows instances, memory used vs available, the bidder count where it falls over, and in "split" mode the extra milliseconds per read. Uses `clusterMemory`, `crashPoint`, `splitCacheCost`.
- Concepts: operational concern (the qualities the system must show while it runs), misalignment (explained in the sentence, not counted again).

## Servers and data | Hạ tầng và dữ liệu (~260 words)
- Question: can the same code be fast in one data centre layout and slow in another?
- Scene: placement decides the result. Spreading services across zones or regions adds network time and can cancel the gain of an in-memory copy; packing pods on one machine is fast but one machine failing takes them all. Data: which database topology (one shared, one per domain, one per service), which kind of store suits the read/write mix (own examples: GGG's bid history is write-heavy, SS's menu is read-heavy; the store type follows the mix, said in prose, no table), and the shape of the data (key-value data forced into tables wastes both). Work with the people who run the platform (one sentence on DevOps).
- Visual: SVG `SwaLawsPlacement` (the same three services drawn twice: in one zone, and split across two regions with the round-trip time marked).
- Concepts: data topology, read/write priority.

## GitHub, 43 seconds | GitHub, 43 giây (~330 words, real case)
- Content: section 4. Visuals: SVG `SwaLawsGithubTimeline` (22:52 UTC link lost, 43 seconds later restored, writes already sent to the West Coast, about 40 minutes of West-only writes, 24 hours 11 minutes degraded; own drawing from the published times) and real photo of server racks (section 5); optional screenshot of the post's header.
- Takeaway: the failover tool "behaved as configured, despite our application tier being unable to support this topology change". Infrastructure and data placement were not aligned with what the applications could tolerate (cross-country round trips). The first fix listed is a configuration change that stops promotion across regions: the same question answered again because the team learned the context. Honest limits: one company's own account; we see the published analysis, not internal design notes.

## Teams, systems and the business | Team, hệ thống và doanh nghiệp (~270 words)
- Question: what else can quietly cancel a good design?
- Scene, one short paragraph each, with a kata each:
  - Engineering practices: microservices assumes automated build, test and release; with manual releases it fails. Time to market depends on maintainability, testability and deployability, all practice-driven; fitness functions can flag drift (link post 5 already given above, so no new link).
  - Team topology: teams split by layer for a style split by domain means every change crosses teams; link post 19.
  - Systems integration (Going Green): the recycler partner's API that only accepts a nightly file, while Going Green wants live status; check availability, scale, contracts and whether each system keeps its own quantum (link post 6).
  - Enterprise: an effective design that ignores company standards gets scrapped as a one-off.
  - Business environment (Silicon Sandwiches): expansion overseas and buying other chains suits a design that can evolve; a cost-cutting year does not suit a costly style. Link post 15 once for isomorphism.
  - (If approved, see open question) generative AI: about 60 words, see section 9.
- DEMO 2 `SwaLawsAlignmentDemo`: pick a kata (all three); each of the eight intersections shows one question and a kata-specific finding; the reader marks it aligned or not; the demo lists which promised qualities are now at risk and why. Uses `auditKata`.
- Concepts: engineering practices, domain-to-architecture isomorphism (only as "where the business is heading", linked to post 15's word).

## Reuse needs two things | Tái sử dụng cần hai điều kiện (~220 words)
- Question: post 14 said reuse is coupling; when is that coupling worth paying?
- Scene: Corollary 1 (if you see no trade-off, you have not found it yet) shown on reuse. Good abstraction is the condition everybody checks; low volatility is the one people miss. Going Green: new phone models arrive constantly, so assessment rules change all the time (fact from post 6). Sharing a date helper or a logging library is cheap; sharing the assessment rules makes every change a coordination meeting. Framework and platform code reuses well; domain code reuses badly. Link post 1 (laws) and post 14 once each.
- Visual: SVG `SwaLawsReuseQuadrant` (two axes, abstraction and volatility; own examples placed: date helper, logging, assessment rules, bid rules).
- Concepts: volatility.

## Same question, new answer | Cùng câu hỏi, đáp án mới (~330 words)
- Question: Going Green decided once how kiosk and website share the assessment rules; does that decision hold two years later?
- Scene: Year 1: one platform, one team, rules change monthly; the team records "shared library" with its reasons (link post 16 once). Year 3: kiosks run on a different platform, rules change weekly, a third channel (a partner shop) wants prices. Nothing in the old analysis was wrong; the weights moved. Counting pluses without weighting them for today is the Out of Context antipattern. Corollary 2: you cannot decide it once. Own factor list (not the book's table): number of platforms, how often the rules change, need for one version live at once, extra time per call, what a network failure stops. Close with the stance: be the person who lays out the trade-offs, not the one who sells a tool, because today's best practice can become tomorrow's antipattern.
- DEMO 3 `SwaLawsDriftDemo`: a recorded decision card (option chosen, factor weights, date); a year slider changes the context; factors that drifted light up; when the weighted winner flips, the card shows "re-run the analysis" with the factors that changed; a toggle shows the unweighted tally (which does not change, so it misses the flip). Uses `weightedScores`, `tallyPluses`, `contextDrift`, `needsReanalysis`.
- Concepts: Out of Context antipattern, objective arbiter.

## Most choices are a range | Hầu hết lựa chọn là một dải (~150 words)
- Question: copy the rules, share a library, or call a service?
- Scene: Third Law on the same example: copy into each service, a shared library, a shared service, a sidecar for operational parts only (link post 14 already given). The test in one sentence: a choice is architectural when every option has a significant cost; if one option costs nothing, it is design. Link post 1's spectrum demo, no new demo.
- Visual: SVG `SwaLawsReuseRange` (a horizontal range with four stops and what each costs, own wording).
- Concepts: none new.

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)

Visual totals: 3 demos, 7 SVG figures (`SwaLawsIntersectionWheel`, `SwaLawsConstraintDrift`, `SwaLawsTwoGoals`, `SwaLawsPlacement`, `SwaLawsGithubTimeline`, `SwaLawsReuseQuadrant`, `SwaLawsReuseRange`), 2 real photos (+1 optional screenshot) = 12 to 13 in about 2,600 words (about 1 per 200-215 words, inside the 200-250 target).
Length: the sections add to about 2,600 words. Where to trim if the draft runs long (agents overshoot to 3,000): merge "Most choices are a range" into "Same question, new answer" as one paragraph plus the figure (-100); cut the enterprise and engineering-practices paragraphs to one sentence each (-80); shorten "A style is a promise" by listing the eight as a figure only (-60).
Prefix `Swa*`; all demo logic in `src/components/demos/swa-laws-model.ts` (plain TS, no Astro/React imports; never reuse another `swa-*-model.ts`; tests in `src/utils/swa-laws-model.test.ts`).
Build-in rules: EN+VI `aria-label` through sr-only `data-lang` spans; unique svg ids per render; no hyphens in JS identifiers; post 21 only as plain text; quiz figure `alt` neutral; description lengths checked against the schema caps; no language comparisons anywhere.

4. REAL-WORLD CASE (verified 2026-12-02, fetched today)
- What: GitHub's "October 21 post-incident analysis", by Jason Warner, GitHub blog, dated October 30, 2018 (page shows "Updated December 19, 2021"). URL (redirect target, 200): https://blog.github.com/news-insights/company-news/oct21-post-incident-analysis/ (original https://github.blog/news-insights/company-news/oct21-post-incident-analysis/ returns 301 to it).
- Facts quoted from the page (exact wording, fetched 2026-12-02):
  - Trigger: "routine maintenance work to replace failing 100G optical equipment" cut the link between the US East Coast network hub and the primary East Coast data centre at 22:52 UTC on October 21; "Connectivity between these locations was restored in 43 seconds".
  - In that window the database failover tool (Orchestrator, "built on top of Raft for consensus") began to "start failing over clusters to direct writes to the US West Coast data center".
  - "Orchestrator's actions behaved as configured, despite our application tier being unable to support this topology change."
  - East Coast applications writing to a West Coast cluster "are currently unable to cope with the additional latency introduced by a cross-country round trip" (part of a longer sentence).
  - The West Coast cluster "had ingested writes from our application tier for nearly 40 minutes", and there were "several seconds of writes that existed in the East Coast cluster that had not been replicated".
  - Result: "degraded service for 24 hours and 11 minutes".
  - First technical follow-up: "Adjust the configuration of Orchestrator to prevent the promotion of database primaries across regional boundaries." Longer term: "serving GitHub traffic from multiple data centers in an active/active/active design", with "the goal of supporting N+1 redundancy at the facility level". Also: "We will take a more proactive stance in testing our assumptions."
- Why it fits: it is the book's infrastructure and data-topology intersection in one real night. Each part did its job (the network was fixed in 43 seconds, the failover tool behaved as configured), but the placement it produced did not match what the applications could tolerate. It also shows Corollary 2: a configuration that looked right was re-decided once the context (cross-region latency) was understood. First-party, dated, specific times. Not used in posts 1-18.
- Honest limits: GitHub's own account; the page does not say why cross-region promotion was allowed in the first place, so the post makes no claim about it; the "about 73 minutes" between start and the restore plan is our arithmetic from published timestamps and should be phrased as such or left out.
- Checked and rejected:
  - Knight Capital, 1 August 2012 (SEC press release 2013-222, fetched 2026-12-02: old code left in a router, new code "incorrectly deployed", more than 4 million orders in 45 minutes, a loss "of more than $460 million"): a strong engineering-practices case, but the source is a regulator's settlement, finance-heavy, and the lesson is deployment hygiene more than architecture alignment. Kept as a possible one-line contrast for the engineering-practices paragraph (open question).
  - HealthCare.gov 2013 (GAO and HHS OIG reports): fits systems integration and enterprise, but the reports are long, political, and need careful attribution of contractor blame; not fetched in full, so not used.
  - Pets.com: the book's own anti-pattern; no first-party source; story is already in the book.
  - Book's order-entry worked example (80,000 users, memory crash): used as the shape of the GGG scene with own numbers, not as a case.
- Unverified: GitHub's internal discussions about the failover setting before the incident; whether the active/active/active work later shipped as described (no later source read).

5. REAL IMAGES (licence read from the Commons API 2026-12-02; titles and descriptions only, agents cannot view images, so a person must look at each before use)
- Cover and hero (landscape): `File:Aerial View of Interchange Between Ontario Highways 401, 403, and 410.jpg`, CC BY 4.0, 6000 x 4000, author Coolcaesar (description: the freeway interchange between Ontario Highways 401, 403 and 410 in Mississauga). Roads built well, useful only where they line up: the intersections metaphor. Resize to 1600 wide, 16:10 crop is safe. Fallbacks: `File:View of interchange from Reunion Tower August 2015 02.jpg` (CC BY-SA 4.0, 6000 x 4000, Michael Barera); `File:Provincial Highway 66 interchange with City Highway 115.jpg` (CC BY 2.0, 5184 x 3456, othree).
- GitHub section: `File:Wikimedia Foundation Servers-8055 35.jpg`, CC BY-SA 3.0, 5184 x 3456, author Victor Grigas (description: Wikimedia Foundation servers). Caption must not imply these are GitHub's machines ("server racks in a data centre"). Alternative for the optical-equipment trigger: `File:Technicians investigating a fault in an optical fiber cable junction box.jpg` (CC BY-SA 3.0, 2448 x 3264, Hyderabaduser) is portrait, so only usable as a small inline figure, not a hero.
- Optional: screenshot of the GitHub post header with `fetch_real_image.py screenshot` (credit the page).
- Rejected: an auction-room photo (post 13 already used one as hero); a road intersection at street level in Oulu (CC0, 3300 x 2202) as cover, weaker as a "many systems meet" picture.

6. DEMO TEST PLAN (`node --test src/utils/swa-laws-model.test.ts`; model in `src/components/demos/swa-laws-model.ts`)
- `instancesNeeded(users, usersPerInstance)`: `ceil(users / usersPerInstance)`; 0 users gives 0; throws a clear error for `usersPerInstance` of 0 or less.
- `clusterMemory({ users, usersPerInstance, appMb, cacheMb, vms, vmMb, mode })`: returns `{ instances, usedMb, capacityMb, fits }`; mode `full` charges `appMb + cacheMb` per instance; mode `split` charges `appMb + cacheMb / instances` (rounded up); mode `elastic` adds machines so `fits` is always true and reports `vmsUsed`. Assert exact: 10 machines of 16,000 MB, app 500 MB, cache 1,500 MB, 1,500 bidders per instance: 120,000 bidders gives 80 instances, 160,000 MB used, fits; 121,500 gives 81 instances and does not fit.
- `crashPoint(...)`: largest bidder count that still fits in `full` mode: `floor(vms * vmMb / (appMb + cacheMb)) * usersPerInstance`; the inputs above give 120,000; monotone: bigger cache lowers it, more machines raise it.
- `splitCacheCost(hitRateLocal, remoteMs)`: extra milliseconds per read when part of the copy lives on another instance: `(1 - hitRateLocal) * remoteMs`; 1 local hit rate gives 0; throws outside 0..1.
- `auditKata(kata, marks)`: `kata` is `ss | gg | ggg`; `marks` maps each of the eight intersection ids to aligned true or false; returns the qualities at risk as stable codes in a fixed order (for example `scalability`, `deployability`, `cost`); all aligned returns an empty list; each intersection has at least one test; unknown kata throws.
- `tallyPluses(options)` and `weightedScores(options, weights)`: tally ignores weights; weighted sums `weight * score` (score in -1, 0, +1); ties return both ids in input order; weights of all zero throw.
- `contextDrift(recorded, current)`: returns the factor ids whose weight changed by at least a threshold (default 2 on a 0-5 scale), in factor order; identical contexts return an empty list.
- `needsReanalysis(recorded, current, options)`: true when the weighted winner differs, or when any drifted factor is in the top two by recorded weight; Going Green year 1 vs year 3 (own weights) returns true and names the flipped winner; year 1 vs year 1 returns false; the unweighted tally is the same in both years (asserted, this is the Out of Context point).
- No randomness, no clock reads; same input gives same output; inputs never mutated.

7. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 26 and 27 (`~/.agents/skills/fosa/chapters/ch26-architectural-intersections.md`, `ch27-laws-revisited.md`; facts only; no table or figure reproduced; short quotes at most a phrase or a sentence, attributed). Discussion questions for ch. 26 (structural alignment techniques, why infrastructure alignment matters, a team topology not aligned, systems integration misalignment, domain/architecture isomorphism, an enterprise example) and ch. 27 (advantages of a shared library and whether to always pick it, Corollary 1, why Corollary 2 means repeating the analysis, why decisions sit on a spectrum) in the appendix, `books/fosa/full_text.txt` about lines 20730-20760, as quiz seeds. Book's generative-AI section read at about lines 19787-19866.
- GitHub "October 21 post-incident analysis" (section 4). SEC press release 2013-222 only if the Knight Capital one-liner is approved: https://www.sec.gov/newsroom/press-releases/2013-222
- Commons images (section 5).
- Internal links: posts 1, 5, 6, 9, 13, 14, 15, 16, 19.

8. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 5 of 5 on the matrix: breadth (about 2,500 words, two chapters), consequence (misalignment causes outages and failed launches), dependency (post 21 builds on it), several things to judge (eight intersections, three laws), work relevance (every developer meets "it worked in the design review").
- Figures (8 or more, `src/components/quiz/figures/Saq20*.astro`, own drawings, one per set): a layer stack with one arrow skipping a layer (which rule is broken, what will a schema change cost); a memory bar per machine with instance blocks (at what load does it overflow); the same services in one zone vs two regions with round-trip numbers (which placement suits a chatty design); a failover timeline with two write windows (what data is at risk); team boxes over service boxes (where does a change cross teams); an abstraction-volatility quadrant with four unnamed dots (which is safe to share); a decision card with year-one and year-three weights (which factor flipped it); a four-stop range of reuse options (where does a given need fall).
- Figure `alt`: neutral caption of what is drawn ("Two columns of boxes joined by arrows, one arrow longer than the rest"), never the flaw or the answer.
- Six shapes: name the cost (the developers' in-memory copy, what does it give up), does it still hold (rules now change weekly: is the shared library still right), what drives the design (which line of a brief changes the data topology), why did it seem right then (cross-region failover before the incident), what is missing (a teammate's design review that checks the style but not the deployment), head to head (library vs service under stated constraints; one zone vs two regions).
- Book seeds moved into new settings (a clinic booking app, a school timetable system, a small online shop): techniques for structural alignment; why infrastructure alignment matters; a team split that fights the style; a systems-integration mismatch; isomorphism with the business direction; an enterprise standard ignored; strengths of a shared library and whether they always win; Corollary 1 and 2; why a spectrum.
- At most a quarter on GitHub or kata facts (about 10 of 40). GitHub facts only as quoted in section 4.
- Generative AI: zero questions, in stems, options or explanations (domain `human`; the validator rejects AI content).
- Anti-bias script (run before reporting): count the longest option per language separately for EN and VI; correct option the longest in at most 9 of 36 single-answer questions in EACH language; answer letters spread across a-e (report count per letter). Wrong options real misconceptions with `whyWrong`; no letter references in explanations; no programming-language comparison.
- Case track: GitHub's night (judge which intersection failed and what the first fix changes) and a day at each kata (a GGG design review that passes the style but not the memory budget; a Going Green decision record from two years ago read against today's context; SS developers proposing to let screens query the database "just this once").

9. OPEN QUESTIONS FOR KHANG
- Generative AI (spec row "Generative AI in architecture work"). The book has two parts: (a) generative AI as a ninth intersection, when a system itself calls a language model: keep it behind an abstraction so one engine can be swapped for another, add guardrails and evaluations, observe results (the book's résumé-anonymising example, Langfuse named); (b) generative AI as an assistant to the architect: good at knowledge, lacks the wisdom for trade-off decisions, a few promising tools named (Thoughtworks Haiven, diagram-to-ArchUnit translation). Options:
  1. Leave it out entirely and say "eight intersections" (cleanest; consistent with post 16, where Khang approved leaving the book's AI caution out).
  2. **Recommended:** keep (a) only, as one short paragraph (about 60 words) at the end of "Teams, systems and the business", sourced to the book's ch. 26 only: a model inside a system is one more part that should be swappable and checked, which is the modularity and fitness-function idea from earlier posts. No demo, no figure, no quiz question, no tool recommendation, no claim about what models can do today. Leave (b) out (it is the same "knowledge, not wisdom" caution already dropped in post 16, it ages fast, and the quiz cannot test it).
  3. A full section with a sourced web case: rejected, because the quiz cannot cover it and it would be the most dated part of the series.
- GitHub October 2018 (first-party, dated, exact quotes) as the case? It shows the infrastructure and data intersections and a re-decided setting, but not the team or business intersections; those stay on the katas.
- Knight Capital as a one-sentence contrast in the engineering-practices paragraph (SEC source), or cut? Recommend cut, to keep one case and stay under length.
- Three demos here; drop `SwaLawsAlignmentDemo` (the eight-intersection checker) if the draft runs long, keeping the memory and drift demos?
- Images need a human look before use (title and description only); the server-rack photo is Wikimedia's, so the caption must not say GitHub.


---
Status 2026-12-02: APPROVED by Khang (GitHub Oct 2018 as proposed; keep the ~60-word generative-AI paragraph (a system calling a model: swappable model, guardrails, evaluation), no demo, figure or quiz question on it; cut Knight Capital; other open points follow the recommendation).
