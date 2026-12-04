# DDIA quizzes: replace the sets that replay the post's own cases (design)

Date: 2026-12-03. Branch: `feat/ddia-quiz-applied` (worktree `../portfolio-ddia-quiz`). Decided with Khang the same day
(he picked option A: targeted rewrite, not a full one).

## Why

Khang wants review quizzes that make the reader apply the post to situations they meet at work, not recall the post.
A scan of the 14 DDIA quizzes (560 questions, 112 sets, matrix v1, domain `code`) found them mostly in good shape:

- Only 4 stems point back at the post ("described in the post", "causes from the post").
- Numbers the reader needs are given in the scenario, not recalled.
- The 42 `remember` questions mostly ask a concept ("what is a transaction", "what does a watermark assert").

The problem: **30 sets use the post's own case as their scenario** (Flexcoin, 37signals, GitHub 2018, Shopify Longboat,
Notion, the $11 transfer from account 4321...). A reader who read the post recognises the story and already knows its
lesson, so the set tests memory of the post, not transfer. Example: `trade-offs` s05q2 asks for "the right reading of the
37signals case", and the answer is the conclusion the post wrote.

The method follows the UI/UX version of this work (`docs/superpowers/specs/2026-12-03-uiux-quiz-applied-design.md`);
the infrastructure commit from that branch (`QUIZ_APPLIED`, `mentionsPost`, `quizStorageKey`) is cherry-picked here.

## Scope

### Sets to rewrite (30 sets in 12 posts)

| # | Post | Sets | The post's case each set replays |
|---|---|---|---|
| 01 | `trade-offs-in-data-systems-architecture` | 03 04 05 06 07 08 | Hex/Fivetran WAL, Photoroom 31.7 TB replica, 37signals, Segment 140 services, Prime Video, Spotify key shredding |
| 02 | `reliable-scalable-maintainable-data-systems` | 04 | Twitter home timeline (fan-out on read) |
| 03 | `data-models-and-query-languages` | 06 | Facebook TAO (unnamed) |
| 04 | `storage-engines-logs-lsm-btree-columns` | 03 08 | Discord Cassandra→ScyllaDB, GitHub Blackbird code search |
| 07 | `sharding-keys-ranges-hashes-hot-spots` | 01 06 07 | Notion VACUUM, Slack/Vitess, Notion 480 schemas |
| 08 | `transactions-acid-isolation-anomalies-serializability` | 01 06 | Flexcoin, Starbucks gift cards |
| 09 | `trouble-with-distributed-systems-networks-clocks-fencing` | 02 04 06 08 | GitHub 2018, Cloudflare leap second, HBase GC pause, AWS formal methods / deterministic simulation |
| 10 | `consistency-consensus-linearizability-logical-clocks-raft` | 08 | Jepsen etcd 3.4.3 |
| 11 | `batch-processing-unix-pipes-shuffle-dataflow-lakehouse` | 01 08 | the post's measured pipe/sort run, LinkedIn Venice |
| 12 | `stream-processing-event-logs-cdc-windows-joins` | 02 | Shopify Longboat |
| 13 | `philosophy-of-streaming-systems-unbundling-end-to-end-correctness` | 02 05 06 07 | Alice/Bob unfriend, exchange-rate stream join, $11 from account 4321 (two sets) |
| 14 | `doing-the-right-thing-ethics-privacy-algorithmic-bias` | 02 04 07 | COMPAS, Dutch childcare benefits, GM/OnStar |

`#` is the post's place in the series (`src/data/series.ts`), used as the figure prefix `Dq<NN>`.
`encoding-and-schema-evolution` and `replication-when-copies-disagree` need nothing.

### Wording fixes in sets that stay

These sets are fine as tests but would trip the post-reference guard once their post is registered:

- `consistency` s01q3 ("described in the post") and s02q1 ("in the post" / "trong bài"): reword so the stem stands alone.
- `stream` set-06 context: drop "(the names are the post's own labels)".
- `data-models` set-01 (context VI, s01q2 VI) and set-02 (context EN+VI): "post" here means a social-media post. Use
  "bài đăng" in VI and avoid "the post" in EN ("each post", "a post's author"). Meaning unchanged.

### Out of scope

- The posts, matrix v1/v2 and `matrix.ts`, the quiz page UI, the other 82 sets.
- Moving DDIA to matrix v2.
- The `ai` track stays: DDIA is domain `code`, so "an AI assistant says…" questions keep their slots.

## Rules for a rewritten set

**Keep the slots.** Every question keeps its `id`, `level`, `track`, `type`, `difficulty` and number of answers (a
`multi` stays a `multi` with the same count). The set keeps its `id`. So quiz-wide totals and v1 validation cannot move.
Only the scenario, stems, options, explanations, `topic`, `ref`, `reread` and media change.

**The scenario is outside the post and outside the series.** Two kinds, author's choice per set:

- **A. A system the reader works on.** Invented, concrete (sizes, rates, latencies, configs, a trace), and every
  invented number is an assumption stated in the sentence ("Suppose the replica lags 4 s…" / "Giả sử replica trễ 4 giây…").
- **B. A real public incident or engineering write-up that no DDIA post uses.** Check with
  `grep -il "<company>" src/content/blog/<each DDIA slug>.mdx`. Every fact comes from a page the author opened
  (WebFetch); that URL is the `ref` of each question relying on it. If the source does not show a fact, leave the fact out
  or switch the set to kind A. No made-up details about real companies.

For each post, at most half of its rewritten sets are kind B (a 1-set post may use either kind).

**What each question asks.**

- The `remember` question asks a principle in plain terms; it may sit inside the new scenario. Never a name, number,
  date or story from the post, and never a product default to recall ("what is Spark's default threshold").
