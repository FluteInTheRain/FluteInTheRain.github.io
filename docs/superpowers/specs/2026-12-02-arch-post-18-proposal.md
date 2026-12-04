# Proposal for post 18 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 18 of 21, `arch-diagramming-c4` (act Practice, book ch. 23)

Checked first:
- Post 7 (`arch-component-based-thinking`) owns "what is a component", logical vs physical architecture and the Entity Trap; it already says a box-and-arrow diagram of services can hide that code is spread across them (line 70). This post does not redefine components: it only shows where a component sits in a diagram, and links post 7 once. Post 9 (`arch-layered-and-modular-monolith`) already named the Silicon Sandwiches modules (`place-order`, `payment`, `kitchen`, `delivery`, `menu`); the component diagram reuses exactly those names. Post 10 (microkernel) and post 15 (SS = one quantum, modular monolith or microkernel, one relational database) set the design this post draws; the container diagram follows the modular-monolith variant and says in one line that a microkernel would add plug-in containers.
- Posts 4 and 15 own the SS brief (maps with traffic, several ways to pay, national and local promotions). This post uses only the facts a drawing needs: customers, shops, a map service, payment providers. No new kata facts.
- Post 12/14 cover async arrows (queues, brokers). Here dotted vs solid is explained as a drawing rule in one paragraph, no broker mechanics.
- Used cases not reused: GitLab ADR 002, Shopify, Netflix, Segment, Hystrix, Prime Video, Thoughtworks Radar, Amazon, Unix pipes, Jenkins, Datadog, Slack, China Railway, Pokemon GO, Uber DOMA, Basecamp.
- Posts 16 (ADRs) and 17 (risk storming) are being proposed in parallel: written as plain text only ("the next post on decisions", "the risk-storming post"), no links. Posts 19 to 21 plain text only.
- Book figures 23-1 and 23-2 are never reproduced. The post draws its own SS diagrams from the paraphrased kata, not from the book's drawings.
- No programming-language comparisons; PlantUML and Structurizr are named as tools only, never compared with a language.

1. FRONT MATTER
- Slug: `arch-diagramming-c4`
- Title EN: "Architecture diagrams: pick a zoom level, name every arrow"
- Title VI: "Sơ đồ kiến trúc: chọn mức zoom, đặt tên cho từng mũi tên"
- Description EN (138 chars, cap 180): "A diagram is an argument. Draw one sandwich chain at four zoom levels, label every arrow, add a key, and keep the source next to the code."
- Description VI (160 chars, cap 220): "Sơ đồ là một lập luận. Vẽ cùng một chuỗi sandwich ở bốn mức zoom, ghi nhãn cho mọi mũi tên, thêm chú giải và giữ file nguồn cạnh code, để người mới đọc là hiểu."
- Category `system-design`; tags ["software-architecture", "c4-model", "diagrams", "documentation"]; `cover` = landscape image (section 5).
- `sources`: book (FoSA 2nd ed., ch. 23, authors Mark Richards and Neal Ford), c4model.com pages used (see section 7), London Borough of Hackney playbook page and repo.

2. ANGLE
A new developer joins Silicon Sandwiches and is handed a photo of a whiteboard: boxes, arrows, one red box, nothing else. Which box is a program, which is a database, which is a company outside? The post answers: how do you draw a system so that a stranger reads it right the first time? Two ideas carry it. First, zoom: draw the same system at four levels (context, containers, components, code) and never show a part without its place in the whole. Second, honesty in the drawing: a title, a key, a label on every arrow, shape plus colour, never colour alone. The case shows a real public team that keeps those drawings as text files next to its docs, and where that habit has limits. For first-job developers: after reading, they can draw a context diagram of their own app in 20 minutes and spot what is wrong in someone else's.

3. OUTLINE (English about 2,500 words; at most 2 new terms per section; each section has a visual mirrored in VI)

Opening (~200 words)
- Hero: real photo, a sandwich-shop counter (section 5). Scene: the whiteboard photo with no key; "Do Not Erase" written on it. TL;DR Callout: draw at the zoom your reader needs, label every arrow, keep the source in the repo. Concept: diagram as an argument (explained, not counted as a term).

