# Software Architecture Series Frame Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the 21-post *Software Architecture* series on the site as a frame: series entry, cover, reading map, paths, and 21 `draft: true` stubs with planned outlines, visible in `npm run dev`.

**Architecture:** Content-only change. Stubs are MDX files in `src/content/blog/` (drafts are filtered out of production by `src/utils/blog.ts`); the series is one `Series` object in `src/data/series.ts` registered in `SERIES`. Stub outlines come from a book skill made by `/book-to-skill`, never from memory.

**Tech Stack:** Astro 7 content collections, MDX, TypeScript data file, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-01-software-architecture-series-design.md`

## Global Constraints

- Every reader-facing string is `{ en, vi }`; Vietnamese reads as natural engineer-to-engineer Vietnamese ("mình"), English technical keyword in parentheses on first use.
- Never commit anything under `books/`; never copy book text beyond a short attributed quote; paraphrase katas; never reproduce or redraw the book's figures/tables.
- All stubs `draft: true`, `date: 2026-12-01`, `category: "system-design"`, slug prefix `arch-`; `description` ≤ 180 chars, `description_vi` ≤ 220 chars.
- Book source entry in every stub: `{ title: "Fundamentals of Software Architecture (2nd ed.)", author: "Mark Richards, Neal Ford", chapters: "Ch. …" }`.
- No new dependencies, no Mermaid, CSS tokens only, light + dark.
- Gate after each task: `npm run build` and `node --test` clean.
- Branch `feat/software-architecture-series`. Do **not** merge or open a PR to `main`: the frame merges together with the first finished post (spec, release option A).

## Review Focus

1. Vietnamese labels in the reading map at 360px width: longer `topic` strings overflow or wrap badly. Check in Task 5.
2. Dark mode of the series cover with the new photo and hue. Check in Task 5.
3. MDX parse errors from `{`, `}`, `<` inside stub planning notes: production build skips drafts, so only `npm run dev` catches them. Every stub URL must return 200 in Task 5.
4. Drafts leaking into production: `dist/blog/arch-*` must not exist after `npm run build`. Check in Task 5.
5. Slug drift between `series.ts` and file names: a misspelled slug silently shows as a missing part. Task 4 checks every slug against the file list.

## Slugs (used by Tasks 3 and 4)

```ts
const A = {
  intro: 'arch-big-picture',                          // ch 1, act start
  thinking: 'arch-thinking-like-an-architect',        // ch 2
  modularity: 'arch-modularity-cohesion-coupling-connascence', // ch 3
  characteristics: 'arch-characteristics-defining-and-finding', // ch 4-5
  governance: 'arch-fitness-functions-governance',   // ch 6
  quantum: 'arch-quantum-scope',                      // ch 7
  components: 'arch-component-based-thinking',        // ch 8
  distributed: 'arch-monolith-or-distributed',        // ch 9, act styles
  layered: 'arch-layered-and-modular-monolith',       // ch 10-11
  pipeline: 'arch-pipeline-and-microkernel',          // ch 12-13
  serviceBased: 'arch-service-based',                 // ch 14
  eventDriven: 'arch-event-driven-broker-mediator',   // ch 15
  spaceBased: 'arch-space-based-load-spikes',         // ch 16
  microservices: 'arch-soa-and-microservices',        // ch 17-18
  choosing: 'arch-choosing-a-style-and-patterns',     // ch 19-20
  decisions: 'arch-decisions-and-adrs',               // ch 21, act practice
  risk: 'arch-risk-matrix-and-risk-storming',         // ch 22
  diagramming: 'arch-diagramming-c4',                 // ch 23
  teams: 'arch-teams-negotiation-leadership',         // ch 24-25
  laws: 'arch-intersections-and-laws',                // ch 26-27
  summary: 'arch-summary',                            // all, act wrap-up
};
```

Kata per post and real-world case candidates: the table in the spec ("Series shape").

---

### Task 1: Import the book

**Files:** none in the repo (books/ is gitignored).

- [ ] **Step 1:** `mkdir -p books/fosa && cp ~/Downloads/Fundamentals\ of\ Software\ Architecture*.pdf books/fosa/fosa-2e.pdf`
- [ ] **Step 2:** Run `/book-to-skill books/fosa/fosa-2e.pdf fosa`; answer **skip** to publishing.
- [ ] **Step 3: Verify.** `ls ~/.claude/skills/fosa/chapters/ | wc -l` (or `~/.agents/skills/fosa/`) shows one file per chapter (27). `git status --short books/` prints nothing.

### Task 2: Cover photo

**Files:**
- Create: `src/assets/series/cover-arch-<subject>.jpg`

- [ ] **Step 1:** Find a Wikimedia Commons photo with an open licence (CC BY, CC BY-SA, CC0 or public domain) that reads as "structure": an architectural blueprint, a building's steel frame, a bridge truss. Not used by another series. At least 1600 px wide.
- [ ] **Step 2:** Download it with `uv run --project ~/.claude/skills/excalidraw-diagram/references python .claude/skills/enrich-post/scripts/fetch_real_image.py download "<imageUrl>" --referer "<pageUrl>" --out src/assets/series/cover-arch-<subject>.jpg`. Open it with `Read` to check that it is sharp and fits.
- [ ] **Step 3:** Note the title, author, URL, licence and a one-sentence alt text for Task 4.

### Task 3: 21 draft stubs

**Files:**
- Create: `src/content/blog/arch-*.mdx` (the 21 slugs above)

Every stub has this shape:

```mdx
---
title: "…"
title_vi: "…"
description: "…"
description_vi: "…"
date: 2026-12-01
category: "system-design"
tags: ["software-architecture", "…"]
draft: true
sources:
  - { title: "Fundamentals of Software Architecture (2nd ed.)", author: "Mark Richards, Neal Ford", chapters: "Ch. N" }
