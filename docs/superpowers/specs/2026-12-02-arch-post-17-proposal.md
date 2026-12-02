# Proposal for post 17 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 17 of 21, `arch-risk-matrix-and-risk-storming` (act Practice, book ch. 22)

Checked first:
- Post 5 (fitness functions) owns "turn a vague word into a measurement", the auctioneer heartbeat and chaos checks. This post uses fitness functions in one sentence only: a continuous measurement is what makes a risk's direction (getting worse, improving, steady) trustworthy. No heartbeat, no chaos-testing, no paths count repeated.
- Post 4 owns "critical characteristics" (how to pick the few that matter); here they are only the rows of a risk grid, linked once. Post 6 owns components; here the columns are domains and the post says why services are too fine for this.
- Post 16 (ADRs, being proposed in parallel, `arch-decisions-and-adrs`): this post links to it once, in plain words, for "write the accepted risk and its cost in the decision's consequences". It does not explain ADRs again.
- Going, Going, Gone already used: post 1 (brief), 3 (components, actors), 5 (what "fast" means, auctioneer connection), 6 (quantum), 12 (a bid is a fact), 13 (last two minutes of a lot, database as the narrow part). New scene here: three weeks before the first big sale, a team sits down to ask "what could go wrong with this design?". Component names (`BidCapture`, `BidTracker`, `AuctionSession`, `Payment`, the video streamers) come from post 3 and are only reused as labels. Not repeated: actors, fast-bid definition, bid-as-fact, funnel, caches.
- Used cases not reused: GitLab ADR 002, Shopify, Netflix, Segment, Hystrix, Prime Video, Thoughtworks Radar, Amazon, Unix pipes, Jenkins, Datadog, Slack, China Railway, Pokémon GO, Uber DOMA, Basecamp. Cloudflare checked by grep: not in posts 1-12 nor in post 13 (branch `feat/arch-posts-13-15`).
- Posts 18-21 plain text only. Post 16 may be a link only if it is already published when this is written; otherwise plain text.
- Book numbers (the $50,000 and $16,000 clustering example, the nurse-hotline kata, the Redis/ELB sticky-note example) are not reused; own numbers and own scene. The book's 1-2 low / 3-4 medium / 6-9 high bands are rules, described in words.

1. FRONT MATTER
- Slug: `arch-risk-matrix-and-risk-storming`
- Title EN: "Risk storming: score the risks before production does"
- Title VI: "Risk storming: chấm điểm rủi ro trước khi production làm thay"
- Description EN (about 160 chars): "Turn \"this feels risky\" into a score. Fill in a risk matrix, then see why a team rating alone first finds the risks one architect misses." (check 180 cap with a script)
- Description VI: "Biến câu \"cảm giác rủi ro lắm\" thành điểm số. Tự điền risk matrix, rồi xem vì sao cả team chấm điểm riêng trước lại tìm ra những rủi ro mà một kiến trúc sư bỏ sót." (check 220 cap)
- Category `system-design`; tags ["software-architecture", "risk-assessment", "risk-storming", "reliability"]; `cover` = landscape image (section 5), at least 1600px wide.

2. ANGLE
Going, Going, Gone, three weeks before the first big sale: the architect says "the bid path feels risky", and nobody can tell what to fix first or whether the person next to them means the same thing. The post gives two tools. First, the risk matrix: rate impact and likelihood from 1 to 3, multiply, read the band (the reader fills one in). Second, risk storming: a team rates alone, then compares, then fixes, and why that order finds risks one person cannot see. Then a real outage where a team believed a design was highly available but had never tested the loss of one whole site. Scores are opinions made comparable, not facts; the value is in the argument they start. Rules told as plain ideas: if you do not know how likely, call it 3; a technology nobody understands scores 9; rate one dimension per session; the fix costs money, so bring the person who decides.

3. OUTLINE (English about 2,500 words; at most 2 new terms per section; each section has a visual mirrored in VI)

Opening (~200 words)
- Hero: real photo of sticky notes on a whiteboard (section 5). Kata: "three weeks to the first big sale; the diagram looks fine; someone says 'the bid path feels risky'". Question for the reader: risky how much, compared with what? TL;DR Callout.
- Concepts: risk (a bad thing that might happen, and how bad).

