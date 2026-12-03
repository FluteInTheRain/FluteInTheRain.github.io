# Proposal for post 9 of 21 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing under `src/` touched.

STEP 4 PROPOSAL: post 9 of 21, `arch-layered-and-modular-monolith` (act Styles, book ch. 10 and 11)

Checked first:
- Post 8 (`distributed`, not yet written) owns "technical vs domain partitioning" and the distributed fallacies. This post uses both words in one plain sentence each and links forward/back; it does not teach the fallacies.
- Post 3 owns coupling and connascence, post 5 owns fitness functions (ArchUnit, `FreezingArchRule`, a layer rule for the auction site: `arch-fitness-functions-governance`, "Guarding the structure"), post 6 owns the quantum, post 7 owns components. Here we reuse those words and only show how a style leans on them.
- `backend-layered-architecture` already walks through a three-layer Python/FastAPI-style split in code (sections "Three boxes, one job each", "One direction only"). This post links it as "the code-level version" and shows no layer code of its own beyond a package tree.
- No published `arch-*` post covers sinkhole, open/closed layers or module communication.

1. FRONT MATTER
- Slug: `arch-layered-and-modular-monolith`
- Title EN: "Layered or modular monolith: the two cheapest ways to start, and where each one hurts"
- Title VI: "Layered hay modular monolith: hai cách bắt đầu rẻ nhất, và chỗ mỗi cách bắt đầu đau"
- Description EN (about 170 chars): "Slice one program by technical layer or by business domain. See what each slicing makes cheap, what it makes painful, and how Shopify kept a huge monolith from turning to mud."
- Description VI: "Cắt một chương trình theo tầng kỹ thuật hay theo nghiệp vụ? Bài này cho thấy mỗi cách rẻ ở đâu, đau ở đâu, và Shopify giữ một monolith khổng lồ khỏi thành bãi bùn như thế nào."
- Category `system-design`; tags ["software-architecture", "layered-architecture", "modular-monolith", "monolith"]

2. ANGLE
A developer in a first job is told "just start building the Silicon Sandwiches ordering site, we launch in six weeks, three developers". Two sensible one-program designs exist. The post shows the shape of each, why both are cheap, which kind of change makes each one hurt (a technical change vs a business change), and the guardrails that keep either from decaying. Ratings are used as facts in words ("layered is rated 1 of 5 for deployability and 5 of 5 for simplicity"), never as the book's table.

3. OUTLINE (English about 2,500 words; at most 2 new terms per section; every section has a visual mirrored in VI)

Opening (no heading, ~220 words)
- Hero: real photo of a layered object people know (a stack of sedimentary rock layers or a multi-storey parking structure; Wikimedia Commons, licence to be checked in Step 6). Metaphor: each floor does one job.
- Kata scene: three developers, one shop, six weeks, small budget. Which folder structure on day 1? Four questions the post answers, TL;DR Callout, Concepts: "monolith" (one deployable unit).

## Horizontal slices | Cắt ngang theo tầng (~380 words)
- Question: what does a layered system look like, and why is it everyone's default?
- Scene: "mark a sandwich as ready". Screen code formats, business code decides, persistence code fetches, the database stores. Plain words first. Mention the common four layers and that small systems merge to three; link `backend-layered-architecture` for code.
- Closed layers and layers of isolation: a request passes through each layer in turn, so one layer can be swapped (new screen framework) without touching the rest.
- Visual: SVG `SwaLayerStack`, our own stack for a sandwich shop with the "ready" request falling through it, one arrow per hop. Real image: none.
- Concepts: layer (technical partition), closed layer.

## One feature, every floor | Một tính năng, đụng mọi tầng (~420 words)
- Question: what does a business change cost in this layout?
- Scene: "add loyalty points to every order". Screen, rules, queries and tables all change, in four places of the code, owned by whoever owns each layer. One three-line change still means redeploying the whole program with unrelated work bundled in. Use ratings in prose: modularity, maintainability, deployability, evolvability all at 1 of 5 for layered.
- Visual: SVG `SwaFeatureThroughLayers`, a vertical bar through four layers with the files touched highlighted.
- DEMO 1 `SwaSliceDemo` ("Add a feature: how many places change?"). Reader picks a change from a short list (loyalty points, swap the screen framework, change the database vendor, new delivery fee rule), and a toggle: sliced by layer or by domain. The demo highlights touched folders, counts them, and shows how many people must coordinate. Shows the honest result: technical changes favour layers, business changes favour domains. Data is seeded and deterministic; logic in `swa-layered-model.ts`.
- Concepts: technical partitioning, deployment unit.