## The diagram nobody can read | Sơ đồ không ai đọc nổi (~280 words)
- Question: why does a diagram that looks tidy still fail?
- Scene: the whiteboard drawn on the page: six boxes, arrows with no words, one red box, a cylinder nobody explains. Three readers, three guesses (is the red box an error, a new service, a third party?). "An easily misinterpreted diagram is worse than no diagram" kept as the idea, in own words, no long quote.
- Visual: SVG `SwaBadDiagram` (the unreadable drawing, with numbered notes marking the five faults; own drawing).
- DEMO 1 `SwaDiagramDoctorDemo`: the reader clicks a fix (add title, add key, label the arrows, give a second cue to the colours, name the technology) and watches a "can a stranger read it" checklist go from 5 faults to 0. Uses `diagramIssues`.
- Concepts: key (legend), relationship label.

## Four zoom levels | Bốn mức zoom (~360 words)
- Question: how much of the system should one drawing show?
- Scene: a map. Country, city, street, building: you do not read street names on the country map. C4 does the same for software: context (the system as one box, with people and other systems around it), containers (the programs and data stores that run separately), components (the parts inside one container), code (classes; usually left to the editor). A container here is not a Docker container: it is anything that runs on its own or holds data (a web app, an API, a database). Who uses which level: managers and new hires the first, operations the second, developers the third.
- Visual: real photo pair, city aerial next to a sandwich-shop front (section 5), captioned as the same zoom idea in the world; SVG strip in the DEMO below.
- DEMO 2 `SwaC4ZoomDemo`: a slider from "context" to "components" over the Silicon Sandwiches model; boxes appear and arrows are rolled up so nothing contradicts the level above (a call inside the site disappears at container level; a call to the payment provider stays). A breadcrumb shows where you are ("Silicon Sandwiches > Ordering site > place-order"). Without JavaScript: three still frames. Uses `zoomView`, `breadcrumb`, `rollUpEdges`.
- Concepts: context diagram, container (C4 sense).

## Levels 1 and 2 for the sandwich chain | Mức 1 và 2 cho chuỗi sandwich (~380 words)
- Question: what does the first diagram of the chain look like, and what does the second add?
- Scene: level 1: customers, cooks, a delivery driver, the ordering site as one box; outside: a map service with traffic, payment providers, the promotions manager at head office. Every arrow says what flows ("sends order", "asks route and travel time", "charges card"). Level 2 opens the box: web app, order API in one deployable (modular monolith from post 9), one relational database; technology on every container; solid lines for "waits for answer", dotted for "fire and forget" (convention, not law; the key says so). A microkernel would add plug-in containers (one line, link to post 10).
- Visual: SVG `SwaSsContext` (level 1) and SVG `SwaSsContainers` (level 2); both with title, key, labelled arrows, shape plus colour, own drawings. Reader sees the same externals in both.
- Concepts: external system, protocol label (explained inline, not counted).

