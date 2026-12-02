# Proposal for post 7 (Software Architecture series)

Drafted 2026-12-02 (book-to-post Steps 1, 2, 4). Status: awaiting Khang's approval. Nothing written under `src/`.

STEP 4 PROPOSAL: post 7 of 21, `arch-component-based-thinking` (act Foundations, book ch. 8, kata Going, Going, Gone "GGG" (book's own))

Checked first:
- Post 1 (`arch-big-picture`) introduced GGG and its auction/payment queue demo (`SwaPaymentTradeoff`). Post 6 (`arch-quantum-scope`) drew Going Green into quanta and opens with Shopify. Post 3 owns modules, cohesion, afferent/efferent coupling and temporal-style connascence terms; post 4 owns how characteristics are found; post 5 owns fitness functions (it already guards GGG's structure). Post 7 recaps none of that in more than one sentence each and links back.
- Later: layered vs domain partitioning is post 8 (`arch-monolith-or-distributed`) and post 9; bounded contexts are post 13. Post 7 stays at logical components inside one system and does not pick a physical style.
- `grep` for "Entity Trap", "Demeter", "actor" in `arch-*.mdx` still to be run by the writer; I only skimmed headings.

1. FRONT MATTER
- Slug: `arch-component-based-thinking`
- Title EN: "Finding components: start from who does what, then split by what each part needs"
- Title VI: "Tìm component: bắt đầu từ ai làm gì, rồi tách theo thứ mỗi phần cần"
- Description EN (about 170 chars): "Before choosing services or layers, list the actors and their actions, drop them into buckets, and split a bucket when its users need different things. Shown on a live auction."
- Description VI (about 200 chars): "Chưa cần chọn service hay layer. Cứ liệt kê ai làm gì, bỏ vào các cái xô, rồi tách xô nào mà người dùng cần những thứ khác nhau. Minh họa trên một sàn đấu giá trực tiếp."
- Category: `system-design`
- Tags: ["software-architecture", "components", "logical-architecture", "law-of-demeter", "architecture-katas"]

2. ANGLE
For a developer in the first two years: the GGG team has the brief and no code. Where do you begin? Not with tables or services. Write who uses the system and what they do, give each action a home (a bucket named for its job), check each bucket reads as one job, then notice that the auctioneer and the bidders need very different things from the same bucket. The post is a loop the reader can run on their own feature on Monday.

3. OUTLINE (English body about 2,500 words; at most 2 new terms per section; each section has its visual, mirrored in the VI block)

Opening (no heading)
- Hero (real image): an architect's floor plan or a house plan on a table, Wikimedia Commons; metaphor: rooms before wiring. Licence checked in Step 6.
- Hook (kata scene): day one at GGG. A teammate opens the database design and says "so we need Bidder, Item, Auction, Payment managers". It looks tidy. By the end, the post shows why that list tells nobody where the live-bid code goes. Four questions, TL;DR Callout, Concepts box with 1 term: "logical component".

## Rooms, not wiring | Căn phòng, chưa phải dây điện (~300 words)
- Question: what is a component, and why draw it before choosing services?
- Scene: the same GGG code could end up in one app or six services; the folder layout is what the team lives with every day. A component is a folder or namespace with one business job.
- Visual: SVG `SwaLogicalVsPhysical`: one set of component boxes on the left, three different physical packagings on the right (one app, three services, a layered stack).
- Concepts: logical architecture, physical architecture.

## Who does what | Ai làm gì (~450 words)
- Question: how do you guess the first components when you know least?
- Scene: list GGG's actors (bidder, auctioneer, and "the system" for work nobody clicks) and their actions in our own wording; each action goes in a bucket. Short note on the workflow route as the other starting point (follow the happy path step by step) and when it fits better.
- Visual: SVG `SwaActorsToBuckets`: three actor lanes, action chips, arrows into empty named buckets.
- DEMO 1 `SwaBucketSortDemo` ("Give every action a home"): the reader drags 9 action cards into buckets; reuse (one bucket serves two cards) is highlighted; an orphan card or a bucket with one vague name gets a hint. Seeded start; logic in `swa-demo-model.ts`.
- Concepts: actor, action (the "empty bucket" idea).

## The Entity Trap | Cái bẫy entity (~400 words)
- Question: why not make one component per table?
- Scene: the teammate's four "Manager" components. Ask "where does the code for 'a bid arrives while the item is being sold' live?" and the answer is "in three of them". Names ending in Manager, Handler, Engine, Processor are a smell. Exception in one line: a pure create/read/update/delete app needs a CRUD tool, not an architecture.
- Visual: SVG `SwaEntityVsActions`: left, entity boxes with one story arrow crossing three; right, job-named buckets with the same story in one. Our own drawing, GGG content.
- Concepts: Entity Trap, naming smell.

## One job per component | Một component, một việc (~450 words)
- Question: how do you know a bucket has too much in it?
- Scene: write a one-line role statement for each bucket. Count the "and", "also", "in addition", commas. A GGG `Auction Session` that starts auctions, takes payment, sends emails and ranks bidders fails. Split out `Payment` and notification. Cohesion is the post-3 idea; here it becomes a ten-second check.
- Visual: SVG `SwaRoleStatement`: a role sentence with conjunctions circled, before and after a split.
- Demo (small, inside Demo 1 as a second step): the reader writes nothing; they pick which of three role statements is a problem. Optional.
- Concepts: role-and-responsibility statement.

## Split by what each part needs | Tách theo thứ mỗi phần cần (~550 words)
- Question: when do two users of one bucket mean two buckets?
- Scene: one `Bid Capture` serves thousands of bidders and one auctioneer. A bidder who drops loses one bid; the auctioneer who drops stalls the whole room. So the bucket splits: one scales, one never drops. Link to post 4 (characteristics) and post 6 (what quanta this creates). We do not copy the book's component table or figure; our own component set and drawing.
- Visual: SVG `SwaSplitByNeeds`: before/after of the capture bucket with needs tags on each side.
- DEMO 2 `SwaSplitByNeedsDemo` ("Should this bucket split?"): the reader moves per-actor sliders (how many users, cost of a dropped connection, how fast rules change) for a chosen bucket; the model shows "one component is fine / split" with the reason, and a note when the two actors differ by more than a set margin. Model tests: same needs give "no split"; a 1000x user gap with a high drop cost gives "split"; margin edge cases; deterministic seeded first render.
- Concepts: split by characteristic, least worst design (one line, links to post 2).

## Who knows about whom | Ai biết gì về ai (~350 words)
- Question: what happens when one component knows too much about the others?
- Scene: `Auction Session` calls `Payment`, then tells `Bid Tracker` to close, then tells `Notifier` to email, then tells `Item Pricing` to reprice. Law of Demeter: a component should know little about others. Moving the "what happens after a sale" knowledge into one place lowers one count and raises another; coupling moves, it is not removed. Incoming vs outgoing counts as in post 3, plus one timing example (payment must run before shipping).
- Visual: SVG `SwaWhoKnowsWhom`: a hub-and-spoke before, a chained after, with in/out counts on each box.
- Concepts: Law of Demeter, temporal coupling (second term only if post 3 did not define it; check).

## Never finished | Không bao giờ xong (~250 words)
- Question: how do you keep components from rotting after day one?
- Content: the loop (guess, fill, check one job, check needs, restructure) repeated on every feature; do not perfect buckets when you know least. The real case (below) shows a team doing this on a codebase millions of lines big, and enforcing it with a check (post 5 link).
- Visual: SVG `SwaComponentLoop`: five-step loop with GGG labels. Real visual: screenshot of GitLab's ADR page (cropped to the decision lines, with credit), licence per GitLab handbook (to be checked in Step 6).

## Key takeaways (4–5 bullets) and ## Review questions (5, each naming its section). No visuals.

Visual totals: 2 demos, 7 SVG figures (about 1 per 200-250 words in a 2,500-word body; code and terminal not counted), 2 real visuals (hero, GitLab ADR crop). Prefix `Swa*`; model in `swa-demo-model.ts`, tested with `node --test`.

4. REAL-WORLD CASE
- What: GitLab's "Modular Monolith ADR 002: Define bounded contexts" (dated 2024-05-07).
  - It chooses to split the application into top-level modules ("bounded contexts") using product categories as a starting guide.
  - It rejects mirroring the org chart, because product categories change ownership often and ownership changes should only relabel modules.
  - It states "Coupling and complexity are directly correlated to business logic and product structure."
  - Outcome: the list of contexts is defined in code, enforced with RuboCop, with Staff+ engineers reviewing changes to the list, aiming at a fully namespaced monolith.
- Why it fits: a public, dated decision about how to find components (by what the product does, not by tables or by who owns them), with a stated reason and a check that guards it. Matches the post's loop. Not Shopify, which post 6 already used.
- Verified: I read the ADR text through the raw handbook source: https://gitlab.com/gitlab-com/content-sites/handbook/-/raw/main/content/handbook/engineering/architecture/design-documents/modular_monolith/decisions/002_bounded_contexts_definition.md
- Public page (opened, but its body was beyond the fetch tool's text limit, so not read there): https://handbook.gitlab.com/handbook/engineering/architecture/design-documents/modular_monolith/decisions/002_bounded_contexts_definition
- UNVERIFIED: the repo size ("millions of lines"), the number of contexts, and the working group's exact outcomes. Do not state them until the writer reads the parent design doc (https://handbook.gitlab.com/handbook/engineering/architecture/design-documents/modular_monolith/) from its raw source.

5. SOURCES
- Book: Fundamentals of Software Architecture 2nd ed., ch. 8 (main); ch. 3 (coupling counts), ch. 7 (quanta link). Checked in `~/.agents/skills/fosa/chapters/ch08-component-based-thinking.md`: workflow vs actor/action, Entity Trap, role statements, characteristics split of GGG, Demeter example. Writer must re-check against `books/fosa/full_text.txt` before quoting.
- GitLab ADR above.

6. QUIZ SIZE: 40 (8 sets), domain human, matrix v2. Score 4 of 5.
- Breadth: TRUE (about 2,500 words, six topics). Consequence: FALSE. Dependency: TRUE (posts 8-9, 11, 14 map components onto styles). Several things to judge: TRUE (names, splits, who knows whom). Work relevance: TRUE.
- Figure questions: at least 8, at least 1 per set (drawn: component boxes with a story crossing three entities, a bucket with conjunctions, a hub with in/out counts, a before/after split, a dependency chain).
- Book-seeded questions: ch. 8 discussion questions in the appendix of `books/fosa/full_text.txt` (lines 20399-20760), rewritten in our own words and moved to Silicon Sandwiches, Going Green or a clinic booking app. Reader-memorising-the-example must fail them.
- The case track includes GitLab's choice ("why not use the org chart?") and a teammate's component list with Manager names for a "what's missing" question.

7. RISKS AND OPEN POINTS
- Overlap: do not repeat post 3's cohesion/coupling definitions beyond one sentence; do not reuse `SwaPaymentTradeoff`.
- Book fidelity: the book's component table and GGG figures must not be copied. Our component names for GGG must differ in wording and in drawing; the split idea is the book's and is credited once in References, not framed as a chapter.
- Book vs web: the book calls the Actor/Action approach its default; GitLab chose product categories instead. Present this as two ways of starting, not a contradiction.
- Open questions for Khang: (1) Is GitLab acceptable as the case, or do you want a Shopify/Uber one despite the reuse? (2) Keep the optional second step in Demo 1? (3) Step 3 (your own experience with components) is not collected; no personal story assumed.
- Hero and ADR screenshot: candidates; licence to be checked in Step 6.


---
Status 2026-12-02: APPROVED by Khang (case as proposed; other open points follow the recommendation).