## When layers leak | Khi các tầng rò rỉ (~420 words)
- Question: how do you tell that the style no longer fits?
- Content: the Architecture Sinkhole, requests that pass through layers doing nothing. The 80-20 rule: about 20% pass-through is normal; about 80% says the wrong style (or open some layers). Layers that are open on purpose: a shared Services layer below Business, marked open, so Presentation cannot reach it but Business can skip it. Rule of thumb: write down which layers are open and why.
- Visual: SVG `SwaSinkholeFlow` (requests as lines, those with no logic faded). DEMO 2 `SwaSinkholeDemo` ("Count the pass-through requests"). A fixed log of 30 sandwich-shop requests, the reader marks each as "has logic" or "just passes through"; the demo shows the ratio and a verdict band (fine / watch / wrong style). A second toggle opens one layer and shows what that costs (a rule that can no longer be guaranteed). Model functions: `sinkholeRatio`, `verdict`, `canCall(layer, from, openLayers)`.
- Concepts: architecture sinkhole, open layer.

## Keeping the rules alive | Giữ cho quy tắc sống (~230 words)
- Question: how do layer rules survive month six?
- Scene: a screen developer reads the database "for speed". Pointer to post 5 and its ArchUnit rule; here only one new idea: the rule for open/closed layers is the same kind of check, and the book says tooling for this style is mature. Short code block (3 lines of rule in prose-style pseudo-config), no new library tutorial.
- Visual: SVG `SwaSkipLayerCheck`: a red arrow from Presentation to Persistence caught by a build check.
- Concepts: none new.