## "Risky" is not a number | "Rủi ro" chưa phải là con số (~300 words)
- Question: how do two people compare a gut feeling?
- Scene: two ratings per risk, impact (how bad if it happens) and likelihood (how likely), each low, medium or high, scored 1, 2, 3 and multiplied. Own Going, Going, Gone items: the single place that stores bids (impact 3, likelihood 2, score 6), the video provider (3 x 1), the receipt email (1 x 2). Bands in words: 1-2 low, 3-4 medium, 6-9 high; shading plus a pattern so it works in grayscale. Rule: if you cannot say how likely, rate 3 until you find out.
- Visual: SVG `SwaRiskGrid` (3 x 3 grid, bands shaded and patterned, own items placed).
- DEMO 1 `SwaRiskMatrixDemo`: five Going, Going, Gone risks with impact and likelihood selectors; shows score, band and a ranked list; a switch "I do not know the likelihood" forces 3 (uses `riskScore`, `riskBand`, `likelihoodOrDefault`).
- Concepts: impact, likelihood (score as their product is explained in the sentence, not a third term).

## Rows and columns that matter | Hàng và cột đáng chấm (~330 words)
- Question: how do many single scores become one picture a team can act on?
- Scene: a risk assessment is a table. Rows are the few qualities that matter most for this system (availability, elasticity, security; linked once to post 4), columns are domains (bidding, live video, payment), not services, because risks hide in how services talk to each other. Each cell holds a score; row and column totals show where risk piles up. Two reading aids: filter (show only 6 and above, so stakeholders see the few that matter) and direction (up, down, flat arrow from continuous measurements; one sentence linking post 5). A key must be on the page.
- Visual: SVG `SwaAssessmentGrid` (3 x 3 with totals, one column hot).
- DEMO 2 `SwaAssessmentDemo`: click cells to change scores, toggle "show only high", flip a direction arrow; row and column totals update (uses `assessmentTotals`, `filterHigh`, `trend`).
- Concepts: risk assessment, direction (trend).

## Rate alone, then together | Chấm một mình, rồi cùng bàn (~400 words)
- Question: why not just put everyone in a room and talk?
- Scene: risk storming in three steps. (1) Alone: each person writes a score on a green, yellow or red note for each area of the diagram. (2) Together: stick notes on a big diagram; skip where all agree; talk where they differ. (3) Fix: change the design to cut the risk. Why alone first: the first voice becomes the group's number. Scene: five people rate the live-bid stream; four say 3, one developer says 9 because she has watched a similar stream fall over. Group-first, the 9 never gets said; alone-first it lands on the wall and gets discussed. Who comes: architects plus senior developers and tech leads, because they know how the parts really behave.
- Visual: SVG `SwaStormPhases` (three steps as a row with who does what), real photo of sticky notes (section 5).
- DEMO 3 `SwaStormDemo`: five raters per area; toggle "group first (loudest voice sets the number)" vs "alone first"; shows which areas are skipped as agreed, which are discussed, and which are a lone high flag (uses `consensus`, `groupFirstResult`, `loneHighFlags`). The model states its assumption in the sentence ("say the first speaker's number becomes everyone's"), no disclaimer label.
- Concepts: risk storming, consensus.

## One question per session, and "what is that?" | Một câu hỏi mỗi buổi (~250 words)
- Question: what goes wrong when the session tries to cover everything?
- Scene: rate one quality or one domain at a time; mixing availability and security on one wall makes people unsure what a number means. Own scene: a junior developer rates the relay that carries the auctioneer's feed 9 and then asks "what is a relay?". Rule: if a participant does not know a technology, that area is a 9 on the spot, because nobody can judge what they do not understand; the answer is to swap the technology or train the team. Not knowing is data, not embarrassment.
- Visual: SVG `SwaOneDimension` (three separate walls, one quality each, vs one cluttered wall).
- Concepts: unknown-technology rule.

## From a score to a fix | Từ điểm số đến cách sửa (~300 words)
- Question: the wall is full of red; who pays for the fix?
- Scene: mitigation costs money, so the person who decides must be in the room. Own numbers stated in the sentence: say splitting the bid store into a cluster costs far more than splitting by domain; offer the cheaper option when the first price is refused. A vendor's published uptime promise can retire an external risk: compute the allowed downtime per year (99.9% is about 8.8 hours; 99.99% about 53 minutes) and ask if you can live with it. Accepted risks are written down with their cost (one plain sentence pointing to post 16's decision notes).
- Visual: SVG `SwaMitigationCost` (score before and after with price for two options).
- Concepts: mitigation.

