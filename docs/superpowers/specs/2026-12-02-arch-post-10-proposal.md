# Proposal for post 10 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 10 of 21, `arch-pipeline-and-microkernel` (act Styles, book ch. 12 and 13)

Checked first:
- Post 9 (`arch-layered-and-modular-monolith`) owns layers, modules, sinkhole, and "one deployable unit". Here a core can be "a layered or modular program" in one sentence; no layer teaching. Post 8 owns the technical vs domain partitioning words; post 5 fitness functions and `FreezingArchRule`; post 6 the quantum; post 7 components (a filter and a plug-in are each a component: say so once).
- Already used as main cases and NOT reused: Shopify, Netflix, Segment, GitLab, Hystrix, Prime Video, Thoughtworks Radar, Amazon.
- No published `arch-*` post covers pipes, filters, plug-ins, registries or core volatility. Later posts (11 service-based, 12 event-driven, 15 choosing) are mentioned as plain text only, no links.
- No comparison with other programming languages; the book's Java annotation example is shown as "a tag comment on a class", not as language syntax.

1. FRONT MATTER
- Slug: `arch-pipeline-and-microkernel`
- Title EN: "Filters in a row, plug-ins around a core: two small styles that fit one job each"
- Title VI: "Bộ lọc nối tiếp, plug-in quanh một lõi: hai style nhỏ, mỗi style hợp một loại việc"
- Description EN (~170 chars): "Chain one-job steps with one-way pipes, or keep a tiny stable core and push every changing rule into a plug-in. See when each fits, and what Unix pipes teach about a shared contract."
- Description VI: "Nối các bước một việc bằng ống một chiều, hoặc giữ một lõi nhỏ ổn định và đẩy mọi quy tắc hay đổi ra plug-in. Khi nào mỗi cách hợp, và Unix pipe dạy gì về một hợp đồng chung."
- Category `system-design`; tags ["software-architecture", "pipeline-architecture", "microkernel", "plug-in"]

2. ANGLE
Both styles solve a narrow problem very cheaply, and both are rated 1 of 5 for scalability, elasticity and fault tolerance (facts in words, never the book's table). Pipeline = a fixed, ordered, one-way job (Silicon Sandwiches' nightly sales report). Microkernel = one flow plus a pile of per-case rules that keep changing (Going Green assessing each device model). The post teaches how to spot each shape in a brief, the one rule that keeps each healthy (pipes stay one-way and small; the core stays still), and the shared lesson from the real case: both styles live or die by one agreed contract.

3. OUTLINE (English about 2,500 words; at most 2 new terms per section; every section has a visual mirrored in VI)

Opening (no heading, ~230 words)
- Hero: real photo "Ken Thompson and Dennis Ritchie--1973.jpg" (Wikimedia Commons, public domain per API 2026-12-02): Thompson is the person who added pipes to Unix that year. Kata scene: the SS owner wants a nightly sales report from the till export. Two requests in one week: the report (always the same steps) and "each shop wants its own promo rules". Two shapes, two styles. TL;DR Callout. Concepts: "filter" and "plug-in" introduced in the first sections, not here.

## A row of one-job steps | Một hàng bước, mỗi bước một việc (~380 words)
- Question: what does a pipeline look like and why is it so cheap?
- Scene: till export, drop voided orders, convert price to dollars, sum per shop, write report. Four filter roles in plain words: producer, tester, transformer, consumer. Pipes are one-way. One program, one deployable unit, quantum 1 (post 6).
- Visual: SVG `SwaFilterRow` (own sales-report row, role-coloured boxes, one-way arrows, record counts on each pipe). Concepts: filter, pipe.