---

import En from '../../components/mdx/En.astro';
import Vi from '../../components/mdx/Vi.astro';

<En>

## <Heading>

- Kata scene: …
- Visuals: figure …; demo …; real-world …
- Concepts: term, term

</En>

<Vi>

## <Heading tiếng Việt>

- (same planning notes in Vietnamese)

</Vi>
```

- [ ] **Step 1:** For each post, read its chapter files from the `fosa` book skill and write the stub. Headings follow a question the post answers, not the chapter order. Each stub has 4–7 `##` headings plus "Key takeaways" and "Review questions". Across the stub's sections, plan at least 2 demos, 4–6 SVG figures and 3–5 real-world visuals. The kata scene comes from the spec table (book kata or borrowed kata). Overlap posts (`arch-layered-and-modular-monolith`, `arch-event-driven-broker-mediator`) note the link to `backend-layered-architecture` / `event-sourced-order-view` under a "Further reading" heading. Intro outlines the map and introduces the three katas. Summary outlines one end-to-end redesign per kata plus a style-picking cheat sheet.
- [ ] **Step 2:** Planning notes never contain `{`, `}` or `<` (wrap them in inline code if needed).
- [ ] **Step 3: Verify.** `ls src/content/blog/arch-*.mdx | wc -l` → `21`. `npm run build` passes and `ls dist/blog | grep -c '^arch-'` → `0`. `node --test` passes.
- [ ] **Step 4: Commit.** `git add src/content/blog/arch-*.mdx && git commit -m "content: software architecture series draft stubs"`

### Task 4: Series entry

**Files:**
- Modify: `src/data/series.ts`: add the cover import next to the others; add `const A = { … }` (above) and `const softwareArchitecture: Series` after `aiTrading`; register it in `SERIES` (line ~1786).

- [ ] **Step 1:** Write the entry:
  - `id: 'software-architecture'`, kicker `{ en: 'A 21-part series', vi: 'Series 21 bài' }`.
  - Title, tagline, 2 pitch paragraphs, credit (the book, extended with real-world cases, interactive demos and the book's three katas), cover (`title.accent: 'Architecture'`, a hue not already in use, so not 265, 35, 205, 75, 150 or 285), and 4 outcomes.
  - Acts `start`, `foundations`, `styles`, `practice`, `wrap-up` with labels and blurbs.
  - 21 parts in slug order. `builds` follows the rules in the spec: a post builds on the one before it inside its act; every styles post builds on `A.distributed`; `A.choosing` builds on posts 7–13; `A.summary` builds on `A.choosing`, `A.decisions` and `A.laws`.
  - Paths, with `who` text on every path except the first:
    - `full` (all 21 posts in order);
    - `pick-a-style` (`intro, characteristics, quantum, distributed, choosing, decisions`);
    - `dev-to-architect` (`thinking, modularity, decisions, risk, diagramming, teams`);
    - `interview` (`intro, characteristics, distributed, choosing, summary`).
- [ ] **Step 2: Verify slugs.** `node -e` script, or this shell line, prints nothing: `grep -oE "'arch-[a-z0-9-]+'" src/data/series.ts | tr -d "'" | sort -u | while read s; do [ -f src/content/blog/$s.mdx ] || echo MISSING $s; done`. The same grep piped to `wc -l` → `21`.
- [ ] **Step 3:** `npm run build` and `node --test` pass.
- [ ] **Step 4: Commit.** `git add src/data/series.ts src/assets/series/cover-arch-*.jpg && git commit -m "content: software architecture series entry and cover"`

### Task 5: Vietnamese pass, visual check, changelog

**Files:**
- Modify: Vietnamese strings in `src/data/series.ts` (the new entry only) and `title_vi` / `description_vi` / `<Vi>` blocks of the 21 stubs.
- Modify: `CHANGELOG.md` (new entry on top, in Vietnamese).

- [ ] **Step 1:** Run the `humanizer:humanizer` skill on the Vietnamese text only. Keep slugs, code terms, English keywords in parentheses, and every fact. Re-check `description_vi` ≤ 220 chars.
- [ ] **Step 2:** Start `npm run dev` in the background (reuse an already running server on 4321 and leave it running). Check:
  - `curl -s -o /dev/null -w '%{http_code}' http://localhost:4321/blog/series/software-architecture/` → `200`;
  - all 21 `http://localhost:4321/blog/<slug>/` → `200`.
- [ ] **Step 3:** Screenshot the series page with headless Chrome. Take light and dark at 1000 px, and a 375 px phone width via the iframe trick in `.claude/skills/book-to-post/SKILL.md` Step 8, in both EN and VI. Open each PNG with `Read`. Fix any overflow in the reading map, any clipped cover title, or wrong dark-mode colours. Stop the dev server if you started it.
- [ ] **Step 4:** `npm run build` + `node --test` pass; `ls dist/blog | grep -c '^arch-'` → `0`.
- [ ] **Step 5:** Add a CHANGELOG entry:
  - **đã làm:** frame of 21 drafts plus the series entry;
  - **ai quyết:** Khang chose the kata through-line, the Intro + Summary posts, the extra humanizer pass and release option A; AI chose the slugs, the post groupings, the paths and the cover;
  - **chưa chốt:** the pilot post. The branch must not be merged until it is done.
- [ ] **Step 6: Commit.** `git add -A src/content/blog/arch-*.mdx src/data/series.ts CHANGELOG.md && git commit -m "content: humanize Vietnamese in the architecture series frame"`. Do not push or open a PR unless Khang asks.
