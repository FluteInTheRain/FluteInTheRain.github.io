# Proposal for post 16 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 16 of 21, `arch-decisions-and-adrs` (act Practice, book ch. 21)

Checked first:
- Post 7 (`arch-component-based-thinking`) already defines an ADR in one Concepts line ("a short, dated note that records one decision, the options rejected and the reasons") and tells GitLab's ADR 002 (bounded contexts, Alternatives section, RuboCop check). This post does not re-define ADR from zero and does not use GitLab; it links post 7 once ("the short note from post 7") and goes into what post 7 did not cover: which decisions deserve a note, when to decide, how the note is built, status and supersession, where it lives.
- Post 2 (`arch-thinking-like-an-architect`) already gives the "strategic vs tactical decision" split and three tests (how long it lasts and how many people it touches, how hard to undo), and "proof of concept". Section 1 here uses the five areas of "architecturally significant" (structure, non-functional characteristics, dependencies, interfaces, construction techniques) and links post 2 once; it does not restate strategic vs tactical.
- Post 5 (fitness functions) owns "write the rule so a tool can check it". The Compliance section of an ADR links post 5 once; no fitness-function explanation repeated.
- Going, Going, Gone already used: post 1 (brief), 3 (components, actors), 5 (what "fast" means), 6, 12 (a bid is a fact), 13 (last two minutes of a lot). New scene here: a new engineer joins the auction team and finds two queues behind Bid Capture; nobody remembers why. Not repeated: actors, fast-bid definition, bid-as-fact, lot-closing spike.
- Used cases not reused: GitLab ADR 002 (post 7), Shopify, Netflix, Segment, Hystrix, Prime Video, Thoughtworks Radar, Amazon, Unix pipes, Jenkins, Datadog, Slack, China Railway, Pokemon GO, Uber DOMA, Basecamp.
- Posts 17-21 plain text only (post 17 is risk, 18 diagrams, 19 teams, 20 intersections, 21 summary). Post 5 and post 2 and post 7 are linkable (published or on main; check published state when writing).
- The book's own ADR example (separate queues for bid streaming and bidder tracking, with the 14 Jan 2025 review-board note) is used as a kata scene in my own words, never pasted. The book has an errata slip in that ADR's Compliance line (it says pub/sub while the decision is separate queues); the post and quiz avoid that line.

1. FRONT MATTER
- Slug: `arch-decisions-and-adrs`
- Title EN: "Architecture decisions: write down the why, not only the what"
- Title VI: "Quyết định kiến trúc: ghi lại lý do, đừng chỉ ghi kết quả"
- Description EN (150 chars, cap 180): "Teams argue about the same choice again and again because nobody wrote down why. Learn what to record, when to decide, and how to keep a decision log."
- Description VI (166 chars, cap 220): "Cùng một lựa chọn bị cãi đi cãi lại vì không ai ghi lý do. Bài này chỉ cách chọn quyết định đáng ghi, quyết định đúng lúc và giữ một bản ghi ngắn mà cả nhóm tra được."
- Category `system-design`; tags ["software-architecture", "adr", "decision-making", "documentation"]; `cover` = landscape image (section 5, resized to 1600 wide, pre-cropped 16:10).

2. ANGLE
Going, Going, Gone: a new engineer finds two separate queues behind the bid-capture part and asks why. Nobody remembers; someone suggests merging them into one topic "for tidiness". The post answers: what makes a decision worth writing down, when to make it (not too early, not too late), how to justify it twice (technical and business), what a one-to-two page record contains, how a record is replaced without being erased, and where records live so nobody has to hunt through email. The through-line is the three ways decisions fail (fear of deciding, re-arguing, lost in email), each fixed by one habit. Closing real case: an open-source project whose public ADR log shows a decision being replaced three years later, with the reason written in the new record. No fitness-function or ADR-definition repeat; no strategic/tactical repeat; no comparison with programming languages.

3. OUTLINE (English about 2,500 words; at most 2 new terms per section; each section has a visual mirrored in VI)