- Every other question has the reader predict, compute, diagnose, choose or argue about the scenario in front of them.
  The test: a reader who understood the post's ideas but forgot all its stories can answer every question.
- Banned in stems and `context.text` (EN and VI, enforced by `mentionsPost`): "the post / this post / the article",
  "trong bài / theo bài / bài viết / bài nói / bài khuyên / bài cho rằng". Do not ask what "the post" prefers or did.
- Banned as scenarios: any case, company story, worked example, demo or figure from this post. The author reads the post
  first and lists them.
- `explanation.whyRight` names the principle; `reread.anchor` points at the post section that teaches it (a real
  heading slug, as today), so a reader who missed knows where to go back.
- `ai`-track questions judge what an AI assistant wrote about the new scenario (code, a verdict, a plan). They stay
  concrete: real code or config, a definite claim to check.
- No two rewritten sets of one post share a domain (two shops, two chat apps…), and they must differ from the
  scenarios of the post's sets that stay.

Everything else is as the existing quiz rules: 4 options for single (no "all/none of the above"), correct option not
visibly the longest, answer positions varied, each wrong option has a `whyWrong` naming a real misconception,
difficulty never drops inside a set, `verifiedBy` for any computed value, bilingual strings written natively (VI uses
the post's own VI terms), `context.text` in short lines with `• ` bullets, no "illustrative / minh họa" labels,
humanizer voice.

## Figures

Each of the 30 old sets uses one figure that no other set uses (`RentOwnSteps`, `Github43sFailover`…). A rewritten set
gets a new `src/components/quiz/figures/Dq<NN><Name>.astro` (inline SVG, CSS tokens only, `var(--act-3)` for accent,
bilingual `<tspan data-lang-en/vi>`, text 13+ in a viewBox about 600 wide, never prints the answer, `{`/`}` written as
`&#123;`/`&#125;`), and the old figure is deleted in the same commit. A set whose type mix includes `diagram` must keep
a figure.

## Registration and progress

When a post's sets are done, its slug goes into `QUIZ_APPLIED` with version `2`. That turns on the post-reference guard
for the whole quiz and gives returning readers a fresh `localStorage` key (`quiz:<slug>:v2`), so old answers are not
graded against new questions. The cost: a reader loses saved answers on the sets that did not change too. Accepted.

## Process

1. Pilot: `trade-offs` (6 sets, the worst post). One authoring agent, one fact-review agent, gates, screenshots.
   Khang reads it on the dev server; his notes go into the brief.
2. Rollout: the other 11 posts in parallel, one authoring agent per post (only its own set files and figures), then one
   fact-review agent per post.
3. Gates per post: `node scripts/quiz/validate.ts` on every changed set, `node --test`, `npm run build`, screenshots
   of every new figure (light EN, light VI, dark VI, 360px).
4. One PR for the branch; CHANGELOG entry.

## Pilot notes (2026-12-03)

The pilot (`trade-offs`, sets 03 to 08) shipped after two review rounds. Khang read it and called it good enough for now.
What the review caught, and what the rollout brief must say up front:

- **Same mechanism, different story.** The first set-03 had a credential change silently stop a CDC connector, a slot
  pin WAL and the disk fill in days. That is the post's Hex case with new names. A new scenario changes the trigger, the
  shape of the failure and the fix the reader has to find.
- **Stay inside what the post teaches.** The first set-04 drifted into `hot_standby_feedback` and MVCC bloat, which the
  post never explains.
- **The scenario must support the key.** A "steady" job that ran 6 hours of 24 made the keyed answer arguable; a fix sized
  for the steady rate could never drain a backlog.
- **Answer length.** The correct option was strictly the longest in 16/25 EN single-answer questions; after fixes, 8/26.
  Target: at most a third, per language, and the two keys of a multi must not be the two longest options.
- **`ai` slots need an AI claim** to judge; one question had none.
- **Card fit.** Code lines over about 60 characters get clipped; VI labels in figures run longer than EN.

Left open from the pilot (Minor): s03q5 key is the longest again (EN 114 vs 109); s04q4 option b in VI repeats "mỗi
đêm"; s06q4 key e is 11 characters longer than any other EN option.

## Next session: rollout (plan Task 3)

1. New branch `feat/ddia-quiz-applied-rollout` from `main` (this branch is merged; a merged PR does not take new commits).
2. Recreate the helper scripts from this branch's worktree workspace (`.superpowers/sdd/2026-12-03-ddia-quiz-applied/`:
   `mp.ts`, `slots.ts`, `longest.ts`, `authoring-brief.md`) if that folder is gone. The brief's last section holds the
   notes above.
3. Run Task 3 of `docs/superpowers/plans/2026-12-03-ddia-quiz-applied.md`: 11 posts, 24 sets, one authoring agent per
   post, then one fact-review agent per post (Opus did well on the pilot), then register each slug in `QUIZ_APPLIED`.
4. Fix the three pilot Minors above in the same branch.
5. Gates, screenshots, CHANGELOG, PR (plan Tasks 3 and 4).

## Rollout notes (2026-12-03)

Done on `feat/ddia-quiz-applied-rollout`: the 24 remaining sets, all kind A, every post registered in `QUIZ_APPLIED`.
The fact reviewer flagged 10 of 11 first drafts as the post's case renamed, even with the pilot lessons in the brief.
What fixed them fastest: a scenario where the post's own fix is the wrong answer (copying at write time for a watchlist,
an expiry job that skips `modified_at` so no poll interval helps, a scan that is enough at launch). Figures: `DiagramIcon`
takes its centre, so place icons at box corner + (size/2 + 8), not at the corner.