## Cloudflare: three sites, one untested | Cloudflare: ba site, một cái chưa từng thử (~380 words, real case)
- Content: section 4. Visuals: SVG `SwaCloudflareDesign` (what the design promised: three sites, any one can go; what the dependency map showed: two services lived only in one site; schematic, no invented counts beyond the source), real photo of a bank of backup batteries (section 5), optional screenshot of the postmortem heading.
- Takeaway in the post's own terms: the likelihood was rated by the design on paper ("three sites"), not by the test nobody had run. An unknown dependency is a 9 until someone checks. A risk-storming session with the developers who run Kafka and the analytics store would have asked "what runs only in this building?". Honest limit: the postmortem is Cloudflare's own account; it does not say whether a risk review took place, so the post says "this is how the matrix would have framed it", never "they skipped a review".

## Keep doing it | Làm đều đặn (~270 words)
- Question: when do you run it, and when is it too much?
- Rule: run it after a big feature and at the end of an iteration, more often when the design changes fast. The same two ratings work on a work item: impact is what it costs if it does not finish this iteration; likelihood is the chance it will not finish. Anti-patterns: one architect scoring alone, scoring services instead of domains, putting the full grid in front of executives, treating scores as facts. Cover what to bring: the diagram (post 18 on diagrams, plain text only), the one quality, the invite list.
- Visual: SVG `SwaRiskCadence` (a timeline of releases with one short session after each and the score of one area moving).

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)

