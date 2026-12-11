# DDIA series, condensed for interviews: design

Date: 2026-12-10. Status: **approved by Khang 2026-12-10** (conversation). Builds on
`2026-12-04-review-block-and-applied-quiz-template.md` (end-of-post block) and
`2026-12-03-ddia-quiz-applied-design.md` (situations outside the post). Prior art: the Go series condensation
(`2026-12-09-go-series-interview-condensed-design.md`), but this series keeps its 14 posts and its 40-question quizzes.

## Intent

Khang (2026-12-10): the DDIA series is too long to learn by heart. He wants the core knowledge tight enough to remember
and recall in an interview (system design rounds and backend knowledge questions such as "LSM or B-tree?", "what does
snapshot isolation not prevent?", "how does Raft elect a leader?").

## Goals

- Keep all **14 posts and their URLs** (Khang picked approach A). Each post gets noticeably shorter.
- Every concept an interviewer commonly asks, and the trap that goes with it, survives the cut.
- Each post ends with a block made for memorising: `## Remember this / Cần nhớ` and `## Asked in interviews / Câu hỏi
  phỏng vấn`.
- Each quiz stays at **40 questions (8 sets x 5)**, keeps its situation questions, and gains questions an interviewer
  would ask directly.

## Non-goals

- Merging, removing or renaming posts; redirects; series page acts (only blurbs/counts that state length may change).
- Changing shared MDX components or the quiz UI.
- Moving DDIA to matrix v2 or to the 25-question format.

## Anti-goals (a failure even if it builds)

- A shorter post that lost a trap or concept the old post had and interviewers ask (check against the old headings and
  the old quiz topics before cutting).
- A **"Short answer." / "Trả lời ngắn." label**, or any similar bold lead-in label. Khang finds it odd (the label was
  removed from the Go posts on 2026-12-10, branch `fix/go-drop-short-answer-label`).
- A quiz situation taken from the post **or from the book DDIA** (its examples, case studies, named systems used as the
  book's illustrations), renamed or not.
- Interview questions that only test recall of the post's wording ("what does the post call…").

## Post content

### Length (prose words, EN + VI, measured with `node scripts/go/prose-words.ts <post.mdx>`)

Core posts are cut by about 38%; the three posts least asked in interviews (Trade-offs, Unbundling, Ethics) by about 50%.
Targets are a guide, ±10% is fine.

| # | Slug | Now | Target |
|---|---|---|---|
| 01 | `trade-offs-in-data-systems-architecture` | 8,517 | ~4,300 |
| 02 | `reliable-scalable-maintainable-data-systems` | 7,673 | ~4,800 |
| 03 | `data-models-and-query-languages` | 10,600 | ~6,600 |
| 04 | `storage-engines-logs-lsm-btree-columns` | 11,638 | ~7,200 |
| 05 | `encoding-and-schema-evolution` | 12,211 | ~7,600 |
| 06 | `replication-when-copies-disagree` | 14,413 | ~8,900 |
| 07 | `sharding-keys-ranges-hashes-hot-spots` | 9,582 | ~5,900 |
| 08 | `transactions-acid-isolation-anomalies-serializability` | 10,748 | ~6,700 |
| 09 | `trouble-with-distributed-systems-networks-clocks-fencing` | 9,858 | ~6,100 |
| 10 | `consistency-consensus-linearizability-logical-clocks-raft` | 11,160 | ~6,900 |
| 11 | `batch-processing-unix-pipes-shuffle-dataflow-lakehouse` | 11,169 | ~6,900 |
| 12 | `stream-processing-event-logs-cdc-windows-joins` | 11,585 | ~7,200 |
| 13 | `philosophy-of-streaming-systems-unbundling-end-to-end-correctness` | 11,238 | ~5,600 |
| 14 | `doing-the-right-thing-ethics-privacy-algorithmic-bias` | 9,828 | ~4,900 |
| | **Series** | **~150,200** | **~89,600** |

The script lives under `scripts/go/` but is generic (it counts `<En>`/`<Vi>` prose). Reuse it as is.

### What to keep and cut

- Keep: every concept and trap an interview asks; one sourced real incident per idea (the best one); diagrams and demos
  of surviving sections.
- Cut: history and background, a second case for the same idea, long lead-ins and recaps, asides no interview needs.
- Section shape: the idea in plain words, then a diagram or demo, then the trap. **No label** in front of the first
  sentence.
- Keep the figure density rule from memory (about 1 diagram per 200 to 250 words); a shorter post may drop figures
  whose section is gone. Do not edit shared components; icons only via `DiagramIcon`.
- Both languages, colour from tokens, works without JavaScript, no chapter framing, no "illustrative" labels.

### End of post

Replace `Key takeaways` / `Review questions` (and VI `Điểm rút ra` / `Câu hỏi ôn tập`) with, per the 2026-12-04 spec §1:

- `## Remember this / Cần nhớ`: a term table plus rules of thumb, written to be learned by heart.
- `## Check yourself / Tự ôn`: short review questions linking back to sections (may use the post's own cases).
- `## Asked in interviews / Câu hỏi phỏng vấn`: 5 questions in `<InterviewQ>`, 3 hint bullets each.

## Quiz: 40 questions, situations kept, interview questions added

- Keep the **6 best situation sets** (30 questions). Re-check each against the new rule: its situation must not come
  from the post **or the book**. Fix or replace any that do.
- Replace the **2 weakest sets** with **2 "Asked in interviews" sets** (10 questions): direct questions with a one-line context
  (always present: the validator rejects empty text, and the UI is out of scope), the way an interviewer asks them (define, compare, why, what if). They may restate a concept the post
  teaches; they must not copy the post's examples, and they must not duplicate the 5 `<InterviewQ>` questions of the
  end block word for word.
- Order: situation sets first (`set-01` to `set-06`), interview sets last (`set-07`, `set-08`).
- `answer` must match `whyRight`/`whyWrong`; every `ref` points at a section heading that still exists after the cut.
- The AI track shrinks from 20 to about 15 questions (the dropped sets lose theirs; the new sets are all
  `track: interview`).

### Tooling change

`src/utils/quiz.test.ts` (8-set totals block, around lines 312 to 331, read 2026-12-10) fixes the v1 mix: levels
remember 3 / understand 7 / apply 14 / analyze 9 / evaluate 7, tracks 20 interview + 20 ai, 4 multi in sets 04/06/07/08.
Ten direct interview questions break that mix. Decision (AI's call): add an opt-in for condensed DDIA posts (for example a
`QUIZ_DDIA_INTERVIEW` set in `src/data/quiz/domains.ts`); for a listed post the test expects about 25 interview + 15 ai,
a level mix shifted toward remember/understand (builder proposes the exact numbers, roughly remember 7 / understand 11 /
apply 10 / analyze 7 / evaluate 5), and exactly 4 multi in any sets. Unlisted posts keep the v1 rule, with a test proving it.
`scripts/quiz/mix.ts` skips v1 quizzes, so it needs no change.

## Approaches considered

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| **A** | **Keep 14 posts, cut each, add interview block** | No URL changes; still 14 posts | **Picked by Khang** |
| B | Merge into ~10–11 posts by interview topic (like Go) | Shortest, but redirects and the most work | Not picked |
| C | Keep posts, add a cheat-sheet page | Fastest, but the series stays long | Not picked |

Quiz: Khang rejected the Go-style 25 interview questions; keep 40 with situations, add interview questions.

## Order of work

1. Plan `docs/superpowers/plans/2026-12-10-ddia-series-condensed.md`.
2. Tooling change (test opt-in) on its own branch.
3. **Pilot: post 06 Replication** (longest, most asked). Khang reviews; its shape is then frozen for the rest.
4. Remaining 13 posts, one branch per post cut from `main`, waves of at most 8, one owning subagent (model sonnet) per
   post.
5. Last: series blurbs/tagline if they mention length, `AGENTS.md` (DDIA status), `CHANGELOG.md`, work-log.
6. Gate for every step: `npm run build` + `node --test 'src/**/*.test.ts'` clean, dark mode, 360px, no console errors.

## Decisions after the builder check (AI's calls, Khang to correct)

- Re-pointing the `ref` of kept questions to surviving headings is part of each post's work.
- The new interview sets stay under the `QUIZ_APPLIED` "does not cite the post" test; no exemption.
- The "not from the book" rule has no script: the owning agent and the reviewer check it by hand against the book's
  examples, using the post's `sources` and what they know of the book (no DDIA book skill exists on this machine, checked 2026-12-10).
- The "Now" column was measured with `scripts/go/prose-words.ts` on 2026-12-10.

## Left to the builder

- Exact sections kept per post, which incident stays per idea, which figures survive.
- Which 2 sets are weakest (state the reason in the PR), exact level numbers of the new mix.
- Saved quiz progress keyed by set id may not match after sets are replaced; acceptable, no migration.