## Building the row | Dựng hàng bước (~420 words)
- Question: what can I change, reorder or add without breaking the rest?
- Content: filters stateless and independent; reorder/insert a filter; a tester that drops records changes every count downstream; order matters (tax before sum). Rule of thumb from the book used as a diagnostic: a filter that needs to talk back means the boundaries are wrong. Ratings in words: simplicity 4 of 5, testability 3, modularity 2.
- Visual: SVG `SwaReorderEffect` (same 3 filters in two orders, different output). DEMO 1 `SwaPipelineDemo` ("Build the nightly report"): reader drags filters into a row from a tray (producer and consumer fixed), sees record counts per pipe and the final total; a "needs data from an earlier step" filter is flagged as a back-pipe. Seeded 12 till records, no randomness; logic in `swa-pipeline-model.ts`.
- Concepts: tester filter, stateless.

## When the row goes wrong | Khi hàng bước hỏng (~330 words)
- Question: where does a pipeline hurt?
- Content: overloaded filter (one filter doing three jobs, rated by "can you name it in one verb?"); bidirectional need; unplanned errors (a bad record halfway: stop, skip, or dead-letter: decide before building); pipe contract change breaks everything downstream; branching faked with piles of testers = wrong style (post 12 handles unpredictable flows, plain text). Governance idea: tag each filter with its role as a code tag, since a build check cannot see "this tester also transforms".
- Visual: SVG `SwaOverloadedFilter` (one fat box vs three slim ones) and SVG `SwaErrorPath` (record fails at step 3: three options). DEMO 1 gets a "poison record" toggle that shows each choice's effect (model fn `runPipeline(filters, records, onError)`).
- Concepts: pipe contract, dead letter (maybe cut; keep total at 2).

## Unix pipes: one contract, many tools | Unix pipe: một hợp đồng, nhiều công cụ (~380 words, real case)
- Content: see section 4. Visual: real image "Ken Thompson and Dennis Ritchie--1973.jpg" is the hero; here real image "Version 7 UNIX SIMH PDP11 Kernels Shell.png" (CC0) only if the agent later opens it and confirms it shows a pipe command; otherwise SVG-only. SVG `SwaOneContract` (many programs, one plain text-stream plug shape).

## A core that rarely moves | Một lõi hiếm khi đổi (~400 words)
- Question: what does a microkernel look like and what goes in the core?
- Scene: Going Green receives phones, tablets and e-readers; each model has its own condition and resale rules, new models arrive monthly. Before: one `if/else` chain in the core that grows every month. After: the core asks a registry "who handles this model?" and calls that plug-in. Core = happy path; plug-in = rule that changes. Own device names, not the book's.
- Visual: SVG `SwaCoreAndPlugins` (core, registry, six plug-ins). Concepts: core system, plug-in.

## The plug socket | Ổ cắm của plug-in (~380 words)
- Question: how does the core talk to plug-ins it has never seen?
- Content: registry (name, how to reach it), one standard contract (what goes in, what comes out), an adapter for third-party plug-ins that speak differently. Compile-time plug-ins (simple, redeploy to add) vs runtime plug-ins (add without restart, needs a loader framework). Remote plug-ins over the network make it distributed but still one quantum, since every request goes through the core (post 6). Ratings in words: simplicity 4, modularity 3, deployability 3 of 5.
- Visual: SVG `SwaContractAndAdapter`. DEMO 2 `SwaPluginDemo` ("Add a device model"): reader picks an unsupported device, then chooses "edit the core chain" vs "write a plug-in"; the demo counts core files touched, core lines changed and models now affected, and shows a core-churn bar. A toggle "plug-in B depends on plug-in A" shows a version clash. Logic in the same `swa-pipeline-model.ts` (`registerPlugin`, `assess`, `coreChurn`).
- Concepts: registry, adapter.

## When the core keeps changing | Khi lõi cứ đổi mãi (~330 words)
- Question: how do you know the split was wrong?
- Content: volatile core (core changes every sprint: the volatility was misjudged, move it out); plug-in-to-plug-in dependencies and version conflicts; a giant rules engine as the new mud. Governance: measure how often core files change in version control (a fitness function in the sense of post 5, one line, no tutorial). Not every program with plug-ins is a microkernel: one that works fine with no plug-ins is a core with extras. Jenkins used as one short check (see section 4).
- Visual: SVG `SwaCoreChurn` (bar of commits per month on core vs plug-ins, our own numbers stated as an assumption in the caption). Concepts: core volatility.