Visual totals: 3 demos, 7 SVG figures, 3 real photos = 13 in about 2,500 words (about 1 per 190 words, inside or just above the 200-250 target; drop `SwaRiskCadence` first if the post runs long).
Prefix `Swa*`; all demo logic in `src/components/demos/swa-risk-model.ts` (plain TS, no Astro/React imports; never reuse `swa-demo-model.ts` or another post's model).
Build-in rules: EN+VI `aria-label` through sr-only `data-lang` spans; unique svg ids per render; no hyphens in JS identifiers; later posts only as plain text; quiz figure `alt` neutral; description lengths checked against the schema caps (EN 180, VI 220); no section or mention comparing programming languages; Vietnamese written from the meaning ("risk storming" kept in English, "luồng xử lý chính" style natural wording).

4. REAL-WORLD CASE (verified 2026-12-02)
- What: Cloudflare's control plane and analytics outage of 2 to 4 November 2023. Source: Cloudflare blog, "Post Mortem on Cloudflare Control Plane and Analytics Outage", by Matthew Prince, published 2023-11-04 (JSON-LD `datePublished` 2023-11-04T06:18:55Z). Facts reported by the page:
  - Power: Portland General Electric did unplanned maintenance on a feed to PDX-04, a Flexential data center Cloudflare leases (it hosts its largest analytics cluster and "more than a third of the machines" of the high-availability cluster); Flexential started generators and did not tell Cloudflare; about 11:40 UTC a ground fault on a PGE transformer took the utility feed and all generators; UPS batteries, expected to last about 10 minutes, began failing after about 4 minutes by Cloudflare's own equipment; all customers in the facility lost power between 11:44 and 12:01 UTC.
  - The design: control plane and analytics ran mainly in three Hillsboro, Oregon data centers, designed to run active-active and to keep working if one went offline; implementation began about four years earlier; some newer services had not been moved into the cluster yet.
  - The gap: Kafka and ClickHouse (processing logs and powering analytics) "were only available in PDX-04", yet services in the high-availability cluster depended on them; Cloudflare had tested taking each of the other two facilities offline and the high-availability part of PDX-04, but "we had never tested fully taking the entire PDX-04 facility offline"; Cloudflare was "far too lax about requiring new products and their associated databases to integrate with the high availability" cluster; the post opens with "this never should have happened".
  - Duration: from 11:44 UTC on 2 November to 04:25 UTC on 4 November, all services fully restored; a small part of the control plane failed over to European disaster recovery sites at 13:40, stable by 17:57; some analytics datasets not replicated to the EU have gaps and log-push customers did not receive logs for most of the event.
  - Remediation (Cloudflare calls it "Code Orange"): remove core data center dependencies from control plane configuration, require general-availability products to use the high-availability cluster and have a tested disaster-recovery plan, expand chaos testing to include full removal of each core facility, audit core data centers and re-audit them periodically.
- Why it fits: a first-party account of a risk that a "clustered, so unlikely" rating would have scored low, and that hid a dependency nobody had listed; maps to the book's ELB example (clustering makes failure unlikely) and the unknown-technology rule, with all facts and scenes our own. Not used in posts 1-15.
- Quote budget: only the three short quotes above, attributed, inside quotation marks. Everything else paraphrased.
- Source opened (fetched twice 2026-12-02, key sentences re-verbatim-checked): https://blog.cloudflare.com/post-mortem-on-cloudflare-control-plane-and-analytics-outage/
- Checked and rejected:
  - AWS S3 us-east-1 summary (2017-02-28): strong first-party account of a never-exercised restart, but it is Amazon (already used for Prime Video) and the post budget should not lean on one vendor twice. Kept as a reserve option, not fetched today.
  - CrowdStrike root cause analysis (July 2024): the content-update risk is a good "under-rated" story, but the URL I tried (`https://www.crowdstrike.com/en-us/blog/falcon-content-update-remediation-and-guidance-hub/`) returned HTTP 404 today, and I could not open a first-party RCA to verify facts. Not used.
  - GitLab.com 2017 database incident: untested backups fit the unknown-likelihood rule perfectly, but GitLab is already in post 7 (ADR 002) and was not re-fetched.
  - Atlassian Team Playbook "pre-mortem" play: first-party description of the practice, but generic (no incident, no numbers); not fetched, kept as optional extra reading only if Khang wants a "how a company runs it" link.
  - Third-party summaries of outages (blog roundups, news write-ups): rejected on principle; only company-written pages count.
- Unverified: whether Cloudflare ran a risk review of the control plane before the outage (the page does not say); any figure after 2023-11-04; the cause of the breakers faulting (Cloudflare states it did not confirm Flexential's details).

5. REAL IMAGES (licence read from the Commons API 2026-12-02; titles and descriptions only, agents cannot view images, so a person must look at each before use)
- Cover and hero (landscape): `File:Sticky Notes on a Whiteboard at a Climate Change Training for Joshua Tree Interpretive Rangers (16520442071).jpg`, public domain (NPS, credit Kurt Moses via Joshua Tree National Park on Flickr), 3568 x 2375. Crop 16:10 is safe at this size.
- Second photo in the risk-storming section: `File:Brainstorming Customer Feedback (1).jpg`, CC BY-SA 4.0, 2016 x 1512, credit Steveonmz (description: brainstorming customer feedback using sticky notes). Fallback: `File:Stickies to brainstorm Edit.2014..jpg`, CC BY-SA 3.0, 3264 x 2448.
- Case section: `File:Datacenter Backup Batteries.jpg`, CC BY 3.0, 2124 x 2118 (square, so inline only, not a cover), credit Jelson25 (description: a bank of batteries in a large datacenter used to provide emergency power until diesel generators can be started). Caption says it is a typical battery bank, not Cloudflare's or Flexential's. Fallback: `File:Server room backup power generator - IMG 0451.jpg`, CC BY 2.0, 1600 x 1200.
- Everything else (grids, phases, dependency map, cadence) is drawn on the page.

6. DEMO TEST PLAN (model `src/components/demos/swa-risk-model.ts`, tests `src/utils/swa-risk-model.test.ts`, run `node --test src/utils/swa-risk-model.test.ts`)
- `riskScore(impact, likelihood)`: product of two integers each 1 to 3; assert all nine pairs (1,1 gives 1; 2,3 gives 6; 3,3 gives 9); anything outside 1 to 3, non-integer or NaN throws a clear error (no silent clamping).
- `riskBand(score)`: 1 and 2 low; 3 and 4 medium; 6, 9 high; 5, 7, 8 (cannot be a product) and out-of-range throw.
- `likelihoodOrDefault(value)`: undefined or the word unknown returns 3; a valid number passes through; an invalid number throws.
- `unknownTechScore(knowsTech)`: false returns 9; true returns null (caller rates normally); a non-boolean throws.
- `assessmentTotals(grid)`: row sums and column sums of a 3 x 3 grid; maximum cell and its position; a ragged grid or a cell outside 1 to 9 throws; the sum of row totals equals the sum of column totals (property check on fixed inputs).
- `filterHigh(grid)`: cells below 6 become null, cells 6 and above kept; original grid not mutated; an all-low grid returns all null.
- `trend(previous, now)`: now greater is worse, lower is better, equal is steady; null previous returns steady-unknown (a fourth value `none`), never a guess.
- `consensus(scores)`: all equal returns `skip`; any spread returns `discuss`; one score at 6 or more while all others are 3 or below returns `loneHighFlag` (keeps the 9 that would be lost); fewer than two raters throws.
- `groupFirstResult(scores, order)`: returns the first speaker's score for everyone; assert that in the demo scene (four 3s and one 9) group-first with a 3 first yields no discussion and no flag, alone-first yields `loneHighFlag`.
- `downtimePerYear(availabilityPercent)`: minutes per year on a 365-day year; 99.9 gives 525.6 minutes (about 8.8 hours); 99.99 gives 52.56 minutes (assert exact with a tolerance of 0.01); 100 gives 0; below 0 or above 100 throws. (The 8.77-hour figure with a 365.25-day year is not used; own convention stated in the post.)
- `cheapestFix(options, budget)`: each option has a cost and a resulting score; returns the cheapest option whose resulting band is medium or low and cost is within budget; null when none qualifies; ties return the first in input order; negative cost throws.
- No randomness; same input gives same output; first render of every demo is deterministic.

7. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 22 (`~/.agents/skills/fosa/chapters/ch22-analyzing-architecture-risk.md`; matrix, assessment, risk storming phases, unknown-technology rule, mitigation as negotiation, user-story variant; described in words, own numbers and scenes). Discussion questions for ch. 22 (appendix, `books/fosa/full_text.txt`, lines 20681 to 20692) as quiz seeds. Kata: Going, Going, Gone (borrowed).
- Cloudflare blog post above (first-party postmortem). Internal: posts 3, 4, 5, 6, 16 (link only if published).
- Frontmatter `sources`: book entry (`chapters: "Ch. 22"`) plus the Cloudflare URL; photos credited in `<Figure>` with `sourceTitle` and `sourceUrl`.

8. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 4 of 5 on the matrix (breadth ~2,500 words, consequence, several things to judge, work relevance; dependency is weaker than posts 3 or 14, but the series goes on to use risk in later posts).
- Figures (8 or more, `src/components/quiz/figures/Saq17*.astro`, own drawings, one per set; the `alt` is a neutral caption):
  - a 3 x 3 grid with four dots (read the score and band of the highest: alt "A three by three grid with four dots at different positions");
  - an assessment table with one column of dark cells and row totals (where is risk piling up: alt "A table of nine shaded cells with totals on the right and below");
  - a wall of colored notes where one area has four green and one red (what to do next: alt "A diagram of five boxes with colored notes beside each");
  - a session timeline with notes written in a group vs alone (which step is wrong: alt "Three steps in a row with names under each");
  - a before/after design with two price tags (which option fits the budget: alt "Two versions of the same diagram with a price label on each");
  - a diagram of three sites with arrows where two small boxes sit in one site (which dependency was missed: alt "Three large boxes with small boxes inside and arrows between them");
  - an assessment with arrows beside scores (read the direction: alt "A grid of numbers with small arrows next to some of them");
  - a one-wall-many-qualities diagram (what is wrong with the session: alt "One diagram with notes of four different labels").
- Book seeds moved into new settings (a clinic booking app, a concert ticket shop, a stock-trading screen, a school timetable system): the two axes; the three steps; why collaborate; why individual first; what to do when three rate 6 and one rates 3; what score for unknown technology; who to invite; what to show a non-technical sponsor; why domains not services; what to do when the first fix price is refused.
- Question shapes: name the cost (what filtering hides); does it still hold (the team grows or a new feature ships: is the old score still good?); what drives the design (which quality should be the rows); why did it seem right then (why "three sites" felt safe); what's missing (a teammate's assessment with services as columns, no key, no direction); head to head (two mitigation options under a budget).
- Anti-bias script (run before reporting): count the longest option per language separately for EN and VI; correct option the longest in at most 9 of 36 single-answer questions in EACH language; answer letters spread across a-e (report count per letter). Wrong options real misconceptions with `whyWrong`; no letter references in explanations; no AI in stems or options; at most a quarter on Cloudflare or Going, Going, Gone facts.
- Case track: the Cloudflare outage read as a risk-matrix problem, and a working day at the auction (a teammate's assessment that rates services, rates with group-first, or leaves a vendor at 3 without a published uptime).

9. OPEN QUESTIONS FOR KHANG
- Cloudflare 2023 (first-party postmortem, honest limit: no statement about a prior risk review) as the case? Reserve: AWS S3 2017 (Amazon is already used for Prime Video, so I lean against it) or Atlassian's pre-mortem play as a short link card only.
- Three demos (matrix, assessment grid, storming) or merge 2 into 1 if the post runs long? My lean: keep three; they are the post's point.
- Link post 16 (ADRs) as a link or plain text? It is written in parallel on a different branch; plain text until it is published.
- The storming demo models "group first" by letting the first speaker's number become everyone's. It is a story device with the assumption inside the sentence; keep it that simple, or add a stubborn-voices option?
- Images need a human look before use (title and description only). The battery photo is square, so it cannot be the cover.
- Should the post mention fitness-function direction arrows (one sentence, link to post 5) or leave direction out entirely to keep the post shorter?


---
Status 2026-12-02: APPROVED by Khang (Cloudflare Nov 2023 as proposed; keep three demos; one sentence on fitness-function direction linking post 5; other open points follow the recommendation).
