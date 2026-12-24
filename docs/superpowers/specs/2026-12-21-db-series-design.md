# Database series: the core of relational databases, understood as flows

Date: 2026-12-21. Status: **draft, waiting for Khang's approval** (length settled 2026-12-21: no cap).
Source book: "Database System Concepts", 7th ed., Silberschatz, Korth, Sudarshan (2019). The PDF is local only
(`~/Downloads/Database System Concepts, Seventh Edition ….pdf`), never committed, never quoted.

## Intent (Khang, 2026-12-21)

- A new bilingual EN/VI blog series about databases, built on this book.
- Goals, in Khang's words:
  1. Grasp the **most essential** knowledge, not all of it. Whoever wants depth on one topic reads the book.
  2. Understand it well enough to **apply it at work**, and to know where in a real system a given concern lives
     (which layer, which mechanism, which setting).
  3. Be able to **pass a middle-level interview** on databases.
- Learn the **flow and the essence**: why a thing exists, what problem it removes, how it works inside, when to use
  it and when not. These four questions are a **lens for the writer, not a visible template**: no question
  headings, no bold "Why it exists." lead-ins, no Q&A form.

## Non-goals and anti-goals

- Not a full course of the book. Chapters 8-11 (semi-structured data, application development, big data
  analytics), 20-23 (parallel and distributed), 24-32 (advanced and online chapters) are out.
- Distributed topics (replication, sharding, distributed transactions, consensus) are out: the DDIA series already
  covers them. A post may say "spreading this over many machines is a different problem" and link the DDIA post, in
  one sentence at most.
- No "where to read more" / "Go deeper: chapter N" section or line (Khang, 2026-12-21). The References section that
  every post already has keeps crediting the book.
- **Anti-goal:** a glossary of definitions to memorise. If a section can be read as "X is Y" without the problem that
  made X necessary, it failed.
- No story or day-by-day plot, no comparison sections with other database
  products beyond what a sentence needs.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | Core of both halves of the book, practical angle: SQL + design (ch. 2-7), then storage, indexes, query processing, transactions, concurrency, recovery (ch. 12-19), single node only | Fits all three goals; each topic shallower than the book |
| B | Internals only (ch. 12-19) | Strong for "how does it work" interviews; overlaps DDIA; misses SQL and schema design, the part used most at work |
| C | Usage only (SQL, design, indexes from the app side) | Usable at once; weak on "how does an index / isolation work" questions |

Khang picked A (2026-12-21), dropping the "where to read more" line.

## The section shape (replaces the four-question format for this series)

Each numbered section (heading = the concept) is **2-4 short paragraphs of plain prose that follow one flow**:

1. the problem as you meet it in a real system (a slow query, two users editing the same row, a crash mid-write);
2. the idea that removes it ("so the database keeps…");
3. how it works inside, carried by **one figure** and at most one short SQL block with its real output;
4. when it helps and when it hurts, **derived from the cost of that mechanism** ("because every insert also updates
   the B+tree, an index on a write-heavy column…").

The causal chain from the four-question format stays (each part follows from the one before), but the joints are
ordinary sentences, never labels. Then one line `Say it in an interview / Nói khi phỏng vấn` (1-2 sentences a middle
candidate would say).

"Where it lives" (goal 2) is carried inside part 3: name the component that does the work (planner, buffer pool, lock
manager, WAL writer) and, when there is one, the PostgreSQL view or setting that shows it (`EXPLAIN`, `pg_locks`
`pg_stat_statements`, `default_transaction_isolation`). One series figure, the **engine map** (post 1), is reused small
at the top of later posts with the part that post opens highlighted.

## Post shape

- Opening: 2-3 sentences on the problem this post solves, then a short "ideas | problem each one removes" table.
- 4-6 numbered sections in the shape above, every section with a figure (figures drawn on-page with site tokens
  .
- End: `Remember this / Cần nhớ` (term table + 3-5 rules of thumb), `Asked in interviews / Câu hỏi phỏng vấn`
  (5 `<InterviewQ>`, hint = 3 points), References.
- Length: **no word cap** (Khang, 2026-12-21: "word count does not matter as long as it is logical and easy to
  learn"). The test is that every paragraph moves the flow forward; cut what does not, never pad. 14 posts stay.

## The 14 posts (ladder: no concept before the post that teaches it)

| # | Slug (working) | Book ch. | Concepts taught |
|---|---|---|---|
| 1 | `db-relational-model` | 1-2 | database system vs files, data model, relation/table, row, column, schema vs instance, key (super/candidate/primary/foreign), engine map (parser, planner, executor, storage, transaction manager) |
| 2 | `db-sql-basics` | 3 | DDL vs DML, SELECT-FROM-WHERE, logical evaluation order, ORDER BY, DISTINCT, NULL and three-valued logic |
| 3 | `db-joins-aggregates` | 3-5 | inner/outer join, join as "match rows by key", GROUP BY, HAVING, aggregate over NULL, window function (vs GROUP BY), subquery, correlated subquery, EXISTS |
| 4 | `db-constraints-views` | 4 | integrity constraint (NOT NULL, UNIQUE, CHECK, FK, ON DELETE), view, materialized view, data types, GRANT/role |
| 5 | `db-sql-from-code` | 5 | connection, prepared statement, SQL injection, stored function/procedure, trigger |
| 6 | `db-er-design` | 6 | entity, relationship, attribute, cardinality (1-1, 1-N, N-M), weak entity, ER to tables, junction table |
| 7 | `db-normalization` | 7 | redundancy anomalies, functional dependency, 1NF, 2NF, 3NF, BCNF, lossless decomposition, when to denormalize |
| 8 | `db-storage-pages` | 12-13 | disk vs memory cost, page/block, heap file, row (tuple) layout, buffer pool, eviction, row vs column store |
| 9 | `db-indexes` | 14 | index, B+tree, range scan, hash index, composite index and column order, covering index, index write cost, selectivity |
| 10 | `db-query-processing` | 15 | query plan, sequential vs index scan, nested-loop / hash / merge join, sort, reading `EXPLAIN ANALYZE` |
| 11 | `db-query-optimization` | 16 | cost-based optimizer, statistics, cardinality estimate, join order, why the planner ignores an index, N+1 queries, common slow-query fixes |
| 12 | `db-transactions` | 17 | transaction, ACID, commit/rollback, schedule, serializability, anomalies (dirty read, non-repeatable read, phantom, lost update), isolation levels |
| 13 | `db-concurrency` | 18 | lock (shared/exclusive), two-phase locking, deadlock and detection, row lock (`SELECT … FOR UPDATE`), MVCC, snapshot isolation, write skew, optimistic vs pessimistic |
| 14 | `db-recovery` | 19 | failure types, write-ahead log (WAL), redo/undo, checkpoint, durability and `fsync`, backup vs point-in-time recovery |

Ledger rule: a post may use a term only if its own row or an earlier row teaches it. Words that later posts teach
(e.g. "index" in post 2) may appear only as a forward pointer ("post 9 shows how").

## Code and real output

- **PostgreSQL 17** in Docker (`postgres:17`), plain SQL files in a new folder `demo-db/` (one file per post, plus a
  shared `schema.sql` seed). One running example schema across the series, chosen by the writer of post 1 (small
  enough to read in one figure, rich enough for joins, FDs and concurrency).
- Post 5 (SQL from code) uses **Go + pgx** for the prepared-statement / injection demo, matching the Go and Backend
  series.
- Every SQL block in a post is byte-identical to a slice of `demo-db/` (`scripts/db/codecheck.ts`, same pattern as
  `scripts/dsa/codecheck.ts`). Every printed result (`<TerminalOutput>`) is a real `psql` capture; concurrency demos use
  two sessions and show both.
- Paraphrase the book; never copy its text, figures or tables. Khang owns the book (2026-12-21), but the blog is public,
  so ownership does not cover republishing. The book's example scenarios (e.g. its university schema) may be reused as
  ideas, rewritten in our words, and redrawn as our own figures.

## Quiz

- 25 questions, `track: interview`: sets 01-02 = 10 direct must-know questions (no scenario, no figure), sets 03-05 =
  15 scenario questions, each set opening with a system map of its situation (like Net / Backend / DSA).
- Scenarios are outside the post's own examples; they test database knowledge, not PostgreSQL syntax trivia.
- Quiz domain `interview` in `src/data/quiz/domains.ts`, `QUIZ_MATRIX` entry `'v2'`, and the per-post entries the DSA
  posts have in the same file (copy the `dsa-*` pattern); `npm run check:quiz-mix <slug>`. Set maps reuse the quiz map
  components the Net/DSA quizzes use.

## Tooling (same pattern as other ladder series)

- `scripts/db/ladder.ts` (ledger above, EN/VI parity), `scripts/db/codecheck.ts`, tests next to them.
- Category `database` (was `system-design` until publishing, 2026-12-24), series entry `db` in `src/data/series.ts`, `draft: true` until Khang publishes.

## Rollout

1. Tooling + `demo-db/` skeleton + **post 1 as the pilot** on branch `feat/db-series`. Khang reviews the section
   shape on the pilot before anything else is written.
2. After approval: posts 2-14 in waves (one Sonnet agent per post, no reviewer agents — Khang reviews himself, 2026-12-21), one PR per wave.

## Left to the builder

- The running example schema, exact titles, figure designs, which real incidents to cite (real sourced cases are preferred over analogies).

## Builder's calls (AI, 2026-12-21, open to Khang's correction)

- **Post 5 was overloaded:** window functions moved to post 3 (they read best next to GROUP BY); recursive CTE cut
  (rarely asked at middle level, the book covers it).
- **Ladder ledger:** `scripts/db/ladder.ts` holds a hard-coded term list per post, built from the table above, like
  `scripts/dsa/ladder.ts`. Same rule as DSA: one plain mention of a later term per half (EN, VI) is allowed as a
  forward pointer; a second mention fails.
- **Captures are scripted:** `demo-db/compose.yml` (PostgreSQL 17) + `demo-db/capture.sh <post>` re-runs a post's SQL and
  rewrites its captured output, so outputs are reproducible. Two-session demos (posts 12-13) use two `psql` processes
  driven by the script with explicit step order. Recovery (post 14) shows WAL via `pg_current_wal_lsn()` /
  `pg_waldump` and a crash via `docker kill`, then the restart log.
- **Publishing:** posts stay `draft: true`; each wave's PR publishes its posts when Khang merges it (as DSA did). The
  series entry lists all 14 slugs from the start; unpublished ones show as "soon".
