<div align="center">

# Khang Nguyen: portfolio and engineering blog

A bilingual (English / Vietnamese) developer portfolio with a technical blog of 91 posts in six book-based series, and a review quiz for almost every post.

**[fluteintherain.github.io](https://fluteintherain.github.io)** · [CV (PDF)](public/assets/Khang-Nguyen-CV.pdf) · [LinkedIn](https://linkedin.com/in/khang-nguyen-455678208)

[![Deploy to GitHub Pages](https://github.com/FluteInTheRain/FluteInTheRain.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/FluteInTheRain/FluteInTheRain.github.io/actions/workflows/deploy.yml)
![Astro 7](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/arch-overview-dark.png">
  <img src="docs/images/arch-overview-light.png" alt="Architecture overview. Files in Git (blog posts, quizzes, series, portfolio text) are built by Astro into static pages, served by GitHub Pages and opened in the reader's browser, which keeps theme and quiz answers in localStorage. An optional Cloudflare Worker with KV syncs quiz progress when a reader creates a sync key." width="860">
</picture>

</div>

> **Tóm tắt (VI):** Đây là mã nguồn trang portfolio và blog kỹ thuật song ngữ Anh–Việt của Khang Nguyen, xây bằng Astro và React, chạy trên GitHub Pages. Blog có 91 bài trong 6 series theo sách, kèm 3.220 câu quiz ôn tập, và tiến độ quiz đồng bộ được giữa các thiết bị qua một Cloudflare Worker nhỏ. Phần dưới viết bằng tiếng Anh.

## Contents

- [What is in here](#what-is-in-here)
- [Highlights](#highlights)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Writing content](#writing-content)
- [Quiz progress sync](#quiz-progress-sync)
- [Deployment](#deployment)
- [Working in this repo](#working-in-this-repo)
- [License and content](#license-and-content)

## What is in here

| Part | What it is | Where |
|---|---|---|
| Portfolio | One-page site: experience, education, skills, projects, research, contact | `src/pages/index.astro`, `src/components/`, `src/data/content*.json` |
| Blog | 91 posts, 6 book-based series, archive, categories, RSS, sitemap | `src/content/blog/`, `src/pages/blog/`, `src/data/series.ts` |
| Review quizzes | 87 quizzes, 644 case sets, 3,220 questions (counted 2026-11-30) | `src/data/quiz/<post>/set-NN.json`, `src/pages/blog/[id]/quiz.astro` |
| Progress sync | Cloudflare Worker + KV that keeps quiz progress across devices | `worker/`, `src/utils/progress-*.ts`, `src/scripts/sync-panel.ts` |
| Demo service | The small Go (Gin) service the backend series is written around | `demo-go/` |
| CV | LaTeX source and the built PDF | `cv/`, `public/assets/Khang-Nguyen-CV.pdf` |

## Highlights

**Six series, written to be read in order.** Each series has its own cover, reading map and table of contents.

| Series | Posts | About |
|---|---|---|
| UI Design for Developers | 9 | Visual hierarchy, spacing, type, colour, depth, with live demos |
| Data Systems Under Pressure | 14 | Storage, replication, consistency and batch processing |
| How Go Actually Works | 20 | Toolchain, types, concurrency, memory, profiling, deployment |
| Stock Market Basics | 10 | What a share is, how Vietnamese markets run, and how not to lose a first savings |
| Backend with Go and Gin | 12 | One Go service followed from the first request to production, as a ladder for interviews |
| AI for Market Systems | 22 | Data, signals, backtesting, models and agents for trading systems |

**Quizzes that test understanding, not recall.** Posts are checked with case-based sets: a short scenario, then questions from easy to hard, each with the reasoning shown right after. Newer quizzes follow a matrix (20 or 40 questions per post, with question kinds such as why / predict / diagnose / what-if). The Go quizzes were verified by running every code snippet on Go 1.27 and recording the command and output.

**Bilingual by default.** Every visible string exists in English and Vietnamese; the reader switches language and the choice sticks.

**Figures drawn on the page.** Diagrams are Astro components with inline SVG that use the site's colour tokens, so they follow light and dark mode and need no image files.

**Progress that follows the reader.** Quiz answers are saved in the browser first, and can optionally be synced between devices with a key the reader creates, moved by link or QR code, with no account (see [Quiz progress sync](#quiz-progress-sync)).

**Built to degrade well.** Pages work without JavaScript (a quiz still shows every question and answer), motion respects the reader's reduced-motion setting, and colour tokens hold up in both light and dark themes.

## Architecture

The site is fully static: everything is built from files in Git, and GitHub Pages serves finished HTML. The only live backend is the optional sync Worker. The picture at the top shows the whole flow; open the sections below for the details.

<details>
<summary><b>How does a change reach the live site?</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/arch-deploy-dark.png">
  <img src="docs/images/arch-deploy-light.png" alt="From merge to live site: merge to main, build with Astro in GitHub Actions, publish to GitHub Pages. A repository variable is baked into the build. The sync Worker is deployed separately with wrangler." width="860">
</picture>

Merging to main publishes the site through GitHub Actions; the Worker is deployed separately by hand.

</details>

<details>
<summary><b>Which file produces which page?</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/arch-content-dark.png">
  <img src="docs/images/arch-content-light.png" alt="Four lanes: blog posts, series, quizzes and portfolio text, each going through a helper function to the pages it builds." width="860">
</picture>

Four lanes from source file to helper to the pages built, plus the build-time checks that keep bad content out.

</details>

<details>
<summary><b>What runs in the browser?</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/arch-browser-dark.png">
  <img src="docs/images/arch-browser-light.png" alt="Static HTML at the top and three groups of scripts below: every page, blog pages including React islands, and quiz and series pages with the optional Worker." width="860">
</picture>

Pages are complete HTML first; the scripts only add behaviour on top.

</details>

<details>
<summary><b>What does a quiz file contain?</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/arch-quiz-model-dark.png">
  <img src="docs/images/arch-quiz-model-light.png" alt="A quiz post holds case sets, a case set holds five questions, a question holds three to five options; a registry classifies each quiz post." width="860">
</picture>

A quiz post is a folder of case sets, each with questions and options, classified by a registry.

</details>

<details>
<summary><b>How does progress get from one device to another?</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/arch-sync-dark.png">
  <img src="docs/images/arch-sync-light.png" alt="Sequence between device A, the Worker, KV and device B showing an answer being saved and then read by a second device." width="860">
</picture>

Step by step: create a key, answer, merge on the Worker, then add a second device with a link or QR code.

</details>

<details>
<summary><b>What does the Worker check before it touches storage?</b></summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/arch-worker-dark.png">
  <img src="docs/images/arch-worker-light.png" alt="Checks in order: preflight, path, KV binding, bearer key and store id, then GET and PUT branches with their rejection codes." width="860">
</picture>

Authentication runs before any storage call; rejected requests are shown in red.

</details>

The figures are Astro components drawn with the site's own figure kit (`src/components/mdx/Arch*.astro`: inline SVG, `DiagramIcon` icons, colour tokens, English and Vietnamese text). GitHub cannot run Astro, so the images above are exported from those components with `scripts/figures/readme-figs.mjs`; see [`scripts/figures/README.md`](scripts/figures/README.md).

## Tech stack

| Area | Choice |
|---|---|
| Framework | [Astro 7](https://astro.build) (static output), React 19 islands for interactive demos |
| Content | MDX posts with a typed content collection; Shiki code highlighting (light and dark themes) |
| Interactive pieces | [React Flow](https://reactflow.dev) (`@xyflow/react`) for animated flows, AG Grid for the real-time grid demos |
| Language | TypeScript (strict), plain CSS with design tokens |
| Tests | Node's built-in test runner (`node --test`), no extra test framework |
| Hosting | GitHub Pages, deployed by GitHub Actions on every push to `main` |
| Sync backend | Cloudflare Workers + KV, no framework and no runtime dependency |
| Extra dependency | [`uqr`](https://github.com/unjs/uqr) (QR codes), loaded only when the sync panel needs it |

## Getting started

You need Node.js 24 (the version CI uses) and npm.

```bash
git clone https://github.com/FluteInTheRain/FluteInTheRain.github.io.git
cd FluteInTheRain.github.io
npm ci
npm run dev          # http://localhost:4321
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload on port 4321 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `node --test` | Run all tests (quiz logic, blog index, progress sync, Worker) |
| `npm run check:quiz-mix <post-slug>` | Check a post's quiz against its target mix of levels and question kinds |

Before opening a pull request, run `npm run build` and `node --test`; both must be clean.

## Project structure

```text
.
├── src/
│   ├── pages/           routes: home, blog index, post, series, category, quiz, RSS
│   ├── components/      Astro/React components (blog/, mdx/, quiz/, series/, demos/)
│   ├── content/blog/    the 91 posts (MDX) and the post template
│   ├── data/            site copy (EN + VI), series definitions, quiz data and registry
│   ├── layouts/         page layout
│   ├── scripts/         browser scripts (quiz player, sync panel, reveal motion, ...)
│   ├── styles/          global CSS and design tokens
│   └── utils/           pure, tested helpers (quiz grading, progress merge, QR, ...)
├── worker/              Cloudflare Worker for progress sync (own wrangler.toml and tests)
├── demo-go/             running Go (Gin) demo used by the backend series
├── demo/                worked-case code for the AI trading series
├── scripts/             quiz mix and validation checks, figure helpers
├── cv/                  LaTeX CV
├── docs/                design specs, plans, setup guides and the exported architecture figures
├── public/              static assets (favicons, OG image, CV PDF, project media)
├── .github/workflows/   GitHub Pages deploy
├── AGENTS.md            working rules for contributors and AI agents
└── CHANGELOG.md         running log of decisions and state (in Vietnamese)
```

## Writing content

**A post** is an MDX file in `src/content/blog/`. Start from `src/content/blog/_TEMPLATE.md.txt`, which documents every front-matter field (`title`, `title_vi`, `description`, `description_vi`, `date`, `category`, `tags`, optional `cover`). Bilingual text uses `data-lang-en` / `data-lang-vi` spans; code and diagrams are shared by both languages.

**A series** is declared in `src/data/series.ts`: cover, outcomes, and the ordered list of parts that point at post slugs.

**A quiz** lives in `src/data/quiz/<post-slug>/set-NN.json`, one file per case set. A post opts into the current quiz matrix by an entry in `QUIZ_MATRIX` in `src/data/quiz/domains.ts`, and declares whether it is a `code` or a `human`-skills topic in the same file; `node --test` checks the registry and the data.

**Books** are never committed. The `books/` folder is a local drop folder that Git ignores (apart from its README); see [`books/README.md`](books/README.md). Drafting posts from books and reviewing them uses Claude Code skills kept in `.claude/skills/` (`book-to-post`, `enrich-post`).

## Quiz progress sync

Quizzes always work offline: answers are stored in the browser's `localStorage` first. Sync is optional and built so that it can never break a quiz.

1. A reader opens **Set up sync** under the quiz bar and presses **Create a new key**. The browser generates a random 64-character key.
2. To use the same progress on another device, the reader opens the **Add another device** link or scans its QR code (or pastes the key). The page asks for confirmation before it adopts a key from a link.
3. The Worker stores progress per key (it keeps only the key's SHA-256) and merges per question, newest answer wins. There are no accounts and no emails.

The sync panel is switched on at build time: set the repository variable `PUBLIC_PROGRESS_API` to the Worker URL. Without it the site makes no sync requests at all. The Worker is deployed by hand (`npx wrangler deploy` from `worker/`), separately from the site.

Full guide, limits and local testing: [`docs/progress-sync-setup.md`](docs/progress-sync-setup.md). Design: [`docs/superpowers/specs/2026-11-30-sync-key-design.md`](docs/superpowers/specs/2026-11-30-sync-key-design.md).

## Deployment

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): it installs dependencies, builds the Astro site and publishes it to GitHub Pages. The workflow passes the repository variable `PUBLIC_PROGRESS_API` to the build. The sync Worker is not part of this workflow.

## Working in this repo

Contributor and agent rules are in [`AGENTS.md`](AGENTS.md). The short version:

- Work on a branch (`feat/*`, `fix/*`, `docs/*`, `chore/*`) and open a pull request; do not commit to `main`.
- For anything non-trivial, write a design in `docs/superpowers/specs/` and a plan in `docs/superpowers/plans/` first.
- Keep the site bilingual, use colour tokens (no hard-coded colours), and keep pages usable without JavaScript.
- Commit messages are in English (`feat:`, `fix:`, `docs:`, `content:`).
- Record notable decisions in `CHANGELOG.md`.

## License and content

No open-source license is granted: all rights reserved. The code is public so you can read how the site is built; please ask before reusing text, diagrams or quiz questions. Series that build on a published book credit it on their cover page, and none of the books are included in this repository.
