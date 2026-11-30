# Architecture

> **Tóm tắt (VI):** Site là một trang tĩnh do Astro dựng sẵn và đặt trên GitHub Pages; không có server nào chạy khi người đọc mở trang. Mọi nội dung (bài viết, series, quiz, nội dung portfolio) nằm trong repo và được biên dịch lúc build. Chỉ có một phần chạy ngoài trang tĩnh: Cloudflare Worker + KV, dùng để đồng bộ tiến độ quiz giữa các thiết bị, và nó hoàn toàn tùy chọn. Tài liệu này gồm 7 sơ đồ, mỗi sơ đồ trả lời một câu hỏi. Phần dưới viết bằng tiếng Anh.

How the site is put together, in seven small diagrams. Each one answers one question. They render on GitHub as they are; the source of each is the fenced `mermaid` block.

Paths are relative to the repository root. Line numbers are left out on purpose because they drift; search for the symbol name instead.

## Contents

1. [The big picture](#1-the-big-picture)
2. [How a change reaches the live site](#2-how-a-change-reaches-the-live-site)
3. [How content becomes pages](#3-how-content-becomes-pages)
4. [What runs in the browser](#4-what-runs-in-the-browser)
5. [The quiz data model](#5-the-quiz-data-model)
6. [Quiz progress sync, step by step](#6-quiz-progress-sync-step-by-step)
7. [Inside the sync Worker](#7-inside-the-sync-worker)

## 1. The big picture

**Question: what are the moving parts, and which of them run when a reader opens a page?**

Almost everything happens at build time. The reader's browser downloads finished HTML, CSS and a little JavaScript from GitHub Pages. The only live backend is the optional sync Worker.

```mermaid
flowchart TB
    subgraph AUTH["✍️ Authoring (this repo)"]
        direction LR
        MDX["📝 Posts<br/>*.mdx"]
        SER["📚 Series<br/>series.ts"]
        QZ["🧩 Quizzes<br/>set-NN.json"]
        COPY["🌐 Portfolio copy<br/>EN + VI json"]
    end

    subgraph BUILD["⚙️ Build time"]
        ASTRO["Astro 7 static build<br/>MDX, React islands, Shiki<br/>run by GitHub Actions"]
    end

    subgraph HOST["☁️ GitHub Pages"]
        HTML["Static HTML, CSS, JS<br/>no server code"]
    end

    subgraph READER["👤 Reader's browser"]
        direction LR
        PAGE["Page content<br/>works without JavaScript"]
        LS[("💾 localStorage<br/>language, theme,<br/>answers, sync key")]
        PAGE <--> LS
    end

    subgraph EDGE["⚡ Cloudflare (optional sync)"]
        direction LR
        WK["Worker"] <--> KV[("🗄️ KV<br/>k:hash:post")]
    end

    MDX --> ASTRO
    SER --> ASTRO
    QZ --> ASTRO
    COPY --> ASTRO
    ASTRO -->|"dist/"| HTML
    HTML -->|"HTTPS GET"| PAGE
    PAGE -.->|"Bearer key, only if a key is stored<br/>and PUBLIC_PROGRESS_API was set at build"| WK

    classDef authoring fill:#F7EFD6,stroke:#A9821E,stroke-width:2px,color:#262421
    classDef build fill:#ddd6fe,stroke:#6d28d9,stroke-width:2px,color:#262421
    classDef host fill:#a7f3d0,stroke:#047857,stroke-width:2px,color:#262421
    classDef browser fill:#fed7aa,stroke:#c2410c,stroke-width:2px,color:#262421
    classDef edge fill:#dbeafe,stroke:#1e40af,stroke-width:2px,color:#262421
    class MDX,SER,QZ,COPY authoring
    class ASTRO build
    class HTML host
    class PAGE,LS browser
    class WK,KV edge
    style AUTH fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
    style BUILD fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
    style HOST fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
    style READER fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
    style EDGE fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
```

| Part | What it does | Where to look |
|---|---|---|
| Content | Posts, series, quizzes and portfolio copy, all plain files in Git | `src/content/blog/`, `src/data/` |
| Astro build | Turns the content into static pages | `astro.config.mjs`, `src/pages/` |
| GitHub Pages | Serves the result; nothing runs server-side | `.github/workflows/deploy.yml` |
| Browser | Reads the page; keeps preferences and quiz answers locally | `src/scripts/` |
| Sync Worker | Optional: keeps quiz progress across devices | `worker/` |

## 2. How a change reaches the live site

**Question: what happens between "merge to main" and "readers see it"?**

The site deploys on every push to `main`. The Worker is separate and is deployed by hand, because it changes rarely.

```mermaid
flowchart TB
    DEV["👩‍💻 Branch + pull request<br/>npm run build and node --test<br/>pass locally"] -->|"merge"| MAIN["🌿 main"]

    subgraph GHA["GitHub Actions - deploy.yml"]
        direction TB
        B1["📥 Checkout"] --> B2["🏗️ withastro/action@v3<br/>npm ci, astro build, Node 24"]
        B2 --> B3["📦 Upload Pages artifact"]
        B3 --> D1["🚀 actions/deploy-pages@v4"]
    end

    MAIN -->|"push triggers"| B1
    VAR["⚙️ Repo variable<br/>PUBLIC_PROGRESS_API"] -.->|"baked into the build"| B2
    D1 --> LIVE["✅ fluteintherain.github.io"]

    WDEV["🛠️ Worker change"] -.->|"manual: npx wrangler deploy<br/>from worker/"| CF["⚡ Cloudflare Worker"]

    classDef step fill:#ddd6fe,stroke:#6d28d9,stroke-width:2px,color:#262421
    classDef done fill:#a7f3d0,stroke:#047857,stroke-width:2px,color:#262421
    classDef manual fill:#dbeafe,stroke:#1e40af,stroke-width:2px,color:#262421
    classDef start fill:#fed7aa,stroke:#c2410c,stroke-width:2px,color:#262421
    class B1,B2,B3,D1 step
    class LIVE done
    class WDEV,CF,VAR manual
    class DEV,MAIN start
    style GHA fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
```

- The build reads `PUBLIC_PROGRESS_API` from a GitHub repository variable. If it is empty, the sync panel is not shown and the site never contacts the Worker.
- Rules for working on the repo (branches, specs, plans, changelog) are in [`AGENTS.md`](../AGENTS.md).

## 3. How content becomes pages

**Question: which file produces which URL?**

Every page is generated from files at build time. The content collection validates each post's front matter with a Zod schema, so a bad post fails the build instead of reaching readers.

```mermaid
flowchart LR
    subgraph SRC["📁 Sources"]
        POSTS["📝 blog collection<br/>content/blog/*.mdx<br/>schema: content.config.ts"]
        CATS["🏷️ categories.ts"]
        SERIES["📚 series.ts<br/>cover, outcomes, parts"]
        QUIZ["🧩 quiz/[post]/<br/>set-NN.json"]
        REG["📋 quiz/domains.ts<br/>QUIZ_DOMAIN, QUIZ_MATRIX"]
        SITE["🌐 content*.json<br/>portfolio text, EN + VI"]
    end

    subgraph UTIL["🧰 Helpers"]
        PUB["getPublishedPosts<br/>utils/blog.ts"]
        SV["getSeriesView, getSeriesNav<br/>utils/series.ts"]
        QLOAD["loadQuizSets, hasQuiz<br/>data/quiz/index.ts"]
    end

    subgraph ROUTES["🧭 Routes - src/pages/"]
        HOME["/"]
        BIDX["/blog/"]
        POST["/blog/[id]/"]
        QPAGE["/blog/[id]/quiz/"]
        SPAGE["/blog/series/[id]/"]
        CPAGE["/blog/category/[c]/"]
        RSS["/rss.xml"]
    end

    POSTS --> PUB
    CATS --> PUB
    SERIES --> SV
    QUIZ --> QLOAD
    REG -.->|"checked by<br/>quiz.test.ts"| QUIZ
    PUB --> SV
    PUB --> BIDX
    PUB --> POST
    PUB --> CPAGE
    PUB --> RSS
    PUB --> HOME
    SITE --> HOME
    SV --> SPAGE
    SV --> POST
    QLOAD --> QPAGE
    QLOAD --> POST
    QLOAD --> SPAGE

    classDef src fill:#F7EFD6,stroke:#A9821E,stroke-width:2px,color:#262421
    classDef util fill:#ddd6fe,stroke:#6d28d9,stroke-width:2px,color:#262421
    classDef route fill:#a7f3d0,stroke:#047857,stroke-width:2px,color:#262421
    class POSTS,CATS,SERIES,QUIZ,REG,SITE src
    class PUB,SV,QLOAD util
    class HOME,BIDX,POST,QPAGE,SPAGE,CPAGE,RSS route
    style SRC fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
    style UTIL fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
    style ROUTES fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
```

Things worth knowing:

- A post appears in a series only if the series lists its slug **and** the post is published. Unpublished parts show as "Soon" on the series page.
- A post has a quiz when `src/data/quiz/<post-slug>/` exists. Every quiz folder must have an entry in `QUIZ_DOMAIN`; `node --test` fails otherwise.
- The sitemap comes from `@astrojs/sitemap`; the RSS feed from `src/pages/rss.xml.js`.

## 4. What runs in the browser

**Question: which scripts load on which page, and what is a React island?**

The three scripts under "Every page" are loaded by `src/layouts/Layout.astro`; the others are loaded by the page or component named in the table below.

Pages are complete HTML first. Scripts only add behaviour on top, so a reader without JavaScript still sees every post, question and answer.

```mermaid
flowchart TB
    HTML["📄 Static HTML - complete without JavaScript"]

    subgraph EVERY["🌍 Every page"]
        direction LR
        UI["ui.ts<br/>language + theme,<br/>saved locally"]
        REV["reveal.ts<br/>section fade-in"]
        PRJ["projects.ts<br/>Company / Personal tabs"]
    end

    subgraph BLOG["📚 Blog pages"]
        direction LR
        BI["blog-index.ts<br/>archive search"]
        CC["copy-code.ts<br/>Copy button"]
        PE["post-enhancements.ts<br/>progress bar, TOC, lightbox"]
        ISL["⚛️ React islands<br/>demos and flows"]
    end

    subgraph QUIZP["🧩 Quiz and series pages"]
        direction LR
        QZ["quiz.ts<br/>grading, answers saved locally first"]
        SP["sync-panel.ts<br/>key, link, QR"]
        SPR["series-progress.ts<br/>done / total"]
    end

    NET["⚡ Sync Worker (optional)"]

    HTML --> EVERY
    EVERY ~~~ BLOG
    BLOG ~~~ QUIZP
    HTML -.-> BLOG
    HTML -.-> QUIZP
    QZ --> SP
    QZ -.->|"optional"| NET
    SPR -.->|"optional"| NET

    classDef base fill:#FAFAF8,stroke:#55524B,stroke-width:2px,color:#262421
    classDef every fill:#fed7aa,stroke:#c2410c,stroke-width:2px,color:#262421
    classDef blog fill:#a7f3d0,stroke:#047857,stroke-width:2px,color:#262421
    classDef quiz fill:#ddd6fe,stroke:#6d28d9,stroke-width:2px,color:#262421
    classDef net fill:#dbeafe,stroke:#1e40af,stroke-width:2px,color:#262421
    class HTML base
    class UI,REV,PRJ every
    class BI,CC,PE,ISL blog
    class QZ,SP,SPR quiz
    class NET net
    style EVERY fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
    style BLOG fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
    style QUIZP fill:none,stroke:#9a948a,stroke-width:1.5px,stroke-dasharray:5 4
```

| Script | Loaded by |
|---|---|
| `ui.ts`, `reveal.ts`, `projects.ts` | `src/layouts/Layout.astro` (every page) |
| `blog-index.ts` | `src/pages/blog/index.astro` |
| `copy-code.ts`, `post-enhancements.ts` | `src/pages/blog/[id].astro` |
| `quiz.ts` (imports `sync-panel.ts`) | `src/pages/blog/[id]/quiz.astro` |
| `series-progress.ts` | `src/components/series/SeriesContents.astro` |

A **React island** is a small interactive component inside an otherwise static page. Astro renders it to HTML at build time and only loads its JavaScript when needed: most islands use `client:visible` (when scrolled into view), a few use `client:only` or `client:load`.

## 5. The quiz data model

**Question: what does a quiz file contain?**

A quiz is a folder of case sets. Each set gives a scenario and a handful of questions ordered from easy to hard. Every piece of text exists in English and Vietnamese (`L10n`). The types live in `src/data/quiz/types.ts`.

```mermaid
erDiagram
    QUIZ_POST ||--|{ QUIZ_SET : "several sets, 4 or 8 on matrix v2"
    QUIZ_SET ||--|{ QUESTION : "5 questions, easy to hard"
    QUESTION ||--|{ OPTION : "3 to 5 options"
    REGISTRY ||--o{ QUIZ_POST : "classifies"

    QUIZ_POST {
        string slug "folder name = post slug"
    }
    QUIZ_SET {
        string id
        L10n title
        L10n context "scenario, may carry a figure"
    }
    QUESTION {
        string id "s01q1"
        string level "remember to evaluate"
        string track "interview, ai or case"
        string type "single, multi, code-output ..."
        int difficulty "1 to 5"
        string kind "basic, why, predict, diagnose, whatif"
        L10n stem
        string_array answer
        L10n explanation
        string verifiedBy "command that proved it"
    }
    OPTION {
        string id
        L10n text
    }
    REGISTRY {
        map QUIZ_DOMAIN "code or human"
        map QUIZ_MATRIX "v1 or v2"
    }
```

- `QUIZ_DOMAIN` decides whether a quiz may contain "judge the AI's output" questions (`code` posts) or uses real-situation `case` questions instead (`human` posts).
- `QUIZ_MATRIX` marks posts on the current v2 mix: 20 or 40 questions (4 or 8 sets), checked by `npm run check:quiz-mix <post-slug>`. The target mix is defined in `src/data/quiz/matrix.ts`.

## 6. Quiz progress sync, step by step

**Question: how does progress get from one device to another without accounts?**

Answers are always saved in the browser first. Syncing is a bonus on top, so a failed request never loses an answer.

```mermaid
sequenceDiagram
    autonumber
    participant A as 👤 Device A
    participant W as ⚡ Worker
    participant K as 🗄️ KV
    participant B as 👤 Device B

    Note over A: "Create a new key"<br/>64 hex chars from crypto.getRandomValues,<br/>stored in localStorage
    A->>A: answer a question: save locally, stamp time
    A->>W: PUT /api/progress?post=slug<br/>Authorization: Bearer key
    W->>W: key is 64 hex? store id = SHA-256(key)
    W->>K: get k:id:slug
    K-->>W: stored answers (or none)
    W->>W: merge per question, newest at wins
    W->>K: put k:id:slug
    W-->>A: merged answers, status shows Synced

    Note over A: "Add another device"<br/>link ending in #35;sync=key, and a QR code
    A-->>B: open the link or scan the QR
    B->>B: confirm "Use this key?"<br/>save key, remove #35;sync from the address bar
    B->>W: GET /api/progress?post=slug<br/>Authorization: Bearer key
    W->>K: get k:id:slug
    K-->>W: answers from Device A
    W-->>B: answers
    B->>B: merge with local answers and redraw
```

Properties of this design:

- **No accounts.** The key is the only credential. The Worker stores only its SHA-256, never the key.
- **Offline first.** Without a network the status says "Offline" and answers stay on the device; the next successful request sends them along (failed pushes are carried into the next one).
- **Conflicts are rare and cheap.** A cleared answer is an entry with an empty `chosen` list and a newer time, so a reset on one device also reaches the others.
- **A lost key cannot be recovered.** Keep it in a password manager. Setup and limits: [`progress-sync-setup.md`](progress-sync-setup.md).

## 7. Inside the sync Worker

**Question: what does the Worker check before it touches storage?**

The checks run in a fixed order and the first failure ends the request. Authentication happens before any KV call, so an invalid key never costs a storage operation.

```mermaid
flowchart TD
    REQ(["📨 Request"]) --> OPT{"OPTIONS?"}
    OPT -->|"yes"| ORI{"Origin on the<br/>allow-list?"}
    ORI -->|"yes"| R204["✅ 204 + CORS headers"]
    ORI -->|"no"| R403["⛔ 403"]
    OPT -->|"no"| PATH{"Path is<br/>/api/progress?"}
    PATH -->|"no"| R404["⛔ 404"]
    PATH -->|"yes"| KVB{"KV bound?"}
    KVB -->|"no"| R503A["⚠️ 503"]
    KVB -->|"yes"| KEY{"Bearer key is<br/>64 lowercase hex?"}
    KEY -->|"no"| R401["⛔ 401"]
    KEY -->|"yes"| ID["🔑 prefix = k: + SHA-256(key) + :"]
    ID --> METH{"Method"}

    METH -->|"GET"| GP{"?post= given?"}
    GP -->|"yes"| GONE["📖 get one post<br/>(no list call)"]
    GP -->|"no"| GALL["📚 list prefix, get each post"]

    METH -->|"PUT"| SLUG{"Slug matches<br/>[a-z0-9-]{1,100}?"}
    SLUG -->|"no"| R400A["⛔ 400"]
    SLUG -->|"yes"| SIZE{"Body at most<br/>64 KB and valid shape?"}
    SIZE -->|"no"| R400B["⛔ 413 or 400"]
    SIZE -->|"yes"| CAP{"New post and key<br/>already holds 200?"}
    CAP -->|"yes"| R400C["⛔ 400 too many posts"]
    CAP -->|"no"| MERGE["🔀 merge with stored,<br/>newest at wins, then put"]

    METH -->|"other"| R405["⛔ 405"]

    classDef ok fill:#a7f3d0,stroke:#047857,stroke-width:2px,color:#262421
    classDef bad fill:#fecaca,stroke:#b91c1c,stroke-width:2px,color:#262421
    classDef warn fill:#fef3c7,stroke:#b45309,stroke-width:2px,color:#262421
    classDef step fill:#ddd6fe,stroke:#6d28d9,stroke-width:2px,color:#262421
    class R204,GONE,GALL,MERGE ok
    class R403,R404,R401,R400A,R400B,R400C,R405 bad
    class R503A warn
    class ID step
```

Storage layout in KV:

```text
k:<sha256 of the key, 64 hex>:<post slug>   ->   { "<question id>": { "chosen": ["c"], "at": 1796019343287 } }
```

Any error thrown by KV (including its write rate limit of one write per second per key) is answered with `503`, which the browser treats as "Offline". The code is in `worker/src/` (`progress-api.ts`, `auth.ts`); the merge function it shares with the browser is `src/utils/progress-sync.ts`.
