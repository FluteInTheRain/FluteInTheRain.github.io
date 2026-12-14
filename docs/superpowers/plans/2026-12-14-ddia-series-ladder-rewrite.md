# DDIA Series Ladder Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the 14 DDIA posts into the chapter shape of the Go and Architecture ladders (numbered
sections that build on each other, interview lines, numbered "Cần nhớ", no "Tự ôn"), keeping the length about flat,
so no post leans on a concept a later post teaches.

**Architecture:** A small checker (`scripts/ddia/ladder.ts`, cloned from `scripts/arch/ladder.ts`) holds the concept
ledger and lists early uses and EN/VI mismatches, so every owner judges the ladder the same way. An audit in Task 1
decides whether any post moves (default: none). A pilot (post 1) is approved by Khang. Then the posts go in **waves of
three**: one Sonnet owner per post, one fresh Sonnet reviewer per post, on the integration branch `feat/ddia-ladder`. The
whole series reaches `main` as one PR.

**Tech Stack:** Astro 7 MDX posts (`<En>` / `<Vi>` halves), quiz JSON in `src/data/quiz/<slug>/set-0N.json`,
`node:test`, Node scripts run directly as `.ts`.

**Spec:** `docs/superpowers/specs/2026-12-14-ddia-series-ladder-rewrite-design.md` (read it; this plan does not repeat
the chapter shape, ladder table or decisions). **Model post:** `src/content/blog/arch-big-picture.mdx` (shape) and, once
done, `src/content/blog/trade-offs-in-data-systems-architecture.mdx` (DDIA pilot).

## Global Constraints

- Slugs and URLs do not change. No shared MDX component is edited. Colours from CSS tokens.
- At most **3 posts in parallel** (Khang, 2026-12-14: was 2, raised to 3 after the pilot). Subagents use model `sonnet`.
- Section headings are numbered topics, not questions. First sentence of a section ties it to the previous one.
- Interview line markup, English sentence in both halves: EN `> **Say it in an interview:** ...`, VI `> **Điểm cần nhớ khi phỏng vấn:** ...`.
- End block: `## Remember this` / `## Cần nhớ` as a numbered list of 5–8 one-line points (no table, rules of thumb folded in), then
  `## Asked in interviews` / `## Câu hỏi phỏng vấn` with the existing 5 `<InterviewQ>`. "Check yourself / Tự ôn", `<Concepts>`
  boxes and the TL;DR callout are removed, with their now-unused imports.
- Keep every figure, demo, real outage or case, measured number and source. Links to other posts use the post number in the ladder table.
- No "prerequisites" or "next post" boxes. No comparison with other fields. No "illustrative / minh họa" labels. No bold "Short answer." lead-ins.
- Text for newcomers: plain words first, then the term, short sentences. Vietnamese is written from the meaning, in plain tech-writing register.
- Length: **roughly flat, within ±10%** (replication, encoding, storage may drop to about 8,000 / 7,500 / 7,000). "Nothing lost" and "a newcomer can follow" win over the number.
- Quiz: 40 questions / 8 sets stay, ids and `level`/`kind` unchanged; `explanation.reread.anchor` must stay a real heading slug of the post
  (headings are already numbered); reword a question only if it leaned on removed text. **Before cutting a sentence, grep the quiz folder for
  the idea it carries** (a cut sentence was the only support for a quiz answer in four Architecture posts).
