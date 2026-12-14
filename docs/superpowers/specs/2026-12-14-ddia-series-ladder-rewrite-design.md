# DDIA series as a ladder: each post rests on the one before

Date: 2026-12-14. Status: **implemented on `feat/ddia-ladder`; Khang reviews the posts himself (no reviewer agents), PR pending.**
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

- Every post reads as one chapter: each section's first sentence ties it to the previous one, and each section answers why it exists, what it gives you and how to use it.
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

**Decision (audit 2026-12-14): no post moves.** Counts from the checker and a term scan (EN halves):

| Candidate move | What it would break | What staying breaks | Verdict |
|---|---|---|---|
| Post 9 (trouble: networks, clocks, fencing) before post 6 (replication) | Post 9 would use leader 10, quorum 6, last write wins 7, replica 3, split brain 3, failover 1, version vector 1 (31 uses) before post 6 teaches them, and its GitHub case is post 6's case | Post 6 uses *fencing* once (defined inline, `STONITH`) and *clock* 8 times (section 8 "Concurrent writes and clocks", each with its own plain gloss); posts 7 and 8 use 9's concepts once or twice | Stay: a move creates about 31 uses to fix 5 to 10 real ones |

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

### Concept ledger (audited 2026-12-14 with `scripts/ddia/ladder.ts`; hits read in context)

Result: the series is closer to a ladder than the first scan suggested. No section depends on a concept a later post
teaches; every early use below is one plain clause or already glossed inline. "Change" is what the owner of the later
post does, never a restructure.

| Concept | Taught in | Used earlier (post, EN line at 2026-12-14) | Change |
|---|---|---|---|
| idempotence, exactly-once | **8** (section "Exactly-once processing without 2PC": `message_id` in a `UNIQUE` table, same local transaction). Post 5 has a one-line table gloss; posts 9, 12, 13 build on it (9: timeout means "unknown", so retries need a key; 12: idempotent sinks, Kafka producer; 13: Stripe client key, end-to-end) | 4 (Shopify "idempotency key", L263), 5 (L608, L620, L741 glossary) | 4: add a 5-word gloss ("a unique id that lets the server spot a retry"); 5: keep the table gloss; 9, 12, 13: one clause pointing back to post 8 |
| write-ahead log, CDC, derived data | 4 (WAL), 12 (CDC); derived data defined in post 1 | 1 (WAL L144/164/166, CDC L182, derived data L142), 6 (CDC L335 table) | Post 1 is the map: each is glossed inline already, keep. 6: table cell, add "(post 12)" if kept |
| B-tree, LSM tree, Avro/Protobuf, backward/forward compatibility | 4 / 5 | 2 (L229 abstraction example; L234 compatibility defined inline) | Keep: each is one clause with a definition; post 2 links forward |
| shard | 7 | 3 (L378 TAO "edges live on the shard"), 4 (L606 Elasticsearch shards), 6 (L457 table cell) | One plain gloss each ("a piece of the data on one server") |
| fencing (token), Raft | 9 / 10 | 6 (fencing L271 defined inline with STONITH; Raft L293, L740 named only) | Keep; 6 adds "post 9 shows why timestamps and old leaders cannot be trusted" |
| Raft, ZooKeeper, consensus | 10 | 7 (L376, L379), 8 (L606 to L611 "Raft-backed 2PC"), 9 (L152 GitHub case, L400 "lock or consensus service") | One plain gloss each: "a small group of nodes that agree on one answer (post 10)". Post 9 L400 is the heaviest: fencing tokens come from a lock service, gloss it where the token is issued |
| linearizability, logical clocks | 10 | 9 (L494 Jepsen, L255 and L288 logical clocks, each glossed inline) | Keep |
| event sourcing | 3 (own section) | none; "event log" in post 3 and post 12 is the same idea | Owner 3; post 12 links back |
| Kafka (as a named example), ZooKeeper | not owned: named as an example in 5, 6, 7, 9, 10, 11 | 5 (L703, L707 broker example and registry), 10 (L494 unclean election), 11 (L441) | Not pattern-checked. Post 5 glosses "Kafka" as a message broker; others keep as an example |
| snapshot (a copy for a new follower or a backup) | 6 | none; post 8 reuses the word for snapshot isolation | Post 8 owner: say "snapshot isolation" in full, link back once |
| transactions (plain sense) | 8 | 7 (L459 multi-object transactions) | One clause in 7 |
| partition (plain), skew, p99 | 7 / 2 | 2 (L251 "partitioning" in a table row) | Keep; p99 and SLO are post 2's, used in post 1 as a map pointer |

Terms left out of the checker as too ambiguous to pattern-match: partition, snapshot, stream, batch, log, replica,
leader, follower (social-media followers in posts 2 and 3), clock, transaction, lock, consistency, Kafka, ZooKeeper,
event log, derived data. Owners judge them in context.

Owners may find more; the checker (`scripts/ddia/ladder.ts`) lists candidates and the owner judges them.

## Chapter shape (frozen by the Architecture ladder, e.g. `arch-big-picture`)

Every post, EN and VI alike:

1. **Opening.** The post's hook (case or story) stays. No separate "root idea / what this post rests on" paragraph (Khang, 2026-12-14: redundant). The ladder shows in the link sentences, not in an announcement.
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
3. Posts 2–14 in **waves of three** (2–4, 5–7, 8–10, 11–13, then 14; Khang raised it from two after the pilot), each post one Sonnet owner plus one fresh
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

## Reader test (Khang, 2026-12-14)

The post must let a newcomer organise the knowledge: for every idea say **why it exists, what it gives you, how to use it**, in plain words first, term second.
