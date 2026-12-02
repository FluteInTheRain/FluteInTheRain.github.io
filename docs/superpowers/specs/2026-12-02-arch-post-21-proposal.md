# Proposal for post 21 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 21 of 21, `arch-summary` (act Wrap-up, all chapters, all three katas)

Checked first:
- This post re-teaches nothing. Every idea it uses has an owner post. The rule for each section: say the decision for this kata in one or two sentences, link the owning post, and move on. If a paragraph starts explaining *how* a tool works, cut it and link instead. The new material is (a) the three katas put together end to end in one place, (b) what happens to those designs when one condition changes, (c) a real ten-year story told as one timeline, and (d) a one-page cheat sheet.
- Titles and takeaways read for all of posts 1-18 (15 on disk, 16-18 from `feat/arch-posts-16-18` via `git show`). Posts 19 (`arch-teams-negotiation-leadership`, teams and negotiation) and 20 (`arch-intersections-and-laws`, intersections and the three laws revisited) are being proposed at the same time, so this proposal names them by topic only. Links to them are allowed by the batch brief because all three posts ship in one PR. If either slug changes, its links here change with it.
- Decisions already made for each kata in earlier posts (the post must agree with them, not decide again):
  - **Silicon Sandwiches (SS):** noon rush as elasticity, scalability and availability first, customizability handled in design (post 4); five modules `place-order`, `payment`, `kitchen`, `delivery`, `menu` (post 9); domain cut vs technical cut (post 8); nightly report as a pipeline, per-shop promotion rules as plug-ins (post 10); broker only for the "order placed" broadcast (posts 2 and 12); later, five domain services when the team grows to eight (post 11); one quantum, modular monolith or microkernel (post 15); C4 levels 1-3 with the Order API as the level 3 container (post 18).
  - **Going Green (GG):** three clusters (customer-facing; back office; assessment) become the quanta (post 6); device models as microkernel plug-ins (post 10); seven services `Quote`, `Receive`, `Assess`, `Pay`, `Track`, `Recycle`, `Report`, internal side one quantum because of one shared database, split only `Assess` if needed (post 11).
  - **Going, Going, Gone (GGG):** components from actors, `Bid Capture` split from `Auctioneer Capture`, `Bid Tracker` merges the two (post 7); "fast" turned into checks, auctioneer heartbeat, chaos test on one `BidCapture` (post 5); bid as a fact (post 12); space-based only if the last two minutes of lot 88 still break (post 13); several quanta, microservices, queues only where a sender outruns a receiver, 40 payments vs a 5-second timeout (post 15); ADR 12 "two queues", superseded by ADR 19 (post 16); bid store scored 6, unknown relay a 9 (post 17).
