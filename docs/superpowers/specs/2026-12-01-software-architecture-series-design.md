# Software Architecture series: design

Date: 2026-12-01. Status: draft for Khang's review.
Book: *Fundamentals of Software Architecture*, 2nd edition (Mark Richards, Neal Ford, O'Reilly, March 2025), 27 chapters in 3 parts.

## Intent

Khang just bought the book and wants a seventh blog series that does two jobs:

1. **Self-review.** Writing the series is how he studies the book; every post ends with a review quiz like the other series.
2. **Teach other readers.** The posts follow the book's outline but add real-world cases and articles from the web to explain further or show the idea applied.

Same voice, layout and rules as the existing series (`.claude/skills/book-to-post/`, `AGENTS.md`).

## Decisions taken with Khang (2026-12-01)

| Decision | Choice |
|---|---|
| Through-line | **Option B: the book's own architecture katas.** Each post is anchored on one kata. Chapters that have no kata borrow the closest one so the story never breaks. Each post also brings one real-world case from outside the book. |
| Posts that overlap existing ones | Write them in full anyway (layered → `backend-layered-architecture`, event-driven → `event-sourced-order-view`); link the older post as further reading. |
| Extra posts | Add an **Intro** (the big picture: the map of what the series covers) and a **Summary** (everything learned, tied together). |
| Vietnamese | After the normal Step 7 humanizer pass, run the `humanizer:humanizer` skill **again on the `<Vi>` blocks only**, so the Vietnamese reads like a person wrote it, not a translation. |
| Visuals | This is a system-design book, so posts lean hard on figures, diagrams and interactive demos (targets below). |
| What "the frame" is | **Approach 1:** a real series on the site (entry in `src/data/series.ts`, cover, reading map, paths) plus 21 draft post stubs with outlines. Khang reviews it in `npm run dev`. Full posts come later, one by one, through `/book-to-post`. |

## Approaches considered for the frame

1. **Frame on the site** (picked). Series entry plus 21 `draft: true` stubs. Khang sees the cover page, reading map and "soon" posts exactly as readers will. Cost: some rework if the post split changes a lot later.
2. **Outline document only.** A spec listing the posts and outlines, nothing on the site. Cheap to edit, but cannot be seen as a reader sees it.
3. **Frame plus one finished pilot post.** Locks voice and visual density early, but takes much longer and needs the whole `book-to-post` flow first. Deferred: the pilot becomes the first post written after the frame is approved.

## The three katas (the cast)

A kata is a short practice design problem with four fixed sections: description, users, requirements, additional context (book ch. 5). The series paraphrases them; it never copies the book's kata text or figures.

| Kata | The problem, in one line | Book chapters that use it |
|---|---|---|
| **Silicon Sandwiches** (SS) | A national franchised sandwich chain adds online ordering: pickup or delivery, maps with traffic, national and local promotions, several ways to pay, plans to go overseas. | 5, 9, 19, 23 |
| **Going Green** (GG) | A business that buys used electronics through kiosks and a website: quote, receive, assess the device, pay, then recycle or resell; plus reports. | 7, 13, 14 |
| **Going, Going, Gone** (GGG) | An online auction with live video, a live bid stream, online and in-room bidders, an auctioneer, payment. | 8, 15, 19, 21 |

Where a kata is *borrowed* (the chapter itself uses loose examples), the table below says so.

The kata-to-chapter mapping was checked on 2026-12-01 by grepping a `pdftotext` export of the PDF for each kata name and matching line numbers against chapter start lines.

**Source for the stubs (AI's call):** stubs are written from the book itself, not from memory. Step 1 of the plan copies the PDF into `books/` (gitignored, never committed) and runs `/book-to-skill` (answer *skip* to publishing); the stub headings, kata scenes and `<Concepts>` terms are drawn from the resulting chapter files.

## Series shape: 21 posts in 5 acts

Series id `software-architecture`, cover title "Software **Architecture**" in the style of the others (exact wording is the builder's call). Category `system-design`. Every slug starts with `arch-` so the posts group together in `src/content/blog/`.

| # | Act | Post (working topic) | Book ch. | Kata | Real-world case to research (candidate, verify before use) | Overlap link |
|---|---|---|---|---|---|---|
| 0 | Start | **Intro: the big picture** (what architecture is, the map of the series, meet the three katas) | 1 | all three | AWS Well-Architected, Thoughtworks Technology Radar | |
| 1 | Foundations | Thinking like an architect (architecture vs design, breadth over depth, trade-offs) | 2 | SS (borrowed) | Thoughtworks Radar as a breadth tool | |
| 2 | Foundations | Modularity: cohesion, coupling, connascence | 3 | SS (borrowed) | Connascence.io, Jim Weirich's talk | |
| 3 | Foundations | Architecture characteristics: defining and finding them | 4, 5 | SS (book) | ISO/IEC 25010 | |
| 4 | Foundations | Measuring and governing: fitness functions | 6 | GGG (borrowed) | ArchUnit, Netflix Chaos Monkey | |
| 5 | Foundations | Scope: the architecture quantum | 7 | GG (book) | | |
| 6 | Foundations | Component-based thinking | 8 | GGG (book) | Domain-driven design bounded contexts | |
| 7 | Styles | Monolith or distributed? The fallacies of distributed computing | 9 | SS (book) | Peter Deutsch's fallacies, Segment's "goodbye microservices" | |
| 8 | Styles | Layered and the modular monolith | 10, 11 | SS (borrowed) | Shopify's modular monolith | `backend-layered-architecture` |
| 9 | Styles | Pipeline and microkernel | 12, 13 | GG (book, microkernel) | Unix pipes, VS Code / Eclipse extensions | |
| 10 | Styles | Service-based architecture | 14 | GG (book) | | |
| 11 | Styles | Event-driven: broker and mediator | 15 | GGG (book) | LMAX, Kafka-based systems | `event-sourced-order-view` |
| 12 | Styles | Space-based: surviving load spikes | 16 | GGG (borrowed) | Ticketing / flash-sale systems | |
| 13 | Styles | SOA and microservices | 17, 18 | GG (borrowed) | Amazon Prime Video moving back to a monolith, Uber DOMA | |
| 14 | Styles | Choosing a style, and patterns (hexagonal, orchestration vs choreography) | 19, 20 | SS + GGG (book) | | |
| 15 | Practice | Architecture decisions and ADRs | 21 | GGG (book) | adr.github.io, Michael Nygard's ADR post | |
| 16 | Practice | Analyzing risk: the risk matrix and risk storming | 22 | GGG (borrowed) | | |
| 17 | Practice | Diagramming: C4 and friends | 23 | SS (book) | c4model.com | |
| 18 | Practice | Making teams effective; negotiation and leadership | 24, 25 | GG (borrowed) | Team Topologies | |
| 19 | Practice | Architectural intersections and the laws, revisited | 26, 27 | all three | Generative AI in architecture work | |
| 20 | Wrap-up | **Summary: everything in one picture** (each kata redesigned end to end with what the series taught, a style-picking cheat sheet) | all | all three | | |

**Numbering in reader-facing text is 1-based** (fixed 2026-12-01 after review): the site's series UI shows "Part 1 of 21" for the intro, so posts and figures say "post N" with N = the table's # + 1 (intro = post 1, ADRs = post 16, summary = post 21). The # column above stays 0-based as an index only.

Acts (map columns): `start` (post 0), `foundations` (1–6), `styles` (7–14), `practice` (15–19), `wrap-up` (post 20). Go already uses five acts, so the map handles it.

`builds` (the "builds on" hints) follow the book's order within an act; styles posts build on 7 (monolith vs distributed); post 14 builds on 7–13; post 20 builds on 14, 15, 19. The exact lists are the builder's call.

Reading paths (proposed; Khang can change them):

- **Read it all**: 0 → 20 in order.
- **Picking a style for a new system**: 0, 3, 5, 7, 14, 15.
- **From developer to architect**: 1, 2, 15, 16, 17, 18.
- **Quick review before an interview**: 0, 3, 7, 14, 20.

## What each stub contains (the frame)

Each of the 21 files `src/content/blog/arch-<slug>.mdx`:

- Frontmatter that passes the `blog` schema: `title`, `title_vi`, `description` (≤180 chars), `description_vi` (≤220), `date: 2026-12-01`, `category: "system-design"`, tags, **`draft: true`**, and `sources` with the book entry and its chapters (web sources are added when the post is written).
- Body: the `<En>` and `<Vi>` blocks with the planned `##` headings only, and under each heading a short planning note: the kata scene it uses, the planned figure, demo or real-world visual, and the terms its `<Concepts>` box will explain. No prose yet.

Plus:

- `src/data/series.ts`: the `software-architecture` series entry (title, kicker "A 21-part series", tagline, pitch, credit, cover, outcomes, acts, parts with `topic` and `hook`, paths), all `{ en, vi }`.
- A cover photo in `src/assets/series/` from Wikimedia Commons with an open license, credited like the other covers (e.g. an architectural blueprint or a building's structure). The builder picks it and states the licence.
- `CHANGELOG.md` entry (Vietnamese).
- No quiz files yet; quizzes come with each finished post (matrix v2, domain `code` in `src/data/quiz/domains.ts`).

## Targets for writing the posts later (not part of the frame)

Recorded here so the stubs plan for them:

- Per post: **at least 2 interactive demos** (`<DemoFrame>` React islands), **4–6 on-page SVG figures**, **3–5 real-world visuals** with source. Ideas: a coupling/connascence slider, a characteristics "star rating" picker that ranks styles, a broker vs mediator toggle, a load-spike simulator for space-based, a risk-matrix you can fill in, a C4 zoom from context to component.
- Before writing posts: put the PDF in `books/` (gitignored, never committed) and run `/book-to-skill`, which `/book-to-post` requires.
- Vietnamese: second `humanizer:humanizer` pass on `<Vi>` blocks (see decisions).

## Constraints

- Copyright: never copy book text beyond a short attributed quote, never reproduce or redraw the book's figures or tables, paraphrase the katas.
- Site rules: CSS tokens only, light and dark, works without JS, every string `{ en, vi }`, no new dependencies, no Mermaid, no AI-looking infographics.
- Gate after each step: `npm run build` and `node --test` clean.
- Branch `feat/software-architecture-series`; Khang merges.
- **Release (Khang, 2026-12-01, option A):** the frame stays on its branch and is not merged on its own, because merging deploys `/blog/series/software-architecture/` publicly with 0 of 21 posts. It merges together with the first finished post (the pilot). No change to shared series code.

## Non-goals and anti-goals

- Not writing any full post in this step.
- Not a chapter-by-chapter summary of the book; each post is built around a question and a kata scene (book-to-post Step 4).
- Failure even if it builds: stubs or series text that read as machine-translated Vietnamese, or kata content copied from the book.

## Left to the builder

Exact titles, hooks and taglines; tags; the cover photo and its hue; `builds` lists; heading wording inside stubs.
