# UI/UX Ladder Rewrite: Pilot (`spacing-is-a-system`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the ladder checker for the UI/UX series and rewrite post 3 `spacing-is-a-system` (post + 25-question quiz) as the pilot Khang reviews before the other 8 posts.

**Architecture:** `scripts/uiux/ladder.ts` is a copy of the net checker (`scripts/net/ladder.ts`) with the 9 UI/UX slugs and a UI/UX concept ledger. The post is rewritten in place inside its existing `<En>` / `<Vi>` halves. The quiz shrinks from 8 sets to 5 and switches to the `interview` domain.

**Tech Stack:** Astro 7 MDX, `node:test`, JSON quiz sets, on-page `.astro` figures with CSS tokens.

**Spec:** `docs/superpowers/specs/2026-12-18-uiux-series-ladder-rewrite-design.md` (read it first, especially "Post shape", "Voice sample" and "Anti-goals").

## Global Constraints

- Work in `/Users/nguyennhatkhang/Downloads/learning/portfolio-uiux-ladder` on branch `feat/uiux-ladder`.
- The four questions (why it exists / what it solves / how it works / when not to use it) shape the prose but are never printed as labels; no "term: explanation" bullet lists; short paragraphs (2-4 sentences); voice = spec's "Voice sample".
- One fixed section closer: `> **Say it in an interview:** ...` (VI: `> **Điểm cần nhớ khi phỏng vấn:** ...`, as net).
- End block: `## Remember this` (5-6 points) + `## Asked in interviews` with 5 `<InterviewQ>`; VI `## Cần nhớ` + `## Câu hỏi phỏng vấn`. Remove "Key takeaways" and "Review questions".
- No AI framing as the frame; no book framing; every idea has its own visual; tokens only (no hex), light + dark, works without JS; real numbers or stated assumptions; no "illustrative" labels.
- Post 3 must not use terms owned by posts 4-9 (ladder `--strict`).
- Do not edit shared MDX components; no new dependencies.
- Gates after each task: `npm run build` and `node --test` clean.

## Review Focus

- VI half drifts from EN (missing section, different order) → `parity` fails; covered by Task 1 tests and Task 2 step.
- A renamed heading breaks a quiz `reread.anchor` or a link from another post → `grep -rn "spacing-is-a-system#" src` empty of stale anchors; `node --test` checks quiz anchors.
- Figures unreadable in dark mode or at 360px → screenshot check in Task 4.
- Quiz answer key contradicts option text → read every option against `answer`/`whyRight`/`whyWrong` in Task 3.
- Saved quiz progress from the old 40-question version leaks into the new one → `QUIZ_APPLIED` bumped to 3.

---

### Task 1: UI/UX ladder checker

**Files:**
- Create: `scripts/uiux/ladder.ts`, `scripts/uiux/ladder.test.ts`

**Interfaces:**
- Produces: `ORDER: string[]` (9 full slugs, series order: `design-before-you-prompt`, `visual-hierarchy-rank-before-you-style`, `spacing-is-a-system`, `typography-is-a-scale-not-a-slider`, `color-is-a-palette-not-a-picker`, `depth-is-light-not-drop-shadow`, `images-need-containers-not-hope`, `finishing-touches-that-make-ui-feel-real`, `leveling-up-your-design-eye`); `LEDGER: LedgerEntry[]`; `earlyUses(mdx, postNumber, ledger?)`; `parity(mdx)`; CLI `node scripts/uiux/ladder.ts <slug> | --all [--strict]`. Same signatures and semantics as `scripts/net/ladder.ts`.

- [ ] **Step 1: Write tests** modelled on `scripts/net/ladder.test.ts`: `ORDER has 9 unique slugs`; `earlyUses finds "type scale" in post 3 text` (owner 4); `earlyUses finds nothing for the same text at post 4`; `earlyUses ignores text after "## Remember this", code fences, and <Vi>`; the two `parity` tests copied from net.
- [ ] **Step 2: Run** `node --test scripts/uiux/ladder.test.ts` → FAIL (module missing).
- [ ] **Step 3: Implement** by copying `scripts/net/ladder.ts`, swapping `ORDER` and `LEDGER`. Ledger built from the 9 current posts, owners in series order, at least: post 2 `visual hierarchy`, `de-emphasize`; post 3 `spacing scale`, `white space`, `max-width`; post 4 `type scale`, `line-height`, `letter-spacing`, `line length`; post 5 `HSL`, `palette`, `shades`, `contrast ratio`, `WCAG`; post 6 `elevation`, `box-shadow`, `drop shadow`; post 7 `aspect ratio`, `object-fit`, `overlay`; post 8 `empty state`, `accent border`; post 9 terms only if they are introduced there. Prefer narrow regexes (no bare "shadow"/"color").
- [ ] **Step 4: Run** `node --test scripts/uiux/ladder.test.ts` → PASS; `node scripts/uiux/ladder.ts --all` prints a report (non-strict, no crash).
- [ ] **Step 5: Commit** `feat(uiux): ladder checker for the UI/UX series`.