- Not repeated: the three laws (post 1 introduces, post 20 revisits); the seven questions and three forks (post 15, linked, not redrawn); the style star ratings (book table, never reproduced; post 15's map stays the only "where styles sit" figure); C4 levels (post 18); risk scoring (post 17).
- Used cases not reused: GitLab ADR 002, Shopify, Netflix, Segment, Hystrix, Prime Video, Thoughtworks Radar, Amazon/AWS, Unix pipes, Jenkins, Datadog, Slack, China Railway, Pokémon GO, Uber DOMA, Basecamp, Backstage/Spotify ADRs, Cloudflare 2023, Hackney. SoundCloud appears in none of posts 1-18 (grepped 2026-12-02).
- Existing demo `SwaPickStyleDemo` (post 15) already ranks styles from answers. This post does not build a second style picker; its demos walk a whole design and change one condition.

1. FRONT MATTER
- Slug: `arch-summary`
- Title EN: "Summary: three systems designed end to end, and a cheat sheet"
- Title VI: "Tổng kết: thiết kế trọn vẹn ba hệ thống, kèm cheat sheet chọn style"
- Description EN (174 chars, under the 180 cap): "Three practice systems designed from brief to diagram with every tool in the series, checked against ten years of SoundCloud, plus a one-page cheat sheet for picking a style."
- Description VI (196 chars, under the 220 cap): "Ba hệ thống luyện tập được thiết kế trọn vẹn, từ đề bài đến sơ đồ, bằng mọi công cụ của series; đối chiếu với mười năm thay đổi kiến trúc ở SoundCloud, kèm một cheat sheet một trang để chọn style."
- Category `system-design`; tags ["software-architecture", "architecture-styles", "trade-offs", "case-study"]; `cover` = landscape image (section 5).
- Sources: the book entry with chapters "Ch. 1-27" (see section 7) plus the five SoundCloud pages.

2. ANGLE
You have read twenty posts, each with one tool. On a real project nobody hands you the tools one at a time: a brief arrives and you have to go from it to a diagram you can defend. This post runs the series' loop (characteristics, quanta, components, style, how parts talk, checks, risks, a written decision and a diagram) once for each kata, end to end, with one link per step to the post that owns it. Then it changes one condition per kata and shows which decisions have to be revisited, because a design is right only for the situation it was made in. SoundCloud's ten public years, from one program to dozens of gateways, show the same loop running in a real company. The post ends with a cheat sheet: the main pain you feel, the style to try first, what you pay for it, and which post to reread. Reader: a first-job developer who has read some or all of the series and wants one page to come back to.

3. OUTLINE (English about 2,500 words; this post adds almost no new terms, so most sections have no `<Concepts>` box; each section has a visual mirrored in VI)

Opening (~180 words)
- Hero: real photo, the Panorama of the City of New York, a whole city as one scale model (section 5). It fits the post's title without a word of explanation: every street at once, but you only understand it because you walked some of them first.
- Hook (paradox from the case, exact quote): SoundCloud's first program "was a good solution for a new product used by several hundreds of thousands of artists"; a few years later the same team "felt we were always patching the system". The design did not get worse. The situation changed. TL;DR Callout: the loop, the three end-to-end designs, the cheat sheet.
- Concepts: none new. One `<Concepts>` box in the intro only if the writer uses "design loop" as a name (plain words: the same steps you repeat whenever the situation changes).

## One loop, nine steps | Một vòng lặp, chín bước (~280 words)
- Question: what did the series actually give you, in the order you use it?
- Scene: the steps as a loop, each with its owner post: 1 find the characteristics (posts 4, 2); 2 find the quanta (post 6); 3 find the components (post 7, with post 3's coupling words); 4 decide the top-level cut and whether to distribute (post 8); 5 pick a style (posts 9-15); 6 decide how parts talk, wait or send (posts 12, 15); 7 add checks (post 5); 8 score risks (post 17); 9 write the decision and draw it (posts 16, 18). Then the arrow back to step 1: the situation changes, and the loop runs again (post 20's "you can't decide once", named by topic). Post 19 sits beside the loop, not on it: who runs the loop, and how you convince others (named by topic).
- Visual: SVG `SwaSummaryLoop` (nine labelled stations on a ring, post numbers small next to each, one red return arrow labelled "the situation changes"). Text-only fallback list for no-JS is the figure itself (static SVG).
- Concepts: none.

## Silicon Sandwiches, end to end | Silicon Sandwiches từ đầu đến cuối (~360 words)
- Question: what does the whole design for the sandwich chain look like when every step is filled in?
- Scene, one line per step with the link: noon rush means elasticity, scalability and availability come first, customizing per shop is a design concern (post 4); one set of needs, so one quantum and one relational database (post 6, post 15); five modules named by job (post 9); domain cut (post 8); modular monolith, with promotion rules as plug-ins inside it (posts 9 and 10); calls wait, except the "order placed" broadcast (posts 12, 15); a build rule that fails a pull request when modules call where they should not, and a noon p95 alert (posts 5, 9); top risks are outside the walls, the payment provider and the map service (post 17); one ADR for "one program, five modules" and C4 levels 1 and 2 (posts 16, 18). One paragraph on what grows later: with eight developers it becomes five domain services over one database (post 11). Say plainly that nothing in the brief asks for more.
- Visual: SVG `SwaSummarySandwichesPlan`, a left-to-right strip of nine small cells, each with the decision in three to five words and the post number; the cells repeat the loop's order so the three kata strips line up with each other.
- DEMO 1 `SwaSummaryKataWalkDemo` (opens here on Silicon Sandwiches, reused in the next two sections by preset): three kata buttons and a step slider 1-9. Each step shows the decision for that kata, one sentence of why, and a link to the owning post. A "compare" toggle shows all three katas for the same step side by side (step 2 makes the point: one quantum, three quanta, several quanta). No-JS fallback: the three static strips.
- Concepts: none.

## Going Green, end to end | Going Green từ đầu đến cuối (~360 words)
- Question: how does a business with three kinds of need end up with seven services and one shared database, and why is that not a contradiction?
- Scene: the three clusters (customer-facing scale and availability; back office security, data integrity and auditability; assessment agility) and why assessment earns its own (new phone models resell for the most) (post 6); seven services by step of the workflow (post 11); the internal services share one database, so the internal side stays one quantum on purpose, with only the customer-facing services run in several copies (post 11); device models as plug-ins so a new phone needs no core change (post 10); how parts talk: calls wait inside, quotes from kiosks are the only traffic that needs to scale out; checks: a rule that `Assess` deploys alone, a fitness function on time from new model to first quote (post 5); risks: the shared database is the place where one change needs the auditors (post 6, post 17); the ADR that names the split candidate (`Assess` per device type) before it is needed (posts 11, 16). Real photo of phones being taken apart and sorted (section 5).
- Visual: SVG `SwaSummaryGreenPlan` (same nine-cell strip as SS), real photo `File:Cellphones being disassembled and sorted for recycling.jpg`.
- Demo: `SwaSummaryKataWalkDemo` preset Going Green.
- Concepts: none.

## Going, Going, Gone, end to end | Going, Going, Gone từ đầu đến cuối (~380 words)
- Question: what does the auction look like when the loop is done, and which step changed the design most?
- Scene: characteristics: the auctioneer's link must never drop, bids must show fast in the closing minutes, elasticity for the rush (posts 1, 4, 5); components from actors, the `Bid Capture` / `Auctioneer Capture` split, `Bid Tracker` merging both (post 7); roles want different things, so several quanta (post 6, post 15); microservices, with bids as events (posts 12, 14, 15); calls wait by default, queues where a sender outruns a receiver, the payment queue from post 15 restated in one sentence, not recomputed; space-based held in reserve for lot 88's last two minutes (post 13); checks: auctioneer heartbeat, closing-minute latency alert, kill one `BidCapture` in a quiet auction first (post 5); risks: bid store 6, unknown relay 9 until someone learns it (post 17); records: ADR 12 two queues, later superseded by ADR 19 (post 16); diagram at level 2 (post 18). Answer to "which step changed it most": step 3, splitting one component by who uses it, because that is what created two quanta.
- Visual: SVG `SwaSummaryAuctionPlan` (nine-cell strip), demo preset Going, Going, Gone.
- Concepts: none.

## Does it still hold? | Thiết kế còn đúng không? (~300 words)
- Question: which of these decisions survive when one fact changes?
- Scene: four changes, one per kata plus one shared, each tied to the decisions it touches: SS opens in three countries with millions of users (scalability moves up; the one-quantum answer is reopened); GG gets a new device model every week instead of every month (only `Assess` and its plug-ins change; the rest holds); GGG runs one auction at a time (the payment queue loses its reason, because 1 payment fits well inside a 5-second timeout); the team triples (module rules matter more; the one-program release train starts to hurt, which is SoundCloud's exact story in the next section). Each changed decision gets a new ADR that supersedes the old one, never an edit (post 16). Link to post 20 by topic for why this never ends.
- Visual: DEMO 2 below; no extra SVG.
- DEMO 2 `SwaSummaryStillHoldsDemo`: pick a kata, pick one change; the nine cells of that kata's strip turn red (revisit), grey (holds) or outlined (holds, but watch); a side list says which ADR would be superseded and which post to reread. No-JS fallback: a short static list of the four changes and what they reopen.
- Concepts: none.

## SoundCloud: ten years of one architecture | SoundCloud: mười năm của một kiến trúc (~430 words, real case)
- Content: section 4. Told as one timeline, each stage mapped to a series post in one clause, never re-explained:
  - One program, right for its time (post 2's "least worst"; post 9's cheap start).
  - Patching stops working; the real reason given later by the person who ran the migration is productivity: 47 days per feature, 11 of them work (posts 19 by topic: teams and process).
  - Stop adding to the old program, build new features outside it, extract when a big refactor is due (no big bang).
  - Do not use the old database as the meeting point (post 6: a shared database merges quanta; post 11: Datadog's bill, linked, not retold).
  - Events from where the state changes (post 12), an internal API instead of a shared code library because of versioning cost (post 14: reuse is coupling).
  - Teams of three to four handed modules with full ownership, which caused "an exodus from the monolith" (post 19 by topic).
  - BFFs from 2013, dozens by 2021, logic duplicated in each; then a middle layer (Value-Added Services), then domain gateways that accept "a certain level of duplication in exchange for autonomy" (post 14's Uber domains, linked once as the echo, not retold).
- Visuals: SVG `SwaSummarySoundCloudTimeline` (from "the first program" with no year, then 2011 to 2021 on one axis using only years the pages state, five stages as labelled bands, post numbers as small tags; no invented service counts, only "dozens of BFFs" in words from the source); real photo of a strangler fig growing around its host tree, caption explains that the "strangler" name for replacing a system piece by piece comes from this tree, and that SoundCloud's 2015 post uses the word ("a system of stranglers").
- Takeaway: every move was a trade-off they named themselves, and every fix brought the next problem (duplication in BFFs). The loop ran at least four times.
- Concepts (2 new terms, the only ones in the post): **Strangler** (replacing an old system piece by piece while it keeps running, routing one feature at a time to the new part); **Backend for frontend, BFF** (a small server per kind of client, such as mobile or web, that shapes the API for that client only).

## The cheat sheet | Cheat sheet một trang (~240 words)
- Question: when you have five minutes before a design meeting, what do you look at?
- Scene: one table-like figure, our own wording, no star ratings: columns "the pain you feel", "try first", "what you pay", "reread". Rows (own phrasing, checked against posts 9-15): small team, unclear future, one set of needs → modular monolith → scaling as one lump → post 9; fixed steps in one direction → pipeline → no back-and-forth → post 10; per-customer rules on a stable core → microkernel → the core must stay still → post 10; a growing team that needs separate deploys on a budget → service-based → one shared database to guard → post 11; things happen and others react → event-driven (broker) → nobody holds the whole flow → post 12; a crowd in minutes on data that fits in memory → space-based → testing and cost → post 13; parts need very different scale or uptime, teams need to ship alone → microservices → cost, no shared transaction → post 14. Under it, three lines: start one step left of where you think you need to be; characteristics pick the style, not the domain (post 15); write the reason down (post 16). Printable: the figure is plain HTML in the page font, so it prints on one A4 page.
- Visual: `SwaSummaryCheatSheet.astro` (HTML grid with the site tokens, links on the post numbers; the one place in the post where links sit inside a figure).
- Concepts: none.

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)
- Takeaways draft: the loop has nine steps and you run it again whenever the situation changes; the same loop gives three very different shapes because the characteristics differ, not the domain; a decision is right for the situation it was made in, so supersede it in writing when that changes; SoundCloud ran the loop at least four times in ten years and each fix created the next problem; start with the cheapest style that carries your top characteristics and move only when a measured pain says so.

Visual totals: 2 demos, 6 on-page figures (loop, three kata strips, SoundCloud timeline, cheat sheet), 3 real photos (hero, phones being sorted, strangler fig) = 11 in about 2,500 words (about 1 per 230 words, inside the 200-250 target). Optional 12th: a screenshot of the SoundCloud 2021 post header (see section 5) if a section runs long and needs a break.
Prefix `Swa*` with `SwaSummary*` names; all demo logic in `src/components/demos/swa-summary-model.ts` (plain TS, no Astro or React imports; never reuse `swa-choosing-model.ts` or any other post's model, even where the data looks similar).
Build-in rules: EN+VI `aria-label` through sr-only `data-lang` spans; unique svg ids per render or idless polygons; no hyphens in JS identifiers; posts 19 and 20 linked only because they ship in the same PR (check the slugs at write time); quiz figure `alt` neutral; description lengths checked against the caps (done above).

Where to trim if the draft runs over (agents have overshot to 3,000): the three kata sections first (each step to one clause, the demo carries the detail), then the SoundCloud timeline (keep the figure, cut the BFF paragraph to two sentences), never the cheat sheet or "Does it still hold?".

4. REAL-WORLD CASE (verified 2026-12-02; every page below fetched today, quotes copied from the fetched text)

What: SoundCloud's service architecture from its first single program to 2021 (dated work spans 2011-2021), told by the company and by the engineer who ran the first migration. Five first-party pages, one story:

- Phil Calçado, "Building Products at SoundCloud — Part I: Dealing with the Monolith", SoundCloud developers blog, 2014-06-11. https://developers.soundcloud.com/blog/building-products-at-soundcloud-part-1-dealing-with-the-monolith
  - The program called Mothership: "Its architecture was a good solution for a new product used by several hundreds of thousands of artists to share their work, collaborate on tracks, and be discovered by the industry."
  - Why change: "we felt we were always patching the system and not resolving the fundamental scalability problem."
  - How: "Big-bang refactoring has bitten us in the past, so the team decided that the best approach to deal with the architecture changes would not be to split the Mothership immediately, but rather to not add anything new to it."
  - Events: "changes in the domain objects result in a message being dispatched to a broker and consumed by whichever microservice finds the message interesting."
  - A shared library of the old data models was rejected because of "the overhead of versioning the component across so many microservices".
- Phil Calçado, "Building Products at SoundCloud — Part II: Breaking the Monolith", 2014-06-12. https://developers.soundcloud.com/blog/building-products-at-soundcloud-part-2-breaking-the-monolith
  - Units chosen by bounded context; user-to-user messages as the first example ("well-contained feature set, highly cohesive, and not too coupled with the rest of the domain").
  - The database: "making it an Integration Database would cause problems", yet "we had the new microservices accessing the Mothership’s database during the transition period", which froze the tables; events could only come from one system, so new services shipped "only the read-path endpoints" until the switch.
  - Result then: "Currently we have only the most coupled part of our domain there".
- Phil Calçado, "How we ended up with microservices", philcalcado.com, 2015-09-08. https://philcalcado.com/2015/09/08/how_we_ended_up_with_microservices.html
  - "the reason we migrated to microservices had to do much more with productivity than pure technical matters."
  - "out of the 47 days spent in engineering, only 11 days are doing actual work."
  - Why one program had made sense: "economies of scope" (deploy tooling, tested under peak load, already scales out).
  - Teams: "at some point I just split the group into teams of 3-4 people each, and semi-randomly gave them responsibility over modules", which led to "an exodus from the monolith"; one team ended up owning the core objects and stayed in "constant firefighting mode".
  - Cost: "As organisations grow, they need to be mindful about the fixed cost of each service."
  - Its own caveat: "This post definitely has a lot of revisionism".
- Jorge Creixell, "Service Architecture at SoundCloud — Part 1: Backends for Frontends", 2021-07-29. https://developers.soundcloud.com/blog/service-architecture-1
  - "SoundCloud pioneered the Backends for Frontends (BFF) architectural pattern back in 2013"; "SoundCloud operates dozens of BFFs"; "Combined, they handle hundreds of millions of requests per hour."
  - "BFFs provide many advantages, but they can also be a source of problems if they’re not part of a broader service architecture that’s able to keep complexity and duplication at bay." Also: "the idea of full autonomy for client developers is just an illusion."
- Bejal Lewis and Marc Tuduri, "Service Architecture at SoundCloud — Part 2: Value-Added Services", 2021-08-20, https://developers.soundcloud.com/blog/service-architecture-2 : three layers named Edge, Value Added and Foundation; "We had to migrate more than 50 playlist-related endpoints from the main BFFs." A shared library was again considered and rejected for version drift.
- Marc Tuduri, Kim Covaci, Bernd Louis and Jorge Creixell, "Service Architecture at SoundCloud — Part 3: Domain Gateways", 2021-09-17, https://developers.soundcloud.com/blog/service-architecture-3 : "The Domain Gateway approach involves a certain level of duplication in exchange for autonomy and increased scalability".

Why it fits: one company, about ten dated years (2011 joining and code-review story to 2021 gateways), every stage told first-hand with the reasons at the time; the stages land on the series' tools in order (cheap start, shared database as hidden glue, events, reuse vs coupling, team ownership, gateways per domain), and the last stage openly trades duplication for autonomy, which is the series' "every choice costs something" in the company's own words. It also gives the post its honest ending: no final architecture, only the next run of the loop.

Honest limits, said in the post: the 2015 account is on the author's personal site and calls itself revisionist; the 2014 and 2021 posts are company blog posts, written by the people who built the system, so they report wins more than failures; there are no numbers for cost or outages; the 2014 posts name programming languages, and the post never repeats them (series rule: no language comparisons). Do not say SoundCloud "invented" BFF; quote "pioneered ... back in 2013" as their claim.

Overlap check (done at the end of drafting, once the parallel proposals were on disk): post 19's case is Google's error budgets (SRE book) and post 20's is GitHub's October 2018 incident analysis. Neither uses SoundCloud, so there is no clash. The team stage here stays one short paragraph that links post 19 by topic.

Checked and rejected:
- DoorDash, "Future-proofing: How DoorDash Transitioned from a Code Monolith to a Microservice Architecture" (2020-12-02): a good food-delivery parallel to Silicon Sandwiches, but the site returned HTTP 403 to WebFetch and curl today, so no wording could be read and quoted; the follow-ups also centre on a rewrite in a different language.
- Khan Academy's move from one program to services (2019-2021): first-party and multi-year, but the story is told as a change of programming language, which the series does not compare. Not fetched for that reason.
- Airbnb's monolith to services talk (QCon, hosted by InfoQ): the transcript is on a third-party host, and its "macro services" ending repeats post 14's Uber domains.
- Stack Overflow's architecture posts by Nick Craver (2016): first-party and well written, but a snapshot of a design that stayed one program, not a story of change over years. Could be one sentence in the cheat sheet section as "staying put is a choice too"; not proposed by default.

Unverified (keep out of the post): SoundCloud's architecture after September 2021; the 2008 founding year as an architecture fact (the pages give 2011-2013 dates for the work; the timeline starts at "the first program" without a year, or uses 2012 for "Next" and 2013 for BFFs, which the pages state).

5. REAL IMAGES (licence read from the Commons API 2026-12-02; titles and descriptions only, agents cannot view images, so a person must look at each before use)
- Cover and hero (landscape): `File:Wiki Worlds Fair 2022 in musem 1 jeh.jpg`, CC BY 4.0, 4608 x 3072, Jim.henderson (description: a visit to the "Panorama" at the Queens Museum, 13 Aug 2022). 3:2, so the 16:10 hero crop is safe. Fallback: `File:Panorama of New York City.jpg`, CC BY-SA 3.0, 4000 x 3000, OptimumPx ("The Panorama of New York City located at the Queens Museum of Art"); a 4:3 image needs a pre-crop to landscape. A person must check the first one actually shows the model, not visitors.
- Going Green section: `File:Cellphones being disassembled and sorted for recycling.jpg`, CC BY-SA 3.0, 3264 x 2448, victorgrigas.
- SoundCloud section: `File:Ficus aurea (Florida strangler fig) (Sanibel Island, Florida, USA) 13 (24973339624).jpg`, CC BY 2.0, 4000 x 3000, James St. John (landscape).
- Optional screenshot: header and BFF overview of the 2021 Part 1 post, captured with `fetch_real_image.py screenshot`, credited to SoundCloud, linked to the post. Company diagram, so only as a screenshot with attribution, never redrawn.
- Rejected: `File:SoundCloud Global Meetup Day Córdoba Argentina, Emilio Caraffa Museum.jpg` (800 px wide, too small); any SoundCloud logo (trademark).

6. DEMO TEST PLAN (`node --test src/utils/swa-summary-model.test.ts`, model at `src/components/demos/swa-summary-model.ts`)
- `LOOP_STEPS`: exactly 9 steps in a fixed order, each with an `id`, an owner post number and an owner slug; every post number is between 1 and 20 and every slug appears in `src/data/series.ts` (read the file as text and search for the slug string, because `series.ts` imports images and cannot be imported under `node --test`).
- `KATA_PLANS` (`sandwiches`, `green`, `auction`): every kata has a decision for every step (no gaps, no extras); every decision has `{ en, vi }` text and an owner post; the quanta step says one for `sandwiches`, three clusters for `green` and several for `auction` (asserted, so the strips cannot drift from posts 6 and 15).
- `walk(kata, step)`: returns that cell; step 0 or 10 throws a clear error; `compare(step)` returns three cells in kata order.
- `CHANGES` and `affected(kata, changeId)`: each decision lists the facts it depends on; `affected` returns the decisions to revisit, including indirect ones (if the quanta decision is reopened, the style and communication decisions are too). Asserts: `auction` + "one auction at a time" reopens the payment queue and nothing upstream of it; `green` + "a new model every week" touches only the assessment cells; `sandwiches` + "three countries, millions of users" reopens characteristics, quanta and style; an unknown change id throws.
- `supersedes(kata, changeId)`: returns the ADR numbers to be superseded for the auction (ADR 12 for a change that touches the queues, matching post 16); empty list when nothing is affected.
- `needsQueue(arrivals, secondsPerItem, timeoutSec)` restated locally with post 15's numbers: 40 payments at 0.5 s each with a 5 s timeout needs a queue; 1 payment does not. (Own function in this model file, not imported from `swa-choosing-model.ts`.)
- Dependency graph has no cycles (test walks it). No randomness; same input gives same output.

7. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., Mark Richards and Neal Ford, all chapters as background; the chapters the post leans on directly: ch. 4-5 (characteristics), 7 (quantum), 8 (components), 9 (foundations), 19 (choosing a style), 21 (decisions), 22 (risk), 23 (diagramming), 27 (laws revisited). Book skill `~/.agents/skills/fosa/` (`cheatsheet.md`, chapter files) for checking only. The cheat sheet uses our own wording and no star values. Kata text paraphrased, never copied.
- Discussion questions from the appendix (`books/fosa/full_text.txt`, gitignored) for ch. 19, 21 and 27 as quiz seeds, rewritten.
- SoundCloud pages above (five URLs). Internal: posts 1-18 by link, posts 19-20 by topic.

8. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case.
Sizing by the 5 criteria: breadth yes (about 2,500 words and it spans the whole series); consequence yes (the post is about whole-system choices); dependency no (nothing builds on post 21, it is the end of the "interview" reading path); several things to judge yes (nine steps, three katas, changes); work relevance yes (end-to-end design is the interview and day-one task). 4 of 5 → 40. The cumulative-review argument adds to it: the series has no other place that tests the steps together, and the "Quick review before an interview" path ends here. A 20 would leave about two questions per act, which is too thin to review 20 posts.
- Rule for a summary quiz: test the joins between posts, not each post again. Most questions move a decision from one step to the next ("given this quantum answer, which style family is ruled out", "this risk score is 9, what goes in the ADR") or change one fact ("does it still hold"). At most about a quarter on this post's own examples (the three strips, SoundCloud facts).
- Sets (each mixes at least four of the six shapes):
  1. The loop and its order (what comes before a style; what a skipped step costs).
  2. Characteristics into quanta (from a new brief, find the clusters; a shared database merging two parts).
  3. Components into style (a component split by user creates a quantum; one quantum and the cheap family).
  4. How parts talk (wait or send; a queue that has lost its reason).
  5. Checks and risks together (turning a risk score into a fitness function).
  6. Decisions and diagrams (what the ADR must say; which zoom level for which reader; superseding).
  7. Does it still hold? (one changed fact per question, all three katas plus new settings: a clinic booking app, a school timetable system, a small online shop).
  8. SoundCloud and the cheat sheet (why one program was right then; the cost of the shared database during the move; duplication traded for autonomy; picking a first style from a pain).
- Figures (8 or more, `src/components/quiz/figures/Saq21*.astro`, own drawings, at least one per set): a loop with one station missing (which); a three-cluster sketch with one shared database under two of them (how many quanta); a component map where one box serves two very different users (what to do); a timeline of payments against a timeout (queue or not); a small risk table with one 9 (what next); a C4-style sketch at the wrong zoom for its stated reader; a nine-cell strip with one cell changed (what else must be revisited); a three-layer edge / middle / foundation sketch with logic duplicated in the top layer (what is the cost).
- Figure `alt`: neutral caption of what is drawn ("A ring of nine labelled stations with one empty slot"), never the flaw or the answer.
- Anti-bias script (run before reporting): count the longest option per language separately for EN and VI; correct option the longest in at most 9 of 36 single-answer questions in EACH language; answer letters spread across a-e (report count per letter). Wrong options real misconceptions with `whyWrong`; no letter references in explanations; no AI in stems or options; `reread.anchor` must be a real heading slug of this post, and when a question really tests an earlier post, `explain` links that post.
- Case track: SoundCloud stages, and three working days: a teammate's end-to-end plan for a new kata-like brief with one step missing; an ADR that says what but not why; a change request that silently invalidates an old decision.

9. OPEN QUESTIONS FOR KHANG
1. SoundCloud (five first-party pages, 2014-2021, honest limits named) as the case? It is a story of change over years, which the spec asked for; the alternative with the closest fit to Silicon Sandwiches, DoorDash, could not be fetched today.
2. SoundCloud's team stage (pairs, then teams of 3-4 given modules) touches post 19's topic. Keep it as one paragraph here with a link to post 19, or cut it to a single sentence? Recommendation: one paragraph, because the team change is what actually emptied the monolith. (Posts 19 and 20 use other cases, Google SRE and GitHub 2018, so the case itself does not clash.)
3. Quiz at 40 (4 of 5 criteria plus the cumulative-review argument), or 20 as a lighter wrap-up? Recommendation: 40.
4. Two demos (kata walk, does it still hold) and no style picker, because post 15 already has one. Agree?
5. The cheat sheet is a one-page figure with our own wording and no ratings. Do you also want a printable PDF later, or is printing the page enough?
6. Links to posts 19 and 20 inside this post: fine as real links since all three ship in one PR, or keep them plain text until 19 and 20 are merged?
7. Images need a human look before use (title and description only); the hero especially, to make sure the city model is in frame.


---
Status 2026-12-02: APPROVED by Khang (SoundCloud as proposed; team stage one paragraph linking post 19; two demos, no second style picker; quiz 40 questions; posts 19-21 link each other with real links (they ship together); other open points follow the recommendation).