## Level 3 and the part that matters | Mức 3, phần quan trọng (~300 words)
- Question: when do you draw inside a container, and how do you not lose the reader?
- Scene: representational consistency in plain words: first the whole, then where the part sits, then the part. Draw component diagram of the one container that changes weekly: `place-order`, `payment`, `kitchen`, `delivery`, `menu` (names from post 9) with arrows saying who asks whom (post 7's rule: components, not entities). A small inset of the container diagram with the zoomed box outlined. Level 4 (code) skipped on purpose: the editor knows classes better than a drawing does.
- Visual: SVG `SwaSsComponents` (inset plus components, own drawing).
- Concepts: representational consistency; "code level" (one line, not a heavy term).

## Make every line say something | Mỗi nét vẽ phải nói được điều gì (~330 words)
- Question: what small habits make a drawing readable without the author in the room?
- Scene: six checks, each with one reason: title the diagram (type and scope); name every box (type, short description, technology); label every arrow, avoid "uses"; give lines one meaning (solid, dotted) and explain it in a key; shapes carry meaning (cylinder = data store) so colour is not the only cue; a diagram must stand alone without a talk. Colour: print in black and white, or imagine a colour-blind reader; if two boxes only differ by colour they merge.
- Visual: SVG `SwaKeyAndLines` (a model key panel and the six line styles, labelled; a good example of its own advice).
- DEMO 3 `SwaGreyscaleDemo` (small): a toggle "see it in greyscale"; boxes distinguished only by colour collapse into one grey; adding a shape or an icon makes them separate again. Uses `greyscaleSurvivors`.
- Concepts: unidirectional relationship (one arrow = one direction of intent), second cue.

## Hackney keeps its diagrams as text | Hackney giữ sơ đồ dưới dạng văn bản (~370 words, real case)
- Content: section 4. Scene: a London borough's IT team publishes the architecture of its social care system as a site; the diagrams are text files in the same repo as the docs, drawn with the C4 PlantUML library and rendered to SVG; levels 1 and 2 live in the architecture repo, level 3 "alongside the code". What this buys: a change to a diagram is a reviewed change with history, found where the work happens. What the repo also shows: the last diagram commit is 2022-02-22, the repo was archived read-only on 2024-04-03, and two arrows in the context source still read "TBD". The post says: text in git makes it easy to update, it does not make anyone update it; owners and dates matter more than the tool.
- Visuals: screenshot of the public playbook page showing the diagrams (credit "Made by HackIT", London Borough of Hackney), SVG `SwaDiagramAsCode` (text file in repo -> render step -> site page; levels 1-2 in the architecture repo, level 3 in each code repo; own schematic, no Hackney diagram redrawn).
- Honest limits: the site gives no reason for the choice and no statement about keeping diagrams current; nothing on the page proves the system still matches; the post does not call the diagrams stale, only frozen.

## Sketch first, keep the source later | Phác trước, giữ nguồn sau (~280 words)
- Question: when do you stop sketching and start keeping files?
- Scene: cheap sketches first (index cards, whiteboard, a photo) because the longer you spend on a drawing the harder you defend it (irrational artifact attachment, one example: a four-hour polished diagram vs a two-hour one). When the design settles, move the diagram into the repo as text, name an owner, put a date and a version in the title, and re-check it when a decision changes the system (the next post on decisions: a diagram shows what, a decision record shows why; the risk-storming post starts from a context diagram, so plain text for both). Other standards in one sentence each: enterprise modelling languages for company-wide landscapes; UML class and sequence diagrams still useful, most others not; pick one standard per company and allow reasonable exceptions.
- Visual: SVG `SwaSketchToSource` (timeline: whiteboard photo, shared sketch, text in repo with owner and date; what gets cheaper and what gets stricter).
- Concepts: irrational artifact attachment, diagram as code.

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)