- Scratch files: parallel agents share one scratchpad; any temp file must have your post number in its name (`post-NN-...`), or live untracked inside your own worktree.
- macOS: never `sed -i -E`; use Python or `sed -i ''`. Never `git add -A` outside your own post and quiz folder.
- Agents cannot view images; a human checks figures. Re-run any code or demo model whose output the text states.
- Commit messages in English, trailer `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; CHANGELOG in Vietnamese. gh as FluteInTheRain: `GH_TOKEN=$(gh auth token -u FluteInTheRain) gh ...`.
- Gate after each task: `npm run build` and `node --test 'src/**/*.test.ts' 'scripts/**/*.test.ts'` clean.

Baseline prose words (2026-12-14, EN+VI): 1 trade-offs 4,678 · 2 reliable-scalable 4,693 · 3 data-models 7,098 · 4 storage 7,748 ·
5 encoding 8,367 · 6 replication 9,296 · 7 sharding 6,181 · 8 transactions 7,049 · 9 trouble 5,865 · 10 consensus 6,781 ·
11 batch 6,929 · 12 stream 6,775 · 13 unbundling 6,148 · 14 ethics 5,399.

## Review Focus

- **Anchors in quiz sets break** when a heading is renamed or merged. Pinned by `quiz.test.ts` and the owner's anchor step.
- **A post's "Rests on" hypothesis is wrong** (it really needs a later concept). The owner reports it instead of reordering silently; Khang decides.
- **A real outage, number or figure lost while trimming.** The reviewer compares with the post at the wave's start commit (`git show <start-commit>:src/content/blog/<slug>.mdx`).
- **VI half drifts from EN.** Pinned by `parity()` (same headings, same interview lines, same 5 `<InterviewQ>`).
- **A quiz answer the changed text no longer supports,** including the two interview sets (07–08) whose answers restate the post. Owner reads all 40; reviewer re-reads them.
- **Idempotence has no clear owner** (used in 5, 8, 9, 12, 13). Task 1 names one; the others get one plain clause.

---

### Task 1: Ladder checker and audited ledger

**Files:**
- Create: `scripts/ddia/ladder.ts`, `scripts/ddia/ladder.test.ts`
- Modify: `docs/superpowers/specs/2026-12-14-ddia-series-ladder-rewrite-design.md` (ledger table, move decision)

**Interfaces:**
- Produces (used by every post task), same shape as `scripts/arch/ladder.ts`:
  - `ORDER: string[]` the 14 DDIA slugs (the full slug, no prefix), index 0 = post 1, as in the spec's ladder table.
  - `interface LedgerEntry { term: string; pattern: RegExp; owner: number }` and `LEDGER: LedgerEntry[]` (owner = post number): the spec's ledger concepts, for example leader/follower/failover/quorum 6; shard/partition/hot spot 7; isolation/snapshot isolation/write skew/serializability/two-phase commit 8; fencing token/clock skew 9; linearizability/consensus/Raft/CAP/Lamport 10; LSM/SSTable/B-tree/write-ahead log 4; Avro/Protobuf/schema evolution 5; shuffle/MapReduce 11; CDC/event log/exactly-once/Kafka 12; derived data/unbundling/end-to-end 13. Terms that name a whole post's title word and are ordinary English (for example "partition" as a plain verb) are matched with word boundaries and judged by the owner.
  - `earlyUses(mdx: string, postNumber: number, ledger?: LedgerEntry[]): { term: string; line: number; text: string }[]` scans only the EN half before `## Remember this`, returns uses of terms whose `owner > postNumber`.
  - `parity(mdx: string): string[]` returns problems (empty = ok): differing number or numbering of `## ` headings between `<En>` and `<Vi>`, differing count of interview-line blockquotes, `<InterviewQ` count not 5 in each half.
  - CLI: `node scripts/ddia/ladder.ts <slug> | --all [--strict]`; exit 0 always, exit 1 with `--strict` when a parity problem exists.