### Task 2: Rewrite `spacing-is-a-system.mdx`

**Files:**
- Modify: `src/content/blog/spacing-is-a-system.mdx` (body inside `<En>` and `<Vi>`; frontmatter `description` may change, slug and title stay unless the description no longer fits)
- Modify (if anchors change): files found by `grep -rn "spacing-is-a-system#" src`
- Possibly create: new figures `src/components/mdx/Sp*.astro` (tokens only, EN/VI via `data-lang-en`/`data-lang-vi`)
- Possibly delete: figures no longer used by any file

**Interfaces:**
- Consumes: Task 1 CLI.
- Produces: final `##` headings (anchors) Task 3 uses for `reread.anchor`.

- [ ] **Step 1:** Pick one running screen (spec suggests a booking page; writer's call) and the section list: one question-heading per idea the post teaches today (start with too much space, spacing scale, don't fill the screen, grids/fixed vs fluid widths, relative sizing, ambiguous spacing; merge/drop as needed, 5-7 sections). Drop "Keep AI-written CSS on the scale" and the chapter-style opening.
- [ ] **Step 2:** Write the EN half: opening 1-2 sentences + 4-column table (`Idea | Why it is needed | How it works | When not to use it`), numbered `## N. <question>` sections per spec "Post shape", each with its figure and the interview closer, then the end block.
- [ ] **Step 3:** Write the VI half mirroring EN (same sections and order, translated headings).
- [ ] **Step 4: Check** `node scripts/uiux/ladder.ts spacing-is-a-system --strict` → no early uses, parity OK; `node scripts/go/prose-words.ts src/content/blog/spacing-is-a-system.mdx --min 1800 --max 2800` → EN + VI total in range; `grep -n "Key takeaways\|Review questions\|AI" src/content/blog/spacing-is-a-system.mdx` → no frame leftovers.
- [ ] **Step 5:** Fix anchors from `grep -rn "spacing-is-a-system#" src`; delete orphaned figures (`grep -rln <Name> src` empty).
- [ ] **Step 6:** `npm run build` + `node --test` clean. Commit `content(uiux): rewrite spacing as a ladder chapter (pilot)`.

### Task 3: Quiz 25 questions / 5 sets

**Files:**
- Modify: `src/data/quiz/spacing-is-a-system/set-01.json` … `set-05.json` (rewrite)
- Delete: `src/data/quiz/spacing-is-a-system/set-06.json`, `set-07.json`, `set-08.json`
- Modify: `src/data/quiz/domains.ts` (`QUIZ_DOMAIN['spacing-is-a-system'] = 'interview'`; `QUIZ_MATRIX` comment `// 25 questions`; `QUIZ_APPLIED['spacing-is-a-system'] = 3`)
- Create/delete: `src/components/mdx/Uxq03*.astro` figures as needed

**Interfaces:**
- Consumes: Task 2 headings for `reread.anchor`. Model JSON on `src/data/quiz/net-dns/set-0*.json`.

- [ ] **Step 1:** Sets 01-02: 10 direct interview questions (no scenario, no figure), including at least 2 "when should you not use / break this" questions.
- [ ] **Step 2:** Sets 03-05: 15 scenario questions, each set opened by a screen-mock figure of a screen outside the post (not the running screen, no renamed case from the post), asking what is wrong / what to fix first / when the rule should bend. Stated assumptions for any number.
- [ ] **Step 3:** Update `domains.ts` as listed; delete sets 06-08 and orphaned `Uxq*` figures.
- [ ] **Step 4: Check** `npm run check:quiz-mix spacing-is-a-system` on target; `node --test` clean; read every option against `answer`/`whyRight`/`whyWrong` (all 25).
- [ ] **Step 5:** `npm run build` clean. Commit `content(uiux): spacing quiz as 25 interview questions`.

### Task 4: Pilot review handoff

**Files:**
- Modify: `CHANGELOG.md` (new top entry, Vietnamese: what changed, who decided, what is open)

- [ ] **Step 1:** Start dev server in the worktree (pick a free port), screenshot each section figure and one quiz set in light and dark and at 360px; fix any token/contrast/overflow issue.
- [ ] **Step 2:** `node scripts/uiux/ladder.ts --all` (non-strict) to record how many early uses the other 8 posts have today, for the rollout plan.
- [ ] **Step 3:** CHANGELOG entry; commit `docs: changelog for UI/UX ladder pilot`.
- [ ] **Step 4:** Hand Khang the dev URL of the post and quiz. Stop: rollout of posts 1-2, 4-9 is a separate plan after approval.