Opening (~180 words)
- Hero: real photo of shelves of archive boxes (section 5). Kata scene as in section 2, with the assumption inside the sentence ("say the team is six people and the queues were chosen eight months ago"). TL;DR Callout. Concept: none new (post 7's ADR recalled in one clause).

## Which decisions count | Quyết định nào đáng ghi (~250 words)
- Question: out of dozens of choices a week, which ones belong in a record?
- Scene: GGG decisions sorted: "bidder and auctioneer get separate screens", "use FIFO queues between bid capture and bid streaming", "name the bid button Place bid", "pick the video protocol". Test in words: does it change the structure, a quality the system must have, who depends on whom, how parts talk, or how the code is built? A technology choice counts when it is chosen to serve a quality such as speed. Link post 2 once for strategic vs tactical.
- Visual: SVG `SwaSignificanceMap` (one decision, five questions).
- DEMO 1 `SwaSignificanceDemo`: pick one of eight GGG decisions, tick which of the five areas it touches; verdict "write a record" or "just do it". Uses `isArchitectural`.
- Concepts: architecturally significant, system of record (one place that holds the record, introduced here in plain words).

## Three ways decisions go wrong | Ba kiểu hỏng (~330 words)
- Question: why do good decisions still get ignored or re-argued?
- Scene: chain on the auction team. Fear of picking wrong, so it waits (covering your assets); picked but no reason written, so every new person reopens it (Groundhog Day); reason written in an email thread nobody can find (email-driven). Fixing one exposes the next. Analogy: groundhog photo ("the same morning again").
- Visual: real photo of a groundhog (section 5, one line of caption) and SVG `SwaAntipatternChain` (three boxes, arrow from each fix to the next problem).
- Concepts: Groundhog Day antipattern, email-driven architecture.

## Deciding at the right time | Quyết định đúng lúc (~300 words)
- Question: how long can the team wait before waiting costs more than guessing?
- Scene: GGG needs the queue style decided before bid capture is built; early, the team knows little (risk high); later, delay holds up developers (cost rises). Decide where the two lines cross; the last responsible moment. Too early is guessing, too late is analysis paralysis (one sentence). Say the dev team is the one that will build it: ask them, because they know what is hard.
- Visual: SVG `SwaDecisionCurves` (risk falls, cost of waiting rises, cross point marked).
- DEMO 2 `SwaDeadlineDemo`: sliders for starting risk, how fast analysis cuts it, and how fast each waiting day costs; shows the crossing day and a verdict "still researching" / "decide now" / "late" against the day the build starts. Uses `lastResponsibleDay`.
- Concepts: last responsible moment, analysis paralysis (explained in one sentence, not counted as a new term).

## Justify it twice | Hai lý do (~250 words)
- Question: why is a technical reason not enough?
- Scene: the queue decision justified for engineers (order matters, only the first bid at an amount is needed) and for the owner of the auction house (bidders see the live price without lag: user satisfaction; the four common business reasons are cost, time to market, user satisfaction, strategic positioning). Match the reason the listener cares about; a decision with no business value should be reconsidered. Own numbers only inside sentences.
- Visual: SVG `SwaJustifyTwice` (one decision, two columns of reasons, four business tags).
- Concepts: business justification.

## Anatomy of a record | Một bản ghi gồm gì (~380 words)
- Question: what goes in one record, and what voice is it written in?
- Scene: walk the "separate queues" decision in own words: Title (a number plus a short phrase), Status, Context (the forces, plus the options), Decision ("We will ...", active voice, with the reason), Consequences (good and bad, so "what about X?" is already answered), plus two extras the book recommends: Compliance (how it is checked, by review or an automated rule, link post 5 once) and Notes (who, when approved, by whom). One to two pages. Bad vs good: "I think messaging would be best" vs "We will use separate queues".
- Visual: SVG `SwaAdrAnatomy` (a sheet with seven labelled bands; own layout, not the book's figure).
- DEMO 3 `SwaAdrWorkbench`: edit a small record (fields, not free text parsing), get a checklist of what is missing (no reason, passive decision, only good consequences, no status), then press "supersede" to see the old record turn to "Superseded by N" and the new one read "Accepted, supersedes M". Uses `lintAdr`, `supersede`.
- Concepts: Consequences section, Compliance section.

## Status and replacing a record | Trạng thái và thay thế (~250 words)
- Question: what happens to a record when the decision changes?
- Scene: Proposed (can still be edited), Accepted, Superseded (old one stays, points to the new; the new one points back). Only an Accepted record can be superseded. Optional Request For Comments status with a deadline date. Numbers are never reused. Own example: ADR 12 (queues for bids) replaced by ADR 19 when the auction house adds a second hall. "What about queues?" is answered by following the trail. Approval rules: agree with your lead when you may self-approve (cost, effect on other teams, security) and write the limits down.
- Visual: SVG `SwaStatusFlow` (three states, one dashed arrow for the comment deadline).
- Concepts: superseded, request for comments status.

## Backstage: a decision replaced after three years | Backstage (~330 words, real case)
- Content: section 4. Visuals: `<GitHubCode>` or `<QuoteCard>` for two short quotes; real screenshot of the Backstage ADR014 page (Context paragraph naming ADR013); SVG `SwaBackstageTimeline` (Dec 2021 first record, Nov 2024 replacement, with what changed in between: minimum Node.js version raised).
- Takeaway: the second record opens by naming the first, says what changed (the platform now ships what the library did), and warns of one test-tool consequence. The old record stays, marked superseded. Honest limits: the files carry no dates in their text, so dates come from the git history; we see the records, not the meetings behind them.

## Keeping them findable | Để người ta tìm thấy (~230 words)
- Question: where do records live, and how do you tell people without email?
- Scene: one record per file, one system of record. Folder idea (own names): decisions for every app, for one app, for how apps talk, for the whole company. Email litmus test: the message names only the context and links the record; send it only to people the decision touches. Use records for existing systems as an investigation ("why do these services share one database?") and for standards (if you cannot justify a standard in the Decision part, it probably should not exist). Large organisations: a repo inside one app is not enough because cross-team decisions need access for all.
- Visual: SVG `SwaAdrLayout` (folder tree with four folders) and a short "email vs link" pair `SwaEmailLink`.
- Concepts: none new (reuses system of record).

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)

Visual totals: 3 demos, 9 SVG figures (`SwaSignificanceMap`, `SwaAntipatternChain`, `SwaDecisionCurves`, `SwaJustifyTwice`, `SwaAdrAnatomy`, `SwaStatusFlow`, `SwaBackstageTimeline`, `SwaAdrLayout`, `SwaEmailLink`), 3 real visuals (archive hero, groundhog, ADR page screenshot) = 15 in about 2,500 words (about 1 per 170 words, a little above the 200-250 target; drop `SwaEmailLink` or `SwaJustifyTwice` if the draft runs thick).
Prefix `Swa*`; all demo logic in `src/components/demos/swa-adr-model.ts` (plain TS, no Astro/React imports; never reuse another `swa-*-model.ts`; tests live in `src/utils/`).
Build-in rules: EN+VI `aria-label` through sr-only `data-lang` spans; unique svg ids per render; no hyphens in JS identifiers; later posts only as plain text; quiz figure `alt` neutral; description lengths checked against the schema caps; no language comparisons anywhere.

4. REAL-WORLD CASE (verified 2026-12-02, fetched or read via `gh api`)
- What: Backstage (a developer-portal framework created at Spotify, now a CNCF incubating project; Apache-2.0) keeps a public ADR log in `docs/architecture-decisions/` of its main repository. The log's first record, ADR001, decides to keep ADRs in a log in the project repository, and names its own risk: people stop adding records and context is lost.
- The replacement pair:
  - ADR013 "Proper use of HTTP fetching libraries": says backend (Node) packages should use `node-fetch`, front-end code the project's `fetchApiRef` (which uses `cross-fetch` inside), and that the project will move away from other third-party packages. Context: several HTTP packages raise complexity and upkeep. First commit 2021-12-21 (author Johan Haals).
  - ADR014 (same title, "use fetch"): says all Node.js code should use native `fetch`. Context names ADR013, then two reasons: Backstage's minimum requirement is now Node.js 20 or newer, which ships a stable `undici`-based native `fetch`; and there are issues with third-party packages that only appeared in newer Node.js versions. Consequences: move away from `node-fetch` and similar; the `msw` 1.x test library does not support native `fetch` properly, so some tests may need `msw` 2.x. First commit 2024-11-29 (author Fredrik Adelöw); the `msw` note was added 2024-11-30.
  - ADR013 now has the title prefix "[superseded]" and a note: "This ADR has been superseded by ADR014 and no longer applies." The change "move to a new ADR" was made in the same commit as ADR014's first version (3ecfb121, 2024-11-29).
- Second first-party source (practice, not an incident): Spotify Engineering blog, Josef Blake, "When Should I Write an Architecture Decision Record?", 2020-04-14. Facts used: a handful of teams use ADRs; "An ADR should be written whenever a decision of significant impact is made"; ADRs help new members read the history, help a system that changes hands, and let teams in other offices adopt a decision instead of duplicating work; RFCs and design reviews reach agreement and the ADR captures the outcome. The post does not say where ADRs are stored or when Spotify began; the post makes no such claim.
- Why it fits: a public, dated, first-party pair that shows exactly supersession, with a reason that is external (the platform changed), plus a consequence line. Not used in posts 1-15.
- Sources opened (fetched or read 2026-12-02; all return 200):
  - https://github.com/backstage/backstage/blob/master/docs/architecture-decisions/adr013-use-node-fetch.md
  - https://github.com/backstage/backstage/blob/master/docs/architecture-decisions/adr014-use-fetch.md
  - https://github.com/backstage/backstage/blob/master/docs/architecture-decisions/adr001-add-adr-log.md
  - https://backstage.io/docs/architecture-decisions/adrs-adr014 (rendered page, used for the screenshot)
  - https://engineering.atspotify.com/2020/04/when-should-i-write-an-architecture-decision-record
  - Format origin: Michael Nygard, "Documenting Architecture Decisions", 2011-11-15, https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions (five parts; "proposed" then "accepted"; replaced records marked "deprecated" or "superseded" and left in place; "one or two pages"; numbers never reused). Source for the format, not the case.
- Book vs web: Nygard lists four statuses (proposed, accepted, deprecated, superseded); the book keeps proposed, accepted, superseded and adds an optional Request For Comments status, plus Compliance and Notes sections. The post says which is which.
- Checked and rejected: GitLab ADR 002 (already post 7); the Backstage pair ADR010 (Luxon) and ADR012 (Luxon presets) (listed in the folder but not read in full, so not used); AWS prescriptive guidance on ADRs (Amazon, already on the do-not-reuse list); the Spotify post as the main case (a how-to with no outcome or number, so supporting source only); the UK Government ADR framework and any third-party "ADR horror story" (not fetched, no first-party postmortem of a reversal made without records was found).
- Unverified: why Backstage maintainers chose these two particular moments (we see the text, not the discussion); whether the tests mentioned in ADR014 broke anywhere; the date of ADR013's discussion before the commit. The post must say the dates come from the git history, because the records carry none.

5. REAL IMAGES (licence read from the Commons API 2026-12-02 during search; the Artist field could not be re-read because the API rate-limited me, so re-read it when downloading; titles and descriptions only, agents cannot view images, so a person must look at each before use)
- Cover and hero (landscape): `File:National Fish and Aquatic Conservation Archives (51338132292).jpg`, public domain, 4000 x 3000 (description: 1.8 million archival records in acid-free boxes and folders on rolling shelves). Subject is a records store, a metaphor for a log nobody can open; 16:10 crop at 1600 wide is safe. Portrait alternative rejected: Almira ship logbook scans (3030 x 4720, portrait, would need cropping).
- Groundhog: `File:Groundhog-standing.jpg`, CC BY-SA 4.0, 2451 x 1636 (description: groundhogs stand on their hind legs to watch for predators). Credit line must name the author (to read).
- Backstage ADR014 page: screenshot with `fetch_real_image.py screenshot` of the rendered docs page (Apache-2.0 project; credit the page); resize to 1600 wide.
- Rejected: an auction-room photo (only a 1600 x 1139 satirical print of "The state auction" turned up; also post 13 used an auction photo as hero).

6. DEMO TEST PLAN (`node --test src/utils/swa-adr-model.test.ts`; model in `src/components/demos/swa-adr-model.ts`)
- `isArchitectural(areas)`: areas is the five booleans; true when any is true, false when none; the "Place bid label" case is false; a technology choice flagged with the quality it supports is true. Eight sample decisions return fixed expected verdicts.
- `lastResponsibleDay({ riskStart, riskDropPerDay, costStart, costRisePerDay })`: closed form `ceil((riskStart - costStart) / (riskDropPerDay + costRisePerDay))`; assert exact: risk 100 falling 5 a day against cost 10 rising 5 a day gives day 9; returns 0 when cost already at or above risk; throws a clear error when both rates are 0 or negative; monotone: higher cost rise lowers the day, faster risk drop lowers it, higher start risk raises it.
- `adviceForDay(day, crossDay, buildStartDay)`: "researching" before crossDay, "decide" from crossDay up to buildStartDay, "late" after; assert the boundaries.
- `lintAdr(record)`: record has `title`, `status`, `context`, `decision`, `consequences: [{ text, kind: 'good' | 'bad' }]`, `businessReason: 'cost' | 'time' | 'users' | 'strategy' | null`. Issues returned as stable codes: `missing-section`, `passive-decision` (decision does not start with "We will"), `only-good-consequences`, `no-business-reason`, `bad-status`; a complete record returns an empty list; each code has its own test; the order of issues is fixed.
- `transition(status, action)`: proposed to accepted via `accept`; accepted to superseded via `supersede`; superseded is terminal; `supersede` on a proposed record throws; comment-period status moves to proposed or accepted only after the deadline passes (deadline passed as an argument, no clock reads).
- `supersede(log, oldId, draft)`: returns a new log (input not mutated); new number is the highest existing plus 1 (numbers never reused even after supersession); old record reads "Superseded by N", new reads "Accepted, supersedes M"; throws if old is not Accepted, and the log is unchanged after the throw. Own example ADR 12 and 19.
- `needsReview(costUsd, crossTeam, security, limits)`: true when cost is strictly above the limit, or either flag is set; cost exactly at the limit does not need review.
- No randomness, no clock; same input gives same output.

7. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 21 (`~/.agents/skills/fosa/chapters/ch21-architectural-decisions.md`; facts only; ADR layout described, never pasted). Discussion questions for ch. 21 (appendix, `books/fosa/full_text.txt`, about line 20666 on: Covering your Assets, avoiding Email-Driven Architecture, the five factors for "architecturally significant", the basic ADR sections, where the justification goes, where alternatives go, when status is Proposed) as quiz seeds. Kata: Going, Going, Gone.
- Backstage ADR001, ADR013, ADR014 (GitHub, rendered page); Spotify Engineering post; Nygard post (all URLs in section 4).
- Commons: archive photo and groundhog photo (section 5).
- Internal: posts 2, 5, 7; post 8 not needed.

8. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 4 of 5 on the matrix: breadth (about 2,500 words), consequence (lost reasons cost re-argument and wrong reversals), several things to judge, work relevance; dependency is weaker (posts 17-21 mention records only lightly), still 3 or more, so 40.
- Figures (8 or more, `src/components/quiz/figures/Saq16*.astro`, own drawings, one per set): a list of six decisions with five yes/no columns (which row is architectural); the three antipattern boxes with one arrow missing (which problem comes next); two curves crossing with a marked day (what to do on this day); a record with one band left empty (what is missing); a status chain with two records and arrows (which one is wrong or missing a back-link); a folder tree with a decision filed in the wrong place; an email next to a record link (what the email should contain); a before and after of a log with a replaced record (what the old one should now say).
- Figure `alt`: neutral caption of what is drawn ("A table with six rows and five columns of ticks"), never the flaw or the answer.
- Six shapes: name the cost (what does separate queues give up), does it still hold (a second hall opens: does the old record still apply, what should happen to it), what drives the design (which line in a record is the real reason), why did it seem right then (the old record before it was superseded), what is missing (a teammate's record with no consequences), head to head (a record in the app repo vs a shared place; wait one more week vs decide now).
- Book seeds moved into new settings (a clinic booking app, a school timetable system, a small online shop): what is the Covering your Assets habit; how to avoid email-driven; the five areas; the basic sections; where the reason goes; where the alternatives go; the three cases for Proposed; self-approval limits.
- At most a quarter on Backstage or Going, Going, Gone facts (about 10 of 40). Backstage facts only as stated in section 4; no invented reason for the maintainers' choice.
- Anti-bias script (run before reporting): count the longest option per language separately for EN and VI; correct option the longest in at most 9 of 36 single-answer questions in EACH language; answer letters spread across a-e (report count per letter). Wrong options real misconceptions with `whyWrong`; no letter references in explanations; no AI in stems (and no question about asking an AI for a decision; the book mentions it but domain `human` forbids it); no programming-language comparison.
- Case track: Backstage log (judge a record pair: is the new reason enough, what does the old record still need) and a day on the auction team (a teammate wants to merge the two queues "for consistency" and finds no record; what to do first).

9. OPEN QUESTIONS FOR KHANG
- Backstage ADR013 to ADR014 (public, dated through git, first-party, but a small technical choice about HTTP libraries) as the case? Alternative: none found that is bigger and first-party; the Spotify blog could be the second voice only.
- The records have no dates in their text, so the post states dates from the git history (2021-12-21 and 2024-11-29). Fine?
- Drop the book's ch. 21 advice about asking an AI for decisions (domain `human`, and the book's point is a one-line caution)? Recommend: leave it out of the post and quiz.
- The groundhog photo is playful. Keep it for the Groundhog Day antipattern, or use only the SVG chain?
- Three demos plus nine SVGs is about 1 visual per 170 words; trim `SwaEmailLink` and `SwaJustifyTwice` if you want the lighter density?
- Images need a human look before use (title and description only; the groundhog author credit still to read).


---
Status 2026-12-02: APPROVED by Khang (Backstage ADR013/ADR014 as proposed; dates from git history; book's AI caution left out; trim SwaEmailLink and SwaJustifyTwice; other open points follow the recommendation).
