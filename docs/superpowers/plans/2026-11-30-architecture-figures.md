# Architecture figures for the README, drawn with the site's figure kit

**Goal:** Replace the Mermaid diagrams and the Excalidraw banner with seven figures drawn the way the site draws figures (inline SVG Astro components, `DiagramIcon`, colour tokens, `{ en, vi }` text, light `fm-*` motion), and show them on the README as PNGs.

**Decided with Khang (2026-11-30):** no Mermaid; use the figure kit of kmm-study (the same kit this repo has: `src/components/mdx/DiagramIcon.astro`, `src/data/diagram-icons.ts`, `src/styles/fig-motion.css`, `scripts/figures/`); the figures go on the README (GitHub cannot run Astro, so the README shows PNGs exported from the components, in light and dark through `<picture>`).

**Rules from `scripts/figures/README.md` and the vault notes that apply:** icons only through `DiagramIcon` and only names in `diagram-icons.ts`; red marks a problem or a rejection and gold marks the safe path or the point of the figure; colours only from CSS tokens; sentence-case plain labels, no emoji, no hype words; no fixed SVG ids (each figure renders twice); at most 2 moving accents per figure; icons 22 to 30 units in a 900-wide viewBox; check by screenshot, never by estimating text width.

## Files

- Create `src/components/mdx/ArchOverview.astro`, `ArchDeploy.astro`, `ArchContent.astro`, `ArchBrowser.astro`, `ArchQuizModel.astro`, `ArchSync.astro`, `ArchWorker.astro` (one figure each, 900 wide viewBox, bilingual).
- Create `scripts/figures/readme-figs.mjs`: renders those components on a temporary page of the running dev server, screenshots each `<figure>` in English, light and dark, and writes `docs/images/<kebab-name>-light.png` / `-dark.png`.
- Modify `README.md` (banner and Architecture section use `<picture>`), `CHANGELOG.md`, `scripts/figures/README.md` (one line for the new script).
- Delete `docs/architecture.md` (Mermaid), `docs/images/architecture-overview.excalidraw`, `docs/images/architecture-overview.png`.

## Tasks

- [ ] 1. Draw the seven components; after each, screenshot and fix (overflow, icon collisions, arrow direction).
- [ ] 2. Write `readme-figs.mjs`; export all PNGs; look at each one.
- [ ] 3. Update README, remove the old files, build, `node --test`, PR.

## Review focus

Facts in every label (names, numbers, arrow direction) checked against the repo; the figures must read without JavaScript; dark mode legible; no text clipped at the exported size.