## Which one for which job | Chọn cái nào cho việc nào (~230 words)
- Rule: ordered, fixed, one-way job: pipeline. Many per-case rules around a stable flow: microkernel. High load or high availability: neither (rated 1 of 5 on both, one quantum unless pieces are split out). Visual: SVG `SwaTwoShapes` (a straight line vs a hub, in our own wording), plus a two-question decision strip.

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)

Visual totals: 2 demos, 11 SVG figures, 2 real images (hero, Firefox Add-ons Manager screenshot in the plug-in sections): 15 in about 2,500 words, roughly 1 per 170 words.
Prefix `Swa*`; demo logic in `src/components/swa-pipeline-model.ts` (plain TS, no Astro/React imports; never reuse `swa-demo-model.ts`). Accessibility: EN+VI aria-labels via sr-only `data-lang` spans; per-render unique svg ids (post 9 lesson).

4. REAL-WORLD CASE (verified 2026-12-02): Unix pipes
- What: Doug McIlroy wrote in a memo dated October 11, 1964 that programs should couple "like garden hose--screw in another segment when it becomes necessary to massage data in another way". The idea was implemented in 1973 by Ken Thompson (Version 3 Unix); McIlroy's own account says Thompson "went in and changed all those programs in the same night" so they read standard input and write standard output, and "in the next morning we had this orgy of 'one-liners'". Teaching point: nine years of idea, one night of work, because every program already agreed on one plain contract; the style's power is the shared contract, and the cost of that night was changing every tool at once (a pipe-contract change touches everything).
- Why it fits: first-hand account from the inventor, cheap to explain, ties to the book's compositional-reuse idea without repeating the book's Knuth-and-word-count story. Microkernel half gets one short real check, Jenkins: its docs say plug-ins extend Jenkins, some features (Subversion, JUnit) began in core and were later split into plug-ins, since Jenkins 2.0 plug-ins are no longer bundled, and removing a plug-in that others require may stop the controller booting. Used only as a plug-in-dependency illustration.
- Sources opened (fetched 2026-12-02):
  - https://doc.cat-v.org/unix/pipes/ (1964 memo text, fetched with curl, HTTP 200)
  - https://dspinellis.github.io/oral-history-of-unix/frs122/unixhist/tools.htm (McIlroy interview excerpts: "Ken said, 'I'm gonna do it'", "changed all those programs in the same night", "orgy of one-liners")
  - https://en.wikipedia.org/wiki/Pipeline_(Unix) (Thompson, Version 3 Unix, 1973; secondhand, used for dates only)
  - https://www.jenkins.io/doc/book/managing/plugins/
  - https://code.visualstudio.com/api/advanced-topics/extension-host (opened; says only that the host keeps extensions from slowing UI; no crash facts, so VS Code is NOT used as a case)
- Unverified / watch: "one feverish night" and the exact "pipe | symbol" history differ across sources, so the post quotes only the oral-history lines above and says "1973". The McIlroy reader PDF and Ritchie's Bell Labs page could not be fetched (timeout, 403); not cited. Jenkins plugin count ("over a thousand") is from the docs page, undated; the post says "over a thousand" and no more. Linux loadable modules, WordPress, Eclipse and Chrome not checked; skipped.
- Images (licences read from the Commons API 2026-12-02): `File:Ken Thompson and Dennis Ritchie--1973.jpg` (public domain); `File:Firefox 60.3.0esr Add-ons Manager showing not verified add-ons when their signature checking has been set to false after the expiry of a certificate disabled all add-ons.png` (MPL 1.1; real plug-in manager screen; confirm it renders and add attribution); `File:Version 7 UNIX SIMH PDP11 Kernels Shell.png` (CC0, optional). Agents cannot view images: Khang or the build step must eyeball them before use.

