# UI/UX Ladder Rewrite: Rollout of the Other 8 Posts

> **For agentic workers:** one writer agent per post, all in the same worktree, each touching only its own post's files.
> The lead owns shared files, commits, builds and the final read. Khang approved the pilot and this rollout on 2026-12-28.

**Goal:** rewrite posts 1, 2 and 4-9 in the shape of the approved pilot `spacing-is-a-system`, each with a 25-question quiz.

**Spec:** `docs/superpowers/specs/2026-12-18-uiux-series-ladder-rewrite-design.md`. **Model:** the pilot post and its quiz.

## Global Constraints

- Slugs, order, titles, dates and covers stay. No new dependency, no change to shared components.
- Section = concept heading, bridge (from section 2), four paragraphs with the fixed bold lead-ins, interview line.
- Every section has a visual. Only facts, numbers and quotes already sourced in the old post, or newly checked and listed.
- 3,000-4,200 prose words EN + VI. Vietnamese is written from the idea, not translated.
- Quiz: sets 01-02 direct (10), sets 03-05 screen scenarios (15), screens different from the post's running screen.

## Review Focus

- Bridges that only announce the next topic instead of naming what is still wrong.
- Quiz answers that contradict the option text, or where the right option is always the longest.
- Figures: clipped Vietnamese, untranslated labels, dark mode, 360px.
- Invented facts, or a real case whose source was dropped.

## Running screens (one per post, no repeats)

| Post | Screen |
|---|---|
| 1 `design-before-you-prompt` | borrowing app of a small library, first version |
| 2 `visual-hierarchy-rank-before-you-style` | order page in an online shop's admin |
| 3 `spacing-is-a-system` (done) | clinic booking page |
| 4 `typography-is-a-scale-not-a-slider` | article page of a local news site |
| 5 `color-is-a-palette-not-a-picker` | personal budget dashboard |
| 6 `depth-is-light-not-drop-shadow` | file-sharing page with a menu and a delete dialog |
| 7 `images-need-containers-not-hope` | restaurant page with owner and guest photos |
| 8 `finishing-touches-that-make-ui-feel-real` | a freelancer's invoices page |
| 9 `leveling-up-your-design-eye` | hotel search results page |

## Tasks

- [x] **1. Shared setup (lead).** `domains.ts` for all 8 posts, `scripts/uiux/quiz-labels.ts`, length range in the spec.
- [ ] **2. Eight posts and quizzes (one agent each).** Gate per post: ladder `--strict`, prose words, `quiz-labels`,
  `check:quiz-mix`, own figures viewed in both languages.
- [ ] **3. Lead review.** Read every post and quiz, view figures, send fixes back once.
- [ ] **4. Close.** Orphaned figures removed, series text and AGENTS.md updated, full tests and build, CHANGELOG. No push
  before Khang has looked.