- [ ] **Step 1: Write failing tests in `scripts/ddia/ladder.test.ts`:** `ORDER has 14 slugs and every src/content/blog/<slug>.mdx exists`; `earlyUses finds "quorum" in post 2 text and nothing for the same text at post 6`; `earlyUses ignores text after "## Remember this" and the <Vi> half`; `parity reports a Vi half with one heading fewer`.
- [ ] **Step 2: Run** `node --test scripts/ddia/ladder.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement `scripts/ddia/ladder.ts`** by copying `scripts/arch/ladder.ts` and replacing `ORDER`, `LEDGER` and the file path (`src/content/blog/<slug>.mdx`, no `arch-` prefix). Keep the `<En>`/`<Vi>` block handling (DDIA posts have many `<En>` blocks per file: concatenate them).
- [ ] **Step 4: Run the tests.** Expected: PASS (the parity test uses a string fixture, not a post, because the old posts have a Check-yourself block).
- [ ] **Step 5: Audit.** Run `node scripts/ddia/ladder.ts --all`. Judge each hit by the spec's rule (fine as one plain clause; a break if the section's explanation depends on it). Record real breaks as rows in the spec's ledger table with "Taught in / Used earlier / Change"; **decide the owner of idempotence and exactly-once**; confirm or reject the move hypothesis in the spec's table. If the audit shows a move would fix more uses than it creates, **stop and ask Khang** before Task 2; otherwise write "no move" with the evidence.
- [ ] **Step 6: Commit** `scripts/ddia/` and the spec: `git commit -m "feat: ladder checker and ledger for the DDIA series"`.

### Task 2: Series data in line with the ladder

**Files:**
- Modify: `src/data/series.ts` (the `ddia` entry, ~lines 333–520: `parts[].builds`, pitch), only if Task 1 changed the order or a `builds` link points at a later part.

- [ ] **Step 1: Compare** each part's `builds` with the spec's "Rests on" column and the Task 1 result; make `builds` list only earlier parts and match "Rests on". If nothing changes, write "no change" in the ledger and skip Step 2.
- [ ] **Step 2: Run** `npm run build` and `node --test`. Expected: clean; series page order unchanged unless a move was approved.
- [ ] **Step 3: Commit** `git commit -m "content: align DDIA series builds with the ladder"` (skip if no change).

### Task 3: Pilot, post 1 (`trade-offs-in-data-systems-architecture`)

One owner and one reviewer, no parallel post. Same owner and reviewer procedure as the wave tasks below.

- [ ] **Step 1: Owner rewrites post 1** (post 1 is the map: it may name later ideas as pointers, one plain clause each, each linking to the post that teaches it). Show the series ladder table as the post 1 "map" section only if it is short (6 to 9 rows) and its order matches the spec table.
- [ ] **Step 2: Reviewer checks** the four things; owner fixes one round; merge into `feat/ddia-ladder`.
- [ ] **Step 3: Khang reviews the pilot** (local URL `/blog/trade-offs-in-data-systems-architecture/`). **Stop here until Khang says OK.** Fix what he asks, record the frozen shape in the spec.

### Tasks 4–8: The posts, three at a time

Each task is one wave of **three posts run in parallel** (three owners, three reviewers), then merged. Waves: 4 → posts 2, 3, 4 ·
5 → posts 5, 6, 7 · 6 → posts 8, 9, 10 · 7 → posts 11, 12, 13 · 8 → post 14 alone.
Slugs are in the spec's ladder table. Do not start a wave before the previous one is merged and the gate is clean on
`feat/ddia-ladder`. Give every owner the START commit (current integration HEAD) and the baseline word count.

**Files per post (owner may touch only these):** `src/content/blog/<slug>.mdx`, `src/data/quiz/<slug>/set-0*.json`.
If the post needs a shared file changed, the owner reports it instead (post 14's demo or model files, if any, are the
only expected exception; the reviewer checks `git diff --stat`).

**Interfaces:**
- Consumes: the model posts, `scripts/ddia/ladder.ts`, the spec's ledger and chapter shape.
- Produces: the post in the chapter shape, quiz anchors checked, a report listing: baseline vs new prose words, every cut of a real fact or date, any "Rests on" hypothesis that failed, any quiz question reworded.

**Owner procedure (one Sonnet agent per post; give it slug, number, START commit, spec and plan paths, model post):**

- [ ] **Step 1: Setup.** From the repo root: `git worktree add .claude/worktrees/ddia-<NN> -b feat/ddia-ladder-<NN> feat/ddia-ladder`, then `ln -s <repo>/node_modules .claude/worktrees/ddia-<NN>/node_modules`. Work only in that worktree with absolute paths.
- [ ] **Step 2: Read** the model post, the spec, the old post (both halves) and the 8 quiz sets. Run `node scripts/ddia/ladder.ts <slug>`. Write down the post's root idea (one sentence) and the order of its ideas from simple to hard.
- [ ] **Step 3: Rewrite the EN half** in the chapter shape. Trim filler, asides and repeated explanations to pay for the new link sentences and interview lines; keep every figure, demo, case and number. A real early use becomes one plain clause or a short plain gloss.
- [ ] **Step 4: Rewrite the VI half** to match section for section, from the meaning. Then `node scripts/ddia/ladder.ts <slug> --strict`. Expected: no parity problems, no early use needing more than one clause.
- [ ] **Step 5: Quiz.** Check every `explanation.reread.anchor` is a real heading slug (and the label matches if a heading was renamed); read all 40 questions against the new text, including sets 07–08; grep the quiz for the idea of every sentence you cut; reword only what leaned on removed text. Run `node --test 'src/**/*.test.ts'` and `npm run check:quiz-mix <slug>` (Expected: pass / on target).
- [ ] **Step 6: Measure and build.** `node scripts/go/prose-words.ts src/content/blog/<slug>.mdx`; `npm run build`. Report the change; flag it if outside ±10% (other than the three long posts).
- [ ] **Step 7: Commit** own files only: `git add src/content/blog/<slug>.mdx src/data/quiz/<slug> && git commit -m "content: <short name> as a chapter (DDIA ladder rewrite)"`.

**Reviewer procedure (separate fresh Sonnet agent per post):**

- [ ] **Step 8: Check four things and report findings with line numbers:** (a) ladder: a section whose explanation needs a concept the ledger places in a later post; (b) nothing lost: every old heading topic, real outage or case, measured number, figure and demo is in the new post, and judge every cut the owner listed against the quiz and the InterviewQ answers; (c) EN/VI parity: same sections, same order, same interview lines, same numbers; (d) quiz: read all 40 questions with options and answers against the new text; every marked answer must be stated in the post; every `reread.anchor` is a real slug; `git diff --stat <start> HEAD` touches only the post and its quiz folder.
- [ ] **Step 9: Owner fixes** confirmed findings (one round), re-runs Steps 4–6.
- [ ] **Step 10: Merge** the finished post branches into `feat/ddia-ladder` (`git merge --no-ff feat/ddia-ladder-<NN>`), remove the worktrees and branches, then run the gate. Expected: clean. Append the wave to the ledger file.

### Task 9: Series polish, docs, spot check, PR

**Files:**
- Modify: `src/data/series.ts` (`ddia` pitch, per-part `hook` if stale), `CHANGELOG.md`, `AGENTS.md` (the DDIA line), the spec (status)

- [ ] **Step 1: Series text.** Update the pitch so it says each post stands on the one before; keep part order. Re-run `node scripts/ddia/ladder.ts --all --strict`. Expected: no parity problems; each remaining early use is one plain clause.
- [ ] **Step 2: Whole-series gate:** `npm run build`, `node --test 'src/**/*.test.ts' 'scripts/**/*.test.ts'`, `npm run check:quiz-mix` for all 14 slugs. Expected: clean.
- [ ] **Step 3: Browser spot check** (Claude in Chrome, local dev server) of posts 1, 6, 10 and 12: section structure, dark mode, 360 px width (iframe), console errors, quiz "reread" links on the quiz page (script: every reread link resolves), series page order. Report what was seen; do not claim more.
- [ ] **Step 4: `CHANGELOG.md`** entry in Vietnamese (done / who decided / what is open) and a one-line update to the DDIA line in `AGENTS.md`; spec status.
- [ ] **Step 5: Merge current `main` into the branch, push and open one PR** into `main` (as FluteInTheRain). Body: ladder table, whether any post moved, word counts per post, posts outside ±10%, failed "Rests on" hypotheses. **Wait for Khang to merge.**
- [ ] **Step 6: After merge**, add the entry to `/Users/nguyennhatkhang/.claude/work-log/khang-work-log.md` (problem, solution, result, one CV line, no invented numbers) and update the KB note `general/portfolio-ddia-series-condensed-interview.md`.
