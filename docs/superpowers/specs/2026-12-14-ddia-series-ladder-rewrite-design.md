# DDIA series as a ladder: each post rests on the one before

Date: 2026-12-14. Status: **waiting for Khang's review.**
Follows the shape of `2026-12-14-arch-series-ladder-rewrite-design.md` (Architecture ladder, PR #147) and
`2026-12-14-go-series-ladder-rewrite-design.md` (Go ladder, PR #146). Everything in
`2026-12-10-ddia-series-condensed-design.md` (14 posts, quiz 40 questions / 8 sets with sets 07–08 as interview sets,
situations that are not the post's case or the book's) still holds unless this document changes it.

## Intent

Khang (2026-12-14): do to the DDIA series what was done to Architecture and Go: **systematic and logical**, each post is
the base for the next, no concept used before it is taught. Rewrite = reorder if needed, connect, fill gaps; not a new
series. Same chapter shape as the Go and Architecture ladders. **Length: roughly flat** (Khang chose "A"): the series
was already cut about 40% on 2026-12-10, so this pass changes the shape and the links, and trims only where a post is
still much longer than its neighbours.

## Goals

- Every post reads as one chapter: root idea first, each section's first sentence ties it to the previous one.
- Across the series **no concept is used before it is taught**. A concept is taught in exactly one post. Earlier posts
  either do not mention it or give it one plain clause.
- Each section ends with an interview line (English sentence, both halves).
- Each post ends with a numbered "Remember this / Cần nhớ" list and its 5 `<InterviewQ>`.
- A newcomer can follow: plain words first, the term second, short sentences.
- Nothing that carries meaning is lost: the real outage or case, measured numbers, figures, demos, sources.

## Non-goals

- New cases, research, demos or figures. Changing slugs, URLs, shared MDX components, the quiz engine, the series page
  layout, the cover. Re-grading the quiz (40 questions stay). Quoting the book's figures. Comparing with other fields.

## Anti-goals

- 14 stand-alone essays with a sentence glued on top. A section that needs a concept taught later. A real case, number
  or figure gone with nothing in its place. EN and VI telling different stories. "Prerequisites" / "next post" boxes.
- A post made shorter by dropping the explanation a newcomer needs; a post made longer by the new interview lines
  without removing filler (net length must stay about flat).

## The ladder

**Default: keep the book order; no post moves.** Evidence (2026-12-14, EN halves, term counts per post):

| Candidate move | What it would break | What staying breaks | Verdict |
|---|---|---|---|
| Post 9 (trouble: networks, clocks, fencing) before post 6 (replication) | Post 9 uses *leader* 13 times, *quorum* 7, *replica* 4, all taught in 6 | Post 6 uses *clock* 8 times and *fencing* 3 times, taught in 9 | Stay: fewer and cheaper to fix with one plain clause in 6 |

The table is a hypothesis; the first task of the plan completes it with a full audit, and a post moves only if the audit
shows moving fixes more uses than it creates. Khang decides any move before anything is renumbered.

| # | Slug | Root idea | Rests on |
|---|---|---|---|
| 1 | `trade-offs-in-data-systems-architecture` | The map: why data systems are a set of trade-offs | root |
| 2 | `reliable-scalable-maintainable-data-systems` | How to say "good": reliability, scalability, maintainability, with numbers | 1 |
| 3 | `data-models-and-query-languages` | How data is shaped and asked for | 1, 2 |
| 4 | `storage-engines-logs-lsm-btree-columns` | How a database lays data on disk | 3 |
| 5 | `encoding-and-schema-evolution` | How data leaves one program and survives change | 4 |
| 6 | `replication-when-copies-disagree` | Many copies of the same data | 4, 5 |
| 7 | `sharding-keys-ranges-hashes-hot-spots` | Splitting the data across machines | 6 |
| 8 | `transactions-acid-isolation-anomalies-serializability` | Safe changes while others change too | 6, 7 |
| 9 | `trouble-with-distributed-systems-networks-clocks-fencing` | What goes wrong between machines | 6, 8 |
| 10 | `consistency-consensus-linearizability-logical-clocks-raft` | How machines agree | 6, 8, 9 |
| 11 | `batch-processing-unix-pipes-shuffle-dataflow-lakehouse` | Derive data from data, all at once | 4, 7 |
| 12 | `stream-processing-event-logs-cdc-windows-joins` | Derive data from data, as it arrives | 6, 11 |
| 13 | `philosophy-of-streaming-systems-unbundling-end-to-end-correctness` | Compose it all into one system and keep it correct | 8, 10, 12 |
| 14 | `doing-the-right-thing-ethics-privacy-algorithmic-bias` | What the system does to people | all |

"Rests on" is a hypothesis from the table of contents and the existing `builds` links in `series.ts`; each owner checks
it against the text and reports a failed hypothesis before anything else changes.

### Concept ledger (first cut from the 2026-12-14 scan; Task 1 completes it)

| Concept | Taught in (hypothesis) | Used earlier (scan) | Change |
|---|---|---|---|
| leader, follower, failover, split brain, quorum, sloppy quorum, version vector, last write wins, CRDT | 6 | none | none |
| shard, partition, hot spot, consistent hashing, secondary-index partitioning | 7 | 2 (2 clauses) | one plain clause in 2 |
| ACID, isolation, snapshot isolation, write skew, serializability, two-phase commit | 8 | 6 uses *snapshot* in another sense | check the sense; one clause if needed |
| fencing token, unreliable clocks, network faults | 9 | 6 (fencing 3, clock 8) | one plain clause in 6: "a timestamp or an old leader cannot be trusted; post 9 shows why" |
| linearizability, consensus, Raft, CAP, Lamport clock | 10 | 7, 8, 9 (consensus 5 to 6 each), 6 (Lamport/version vector 8) | audit which are real uses; plain clause each |
| LSM tree, SSTable, B-tree, write-ahead log, columnar storage | 4 | 1, 2 (one clause each), 1 (columnar 7, WAL 5) | post 1 is the map: named pointers allowed, one clause each |
| schema evolution, Avro / Protobuf | 5 | 2 (clause) | none |
| MapReduce, shuffle | 11 | 1 | map pointer |
| stream, change data capture (CDC), event log, Kafka | 12 | 1 (CDC 5), 5 (Kafka 4), 6 (CDC 1) | one clause each; Kafka in 5 gets a plain gloss |
| idempotence, exactly-once | 12 (hypothesis; audit decides between 8 and 12) | 5, 8, 9 (3 uses each) | decide the owner; the other posts get one clause |
| derived data, unbundling, end-to-end argument | 13 | 1, 3, 8 | one clause each |
| p99 / percentile, SLO | 2 | 1 (4 uses) | one clause in 1 |

Owners may find more; the checker (`scripts/ddia/ladder.ts`) lists candidates and the owner judges them.

## Chapter shape (frozen by the Architecture ladder, e.g. `arch-big-picture`)

Every post, EN and VI alike:

1. **Opening.** The post's hook (case or story) stays. After it, one short paragraph names the root idea and what the
   post rests on, ending "Each section builds on the one before and ends with a sentence you can say in an interview."
2. **Numbered sections.** `## 1. Topic` (topic, not a question). The DDIA posts already number their H2 headings; keep
   the slugs where the heading text does not change. The first sentence of each section ties it to the previous one.
3. **Interview line** at the end of every section, as a blockquote, English sentence in both halves:
   EN `> **Say it in an interview:** ...`, VI `> **Điểm cần nhớ khi phỏng vấn:** ...`.
4. **End.** `## Remember this` / `## Cần nhớ`: numbered list of 5 to 8 one-line points in the order taught, replacing
   the table and the "Rules of thumb" list (fold the rules into the points). Then `## Asked in interviews` /
   `## Câu hỏi phỏng vấn` with the existing 5 `<InterviewQ>`.
5. **Removed:** the "Check yourself / Tự ôn" block, any `<Concepts>` box and TL;DR callout, with their unused imports.
6. **Kept:** `<Figure>`, demos (`DemoFrame`), the real outage or case, sources, cover, quiz figures.

## Length

Prose words (`node scripts/go/prose-words.ts <post.mdx>`, EN + VI, code excluded): **roughly flat, within ±10% of
today's count.** The new section links, interview lines and opening paragraph add about 500 words; trim filler and
repetition to pay for them. The three longest posts may drop more: replication (9,296) to about 8,000, encoding (8,367)
to about 7,500, storage engines (7,748) to about 7,000. A post outside ±10% (other than these three) is flagged in the
PR body with the reason. Baselines (2026-12-14, EN+VI): 1 trade-offs 4,678; 2 NFR 4,693; 3 data models 7,098; 4 storage
7,748; 5 encoding 8,367; 6 replication 9,296; 7 sharding 6,181; 8 transactions 7,049; 9 trouble 5,865; 10 consensus
6,781; 11 batch 6,929; 12 stream 6,775; 13 unbundling 6,148; 14 ethics 5,399. "Nothing lost" and "a newcomer can
follow" win over the number.

## Quiz

- 40 questions / 8 sets per post stay (sets 07–08 are the interview sets, `QUIZ_DDIA_INTERVIEW`); ids, `level` and
  `kind` slots unchanged.
- Set JSON uses `explanation.reread.anchor`. Headings are already numbered, so most anchors keep working; an anchor
  changes only where a heading is renamed or merged. `quiz.test.ts` catches a broken one.
- The owner reads all 40 questions against the rewritten text and greps the quiz for the idea in a sentence before
  cutting it (Architecture lesson: a cut sentence can be the only support for a quiz answer). A question that leaned on
  removed text is reworded in its slot; its explanation must still be true.
- Gate: `node --test` clean and `npm run check:quiz-mix <slug>` on target. `QUIZ_APPLIED` is not bumped unless a
  question id changes (expected: none).

## Approaches

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | Rewrite into the chapter shape, keep length about flat, keep the book order unless the audit forces a move | Touches all 14 posts, 2 at a time; the series stays as long as today | **Picked by Khang** |
| B | Same, but cut another ~20% like Architecture | Shorter, but the series was cut 40% four days ago and the interview lines add words | Not picked |
| C | Only fix the flagged breaks and add links | Cheapest, but the series would read with two shapes | Not picked |

## Order of work

1. Spec, plan; checker `scripts/ddia/ladder.ts` with the audited ledger; `series.ts` `builds` brought in line.
2. Pilot: post 1. Khang approves the shape before the rest.
3. Posts 2–14 in **waves of two** (2+3, 4+5, 6+7, 8+9, 10+11, 12+13, then 14), each post one Sonnet owner plus one fresh
   Sonnet reviewer, on the integration branch `feat/ddia-ladder`, one worktree per owner, merged in before the next wave.
4. Last: `series.ts` pitch, `CHANGELOG.md`, `AGENTS.md` line, browser spot check, one PR into `main`.
5. Gate every post: `npm run build` and `node --test` clean, EN/VI parity, SVG overflow scan if a figure changed.

## Decisions made without Khang (AI's calls, Khang to correct)

- No post moves unless the audit shows a net gain; then Khang decides.
- Owners use unique scratch filenames (`post-NN-...`); parallel agents shared a scratchpad and overwrote each other's
  files in the Architecture run.
- Reviewers read only: ladder, nothing lost, EN/VI parity, quiz answers against the new text, and anything the owner
  cut that a quiz question needs. No style review.
- Remember lists replace the tables, rules of thumb are folded into the points.
- The "Rests on" column and the ledger are hypotheses; the audit result replaces them in this document.

## Left to the builder

- Exact section order inside a post (it must follow the ladder), wording of link sentences and interview lines.
- Which sentences to trim to keep the length flat.
- Remember-list wording (5 to 8 points).