## Vertical slices | Cắt dọc theo nghiệp vụ (~380 words)
- Question: what changes if the top-level folders are domains instead of layers?
- Scene: SS app as modules `PlaceOrder`, `Payment`, `Kitchen`, `Delivery`, `Menu` (own names, not the book's EasyMeals). Same code, different top-level: module first, layers inside it only if wanted. Still one deployable unit, usually one database. Ratings as facts: modularity, maintainability, testability, deployability and evolvability all rise from 1 to 2; scalability, elasticity, fault tolerance stay at 1; still one quantum (post 6). A module is a future service: boundaries drawn now make a later split cheaper (forward link to the service-based post).
- Visual: SVG `SwaTwoSlicings` showing the same 12 boxes grouped by layer and by domain. A package tree as a plain code block.
- Concepts: module, domain partitioning.

## Modules that talk too much | Module nói chuyện quá nhiều (~380 words)
- Question: how does a modular monolith decay, and what stops it?
- Content: over-reuse and chatter lead to an unstructured monolith (Big Ball of Mud). Two layouts: one repo with top-level folders (simple, needs strict checks) or each module as its own library (clean edges, can slide into library-version trouble). When modules must talk: directly, or through a mediator that only it knows all of them. Three automated guards in words: every package starts with a module name; cap incoming plus outgoing links per module; forbid named pairs (`PlaceOrder` must not call `Delivery`). Warning signs the monolith is "too big": changes slow, one fix breaks another area, developers step on each other, slow startup.
- Visual: SVG `SwaModuleChatter` (tidy graph vs tangled graph, same six modules). SVG `SwaMediatorVsDirect`.
- Concepts: mediator, big ball of mud.

## Shopify: the monolith that kept its walls | Shopify: monolith vẫn giữ tường (~380 words, real case)
- Content: see section 4. 2.8M lines of Ruby, hundreds of developers, dependency graph where each component depended on over half of the others; fix was tooling plus people, not a rewrite (Packwerk).
- Visuals: real screenshot of the Shopify Engineering Packwerk post (figure with `sourceUrl`); SVG `SwaDenseVsLayered` (dependency matrix: dense before, sparse after; schematic only, no invented counts). Reader takes away "a monolith can have walls; walls need a check that fails the PR".

## Which one on day one | Chọn cái nào ngày đầu (~220 words)
- Question: layered or modular monolith for the six-week, three-developer start?
- Rule: most changes are business changes and the team is cross-functional: modules. Mostly technical changes (swap UI, swap database often), or a team already split by layer: layers. Both are wrong for heavy load or high availability (one quantum, one-star scalability and fault tolerance). Visual: SVG `SwaPickStyle`, a two-question decision strip, in our own wording.

## Key takeaways (5 bullets), ## Review questions (5, each naming its section)

Visual totals: 2 demos, 9 SVG figures, 2 real visuals (hero, Packwerk screenshot): 13 in about 2,500 words, roughly 1 per 190 words.
Prefix `Swa*`; demo logic in `src/components/swa-layered-model.ts` (plain TS, no Astro/React imports).

4. REAL-WORLD CASE (verified 2026-12-02)
- What: Shopify's core app is a Rails monolith, in development since at least 2006, with over 2.8 million lines of Ruby and 500,000 commits (Sept 2020). Instead of splitting into services, they carved it into components (37 in the main monolith) and built Packwerk, which runs in pull requests and rejects changes that cross a component boundary. A dependency check found every component depended on over half of the others, with circular dependencies. Existing violations go on a per-package "deprecated references" list to be worked down while new ones are blocked. Shopify still split out two pieces on purpose: storefront rendering (high-throughput, read-only) and credit card vaulting (isolate sensitive data).
- Why it fits: real, sourced, a first-hand "we kept the monolith" case for the modular style; mirrors the book's own governance advice and the freeze idea from post 5.
- Sources opened (all fetched 2026-12-02):
  - https://shopify.engineering/shopify-monolith ("Under Deconstruction: The State of Shopify's Monolith", 2020-09-16)
  - https://shopify.engineering/enforcing-modularity-rails-apps-packwerk (2020-09-23; six Rails apps, core with 48 packages)
- Unverified / watch: the two articles are from 2020 (counts of components differ: 37 vs 48 packages); the post says "in 2020" and gives no present-day numbers. Not checked: whether Shopify has changed this since.

5. DEMO TEST PLAN (`node --test src/components/swa-layered-model.test.ts`)
- `touchedFolders(change, slicing)`: loyalty points touches 4 layers by layer and 1 module by domain; swap-database touches 1 layer by layer and every module by domain; results deterministic.
- `sinkholeRatio(log)`: empty log returns 0 and does not divide by zero; 6 of 30 pass-through = 0.2; verdict boundaries at exactly 0.2 and 0.8 (decide inclusivity in the test).
- `canCall(from, to, open)`: closed layer blocks skipping; opening Services allows Business to Persistence but still blocks Presentation to Services.
- Log/seed contains no randomness; same input twice gives same output.

6. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 10 and 11 (`~/.agents/skills/fosa/chapters/ch10-layered-architecture.md`, `ch11-modular-monolith.md`; star values read from the figures into `style-ratings.md`, used as facts only). Discussion questions (appendix, `books/fosa/full_text.txt` lines 20399-20760) are seeds for the quiz.
- The two Shopify Engineering posts above.
- Internal: `backend-layered-architecture`, `arch-fitness-functions-governance`.

7. QUIZ PLAN: 40 questions (8 sets), v2, domain `human`, tracks interview + case. Score 5 of 5: breadth (about 2,500 words), consequence (a wrong style choice is expensive to undo), dependency (posts 10-14 compare themselves with these two), several things to judge, work relevance.
- Figures (at least 8, one per set, files `src/components/quiz/figures/Saq09*.astro`, our own drawings): a request-flow with an unmarked skip arrow; a layer stack with one open layer and a forbidden call; two package trees to classify; a dependency graph with a cycle; a 30-request log chart for the 80-20 rule; module graph with one mediator; two feature-change diagrams (which slicing fits); a "too big" symptom timeline.
- Book seeds, rewritten and moved to new settings (a clinic booking app, a school timetable, a small online shop, other katas): open vs closed layer; layers of isolation and its payoff; what a sinkhole is and how to measure it; why testability is only 2 of 5; modular monolith vs layered; peer-to-peer vs mediator; the three common risks of a modular monolith.
- At most a quarter on the post's own examples (Shopify facts, SS scenes). Case track: Shopify and a day at SS (a proposal, a package tree or a rule note with the flaw). No AI in stems.

8. RISKS AND OPEN POINTS
- Book figures: the layer stack, the open/closed layer picture, the EasyMeals module table and the star charts are the book's. We draw our own (sandwich shop, own module names, own labels) and never print the rating table.
- Overlap with `backend-layered-architecture`: avoid repeating its dependency-direction code; link it once and skip FastAPI code here.
- Overlap with post 8: partitioning vocabulary is one sentence; post 8 teaches it.
- Numbers: the 80-20 rule is the authors' rule of thumb, not a study; say so.
- The book rates modular monolith modularity only 2 of 5. State it plainly; avoid sounding like an advert for modules.
- Step 3 (Khang's own layered/modular experience) not collected; no personal story assumed.


---
Status 2026-12-02: APPROVED by Khang (case as proposed; other open points follow the recommendation).