Visual totals: 3 demos, 6 SVG figures, 3 real visuals (hero photo, zoom photo pair counted once, Hackney screenshot) = 12 in about 2,500 words (about 1 per 208 words, inside the 200-250 target).
Prefix `Swa*`; all demo logic in `src/components/demos/swa-c4-model.ts` (plain TS, no Astro/React imports; never reuse `swa-demo-model.ts` or another post's model file).
Build-in rules: EN+VI `aria-label` through sr-only `data-lang` spans; unique svg ids per render (no `<marker>` ids: arrowheads as plain polygons); no hyphens in JS identifiers; later posts only as plain text; quiz figure `alt` neutral; description lengths checked against the schema caps; figures themselves follow the advice (title, key, labelled arrows, shape plus colour, colour from site tokens, sentence-case labels, page font, no monospace).

4. REAL-WORLD CASE (verified 2026-12-02)
- What: London Borough of Hackney (HackIT), "Social Care System" architecture site and its GitHub repo `LBHackney-IT/social-care-architecture`. Facts fetched today:
  - Site https://playbook.hackney.gov.uk/social-care-architecture/ (HTTP 200): "central landing zone" to document and share the architecture of the Social Care System; footer "Made by HackIT"; four C4-based diagrams: system landscape, social care case management context, container, and deployment (AWS); each page has an "Edit this page" link to the repo.
  - Repo (GitHub API): created 2021-03-24, last push 2022-03-11, `archived: true` (the GitHub page says archived by the owner on 3 April 2024), no licence file (`license: null`), Docusaurus site that deploys to GitHub Pages on update of `main`.
  - `docs/process.md` (raw file): the process is meant to be "Collaborative and easy to contribute" and "Lightweight and flexible"; tools: C4 model; "Context and container diagrams (levels 1 and 2), will be defined and stored in this repository"; "Component diagrams (level 3), will be stored in the repository alongside the code"; diagrams "written using the PlantUML C4 Library"; local editing in VS Code with a PlantUML extension (settings in `.vscode/settings.json`), live editing on the PlantUML server.
  - `static/img/diagrams/`: four `.iuml` sources next to four rendered `.svg` files. Commit history for that folder: last commits on 2022-02-22 ("Update system landscape diagram to include core pathways", same for container and deployment; "Add Social Care Workflows to the system context diagram" on 2022-02-22 10:31 UTC), earlier "update diagrams" on 2022-01-21.
  - Source files carry the habits the post teaches: a `title` line, relationship text on every line ("Manage cases using", "Hourly CSV export of form data to S3"), a technology on every container ("Lambda, Next.js (React)", "Lambda, C#") with protocol on container lines ("JSON/HTTPS"), and a `SHOW_DYNAMIC_LEGEND()` call that adds the key. Two relationships in the context source are labelled "TBD" (Finance with Case Management and with Core Pathways). The container source says 57 Google Forms.
- Why it fits: first-party, public, the exact "diagrams as text next to docs" practice the series blurb asks for, shows all three levels split by where they live, and has honest imperfection (TBD arrows, archived repo) that makes the lesson about ownership, not tooling. Not used in posts 1-17.
- Honest limits (go into the post): the site states no reason for the choice and never says how diagrams are kept current; nothing proves the real system still matches the drawings after 2022; the repo is archived, so the post says "frozen", never "stale". The site says the system "was created as an interim system, in response to a loss of service": the post may quote that half-sentence, never explain what the loss was. No Hackney diagram is redrawn; the screenshot is of the public page with attribution. The repo has no licence: only the screenshot (public page) and short paraphrase are used, no file is copied.
- Sources opened (fetched 2026-12-02): https://playbook.hackney.gov.uk/social-care-architecture/ ; https://playbook.hackney.gov.uk/social-care-architecture/process (page text matches `docs/process.md`); https://github.com/LBHackney-IT/social-care-architecture ; GitHub API for repo metadata, `static/img/diagrams` listing and commit dates; raw `docs/index.md`, `docs/process.md` and the `.iuml` sources.
- Notation facts for the checklist, also fetched today: https://c4model.com/diagrams/notation (every diagram gets a title with type and scope; a key explaining shapes, colours, border styles, line types and arrowheads; every element has a type, a short description and, for containers and components, a technology; every line unidirectional and labelled with its intent, ideally avoiding single words like "Uses"; container-to-container lines name technology or protocol; colour not prescribed but consistent, with care for black and white printing and colour blindness; a diagram should stand alone "(mostly) understood without a narrative"). https://c4model.com/ : created by Simon Brown, site and examples under CC BY 4.0, the model is "notation independent" and "tooling independent". https://c4model.com/abstractions : the one-sentence nesting (system, containers = applications and data stores, components, code elements); the page does not say that a container is not a Docker container, so the post states that as its own plain-language clarification, not as a quote.
- Checked and rejected: UK Department for Education technical guidance, "Technology documentation sites" (https://technical-guidance.education.gov.uk/guides/technology-documentation-sites/): first-party and opened, but it only describes a Structurizr SaaS plus GitHub Actions export recipe; no date, no owner, no rationale, no example diagrams, so Hackney is stronger (kept as a possible one-line "another team does it too" only if Khang wants a second source). Energinet DataHub `opengeh-arch-diagrams`: the URL returned 404 when fetched, so nothing is claimed. 18F diagramming guide: host did not resolve. Structurizr docs ("Why as code?") and the DZone/codecentric/freeCodeCamp/Medium tutorials: tool or personal-blog material, not a team's own published diagrams. architecturediagram.ai "diagram drift" post: vendor selling a tool, claims not checked. Schibsted and Vend Polska post (search snippet says a diagram revisited a year later was outdated): not opened, so not used. London Borough of Hackney's second playbook pages: only the two above were needed.
- Unverified: why Hackney chose PlantUML; whether the diagrams are still accurate; who owned them; whether `static/img/diagrams` was updated after 2022-02-22 in another repo.

5. REAL IMAGES (licence read from the Commons API 2026-12-02; titles and descriptions only, agents cannot view images, so a person must look at each before use; a second round of Commons searches for a whiteboard photo was rate limited and returned nothing, so no whiteboard photo is proposed: the whiteboard is drawn as `SwaBadDiagram`)
- Cover and hero (landscape): `File:5 Brothers - Behind the Counter - 2016.jpg`, CC BY 2.0, 3249 x 2418, credit Cayobo (description: 5 Brothers Grocery and Sandwich Shop, Key West). Fallback with the same licence: `File:5 Brothers - Working behind the Counter 2019 - Key West Florida.jpg`, 5004 x 3252 (shows workers, so prefer the 2016 image for privacy). Pre-crop 16:10 landscape at import, then resize to 1600 wide.
- Zoom pair: `File:Aerial View of Bellingham, Washington.jpg`, CC BY-SA 4.0, 5302 x 3535, credit Nick Kelly / Faithlife Corporation (description: aerial view including the waterfront redevelopment and downtown); and `File:The Tasty sandwich shop in Harvard Square.jpg`, CC BY 3.0, 1920 x 1200, credit Davidputhenry (a diner restaurant in Cambridge, open from 1916 to 1997). Used only as "country, then street" scale pictures; captions never claim the places are Silicon Sandwiches.
- Screenshot (public page, attribution "London Borough of Hackney, HackIT"): the "Social Care System" playbook page above, taken with `fetch_real_image.py screenshot`, cropped to one diagram, resized to 1600 wide. If Khang prefers no screenshot of a third-party diagram, replace it with a `LinkCard` and keep the SVG.
- No photo is needed for the C4 diagrams or the key panel; they are drawn.

6. DEMO TEST PLAN (`node --test src/utils/swa-c4-model.test.ts`; the model file is `src/components/demos/swa-c4-model.ts`; tests live in `src/utils`, never beside the model)
- Data: a small typed model of the Silicon Sandwiches system (people, systems, containers, components, edges) kept in the module, own names, no book labels.
- `diagramIssues(diagram)`: input `{ title, hasKey, elements: [{ name, type, description, technology, cue }], edges: [{ from, to, label, direction }] }`; returns an ordered list of issue codes (`no-title`, `no-key`, `unlabelled-edge`, `vague-label`, `missing-technology`, `colour-only`). Tests: the "unreadable" sample returns exactly the five expected codes in a fixed order; the fixed sample returns an empty list; label "Uses" is `vague-label` and "Charges card" is not; a container without technology is flagged, a person without technology is not; same input gives the same output.
- `zoomView(level)`: levels `context`, `container`, `component`; returns visible elements and edges. Tests: counts grow from context to component; every edge endpoint exists in the same view (no dangling arrow); the set of external systems is identical at all three levels; asking for `code` throws a clear error ("code level is not drawn").
- `breadcrumb(level)`: returns the chain of enclosing names; test: component level returns three entries, ending with the chosen container; context returns one.
- `rollUpEdges(edges, level)`: aggregates edges to the level shown, drops edges inside one container at container level, merges duplicates. Tests: `place-order` to `payment` disappears at container level; `payment` to the payment provider becomes ordering site to the payment provider; two component edges to the same external system produce one container edge; exact expected output asserted.
- `greyscaleSurvivors(elements, mode)`: counts distinct visual classes; in `colour` mode boxes that differ only by hue are separate, in `greyscale` they merge unless shape or icon differs. Tests: three coloured same-shape boxes give 3 in colour and 1 in greyscale; adding distinct shapes gives 3 in both; empty list gives 0.
- No randomness, no DOM; invalid level or empty model throws a clear error.

7. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., Mark Richards and Neal Ford, ch. 23 (`~/.agents/skills/fosa/chapters/ch23-diagramming-architecture.md`; facts only: representational consistency, solid vs dotted lines, titles and keys, irrational artifact attachment, colour not the only signal; own wording and own drawings, no figure copied). Discussion questions for ch. 23 (appendix, `books/fosa/full_text.txt` lines 20693 to 20702: irrational artifact attachment, the four Cs, dotted lines, why title and key) as quiz seeds. Kata: Silicon Sandwiches.
- Web: c4model.com (home, `/diagrams/notation`, `/abstractions`; Simon Brown; CC BY 4.0), London Borough of Hackney social care architecture playbook and repo (section 4). Internal: posts 4, 7, 9, 10, 15.
- Not used: UK DfE guide (rejected above).

8. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 4 of 5 on the matrix (breadth ~2,500 words, several things to judge, work relevance, dependency for the risk-storming post and the summary; consequence moderate): size 40 as the series default for a Practice post; Khang can drop to 20 if he sees it as a light topic.
- Figures (8 or more, `src/components/quiz/figures/Saq18*.astro`, own drawings, one per set): a context diagram where every arrow reads "uses" (what is missing); a container diagram with one box without technology and one dotted line (what does dotted mean here); a diagram whose boxes differ only by hue (what happens in black and white); a component diagram where one arrow leaves the container (which level does it belong to); a zoom pair with one external system missing at the lower level (which rule is broken); a diagram with a key that explains four of five shapes (which one is unexplained); a sketch next to a polished version of the same design (which is easier to change, who defends which); a text source file beside its rendered picture with one arrow marked TBD (what should the team do).
- Figure `alt`: neutral caption of what is drawn ("Five boxes joined by arrows; one arrow is dotted"), never the flaw or the answer.
- Book seeds moved into new settings (a clinic booking app, a library loan system, a warehouse scanner): why an irrational attachment to a diagram hurts; the four zoom levels and who reads each; what a dotted line means; why a title and a key are always needed; why show the whole before the part; why colour alone fails; solid vs dotted lines; when to polish.
- Six shapes mixed per set (name the cost, does it still hold, what drives the design, why did it seem right then, what is missing, head to head): "what is missing" fits the figures best; "head to head": whiteboard photo vs text in the repo for a team of four; "does it still hold": a text diagram nobody has touched for two years.
- Anti-bias script (run before reporting): count the longest option per language separately for EN and VI; correct option the longest in at most 9 of 36 single-answer questions in EACH language; answer letters spread across a-e (report count per letter). Wrong options real misconceptions with `whyWrong`; no letter references in explanations; no AI in stems; at most a quarter on Hackney facts or Silicon Sandwiches facts.
- Case track: Hackney (a text diagram with a TBD arrow and an archived repo: what can you and can you not conclude) and a day at Silicon Sandwiches (a teammate's container diagram that labels a database "the cloud" and never names the technology).

9. OPEN QUESTIONS FOR KHANG
- Hackney (first-party, public, honest limits: no stated rationale, repo archived, "frozen" not "stale") as the case? The alternative is the UK DfE guide, which has no example diagrams, date or owner.
- Screenshot of Hackney's public page (repo has no licence) or only a `LinkCard` plus my own schematic? I lean to LinkCard if you are uneasy about third-party diagrams.
- Three demos (doctor, zoom, greyscale) in 2,500 words: merge greyscale into the doctor demo if the post runs long?
- Quiz size 40 or 20 for a Practice post that is lighter on trade-offs?
- Hero and zoom photos are title-and-description only: a person must look at each before use (Key West counter, Bellingham aerial, Cambridge diner).
- The container diagram follows the modular-monolith variant (post 9) and mentions the microkernel in one line: agree?


---
Status 2026-12-02: APPROVED by Khang (Hackney as proposed; no screenshot of Hackney's page (no licence), LinkCard plus own SVG; quiz 40 questions; other open points follow the recommendation).