5. DEMO TEST PLAN (`node --test src/components/swa-pipeline-model.test.ts`)
- `runPipeline`: a tester that drops 2 of 12 records gives counts 12,12,10,10,...; reorder tax-before-sum vs sum-before-tax gives different totals; empty input returns zero counts without error; same input twice gives same output.
- Poison record: `stop` halts at the failing step with the counts so far; `skip` drops only that record; `deadLetter` keeps it in a separate list; none loses a record silently (sum of out + dropped + dead = in).
- Back-pipe flag: a filter declaring a need for an earlier-step value is reported as invalid, never run.
- `assess` / `registerPlugin`: new device without plug-in returns a clear "no handler" result (not a default value); adding a plug-in leaves the core file count at 0; `coreChurn` of the if/else way grows by one branch per device.
- Dependency clash: plug-in B needing A@2 with core shipping A@1 is reported; duplicate registry names rejected.

6. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 12 and 13 (`~/.agents/skills/fosa/chapters/ch12-pipeline-architecture.md`, `ch13-microkernel-architecture.md`; star values read from the figures into `style-ratings.md`, used as facts only). Discussion questions (appendix, `books/fosa/full_text.txt` lines 20399-20760) seed the quiz.
- The pages in section 4. Internal: `arch-fitness-functions-governance`, `arch-component-based-thinking`, `arch-layered-and-modular-monolith`.

7. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 5 of 5: breadth (about 2,500 words, two styles), consequence (wrong style is hard to undo), dependency (posts 11-15 compare against these), several things to judge, work relevance.
- Figures (at least 8, one per set, `src/components/quiz/figures/Saq10*.astro`, own drawings, neutral `alt` that never leaks the answer because it prints as a caption): a filter row with one filter doing two jobs; a row with a back-arrow; two orderings of the same filters (which output is right); a core with a plug-in calling another plug-in; a commits-per-month chart for core vs plug-ins; a registry table with a missing contract; two small flow sketches to classify as pipeline or microkernel; a failure-path drawing (where does a bad record go).
- Book seeds, rewritten into new settings (a clinic lab-results flow, a tax-form app, a school timetable, a photo-upload service): four filter roles; why a tester is not a transformer; what the pipeline gives up and why; core as happy path; compile vs runtime plug-ins; why remote plug-ins keep one quantum; the volatile-core and plug-in-dependency traps; marking filters with tags.
- At most a quarter on the post's own examples (the SS report, Going Green, the 1964 memo and 1973 night, Jenkins facts). Case track: Unix pipes and a working day at SS or Going Green (a proposal, a registry table or a rule note with the flaw). No AI in stems.
- Option balance (post 7-9 lesson): correct options not systematically the longest; answer letters balanced across a to e over the 40; multi questions have 5 options, 2 answers.

8. RISKS AND OPEN POINTS
- Book figures: the filter-type diagram, the Step Functions chart, the Kafka telemetry flow and the Going Green registry tables are the book's. We draw our own with sandwich and recycling content and never print the rating table.
- Two styles in one post is dense: the opening promises "two shapes" and the final section compares only them; no tour of the other styles.
- Ratings used in prose only; microkernel is the one style the book marks as both domain and technical partitioned: one plain sentence, no new term.
- Post 9 is not yet merged on this branch's base in the series text; cite it as post 9 by name.
- Step 3 (Khang's own experience with pipelines or plug-ins) not collected; no personal story assumed.
- Open for Khang: (a) main case Unix pipes with Jenkins only as a short check, or Jenkins as the main case? (b) include the optional Firefox Add-ons screenshot? (c) keep 2 demos or cut the plug-in one to hit 2,500 words?


---
Status 2026-12-02: APPROVED by Khang (case as proposed; other open points follow the recommendation).
