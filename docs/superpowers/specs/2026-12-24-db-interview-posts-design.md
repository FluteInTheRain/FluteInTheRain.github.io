# Database series: six interview posts (15-20)

Date: 2026-12-24. Status: **approved by Khang in chat** (six-post design; one added requirement: the Vietnamese must read smoothly).
Extends `2026-12-21-db-series-design.md`; everything there still holds unless this file changes it.

## Change of format (Khang, 2026-12-24, after the first approval)

Khang wants to be interviewed, not to read solutions: the interviewer asks, the reader answers, then gets pushed further.
He picked the scripted version on the blog (free, open to every visitor, cannot read what was typed).
This section overrides "Shape" and the quiz lines below; topics, slugs, Vietnamese rules and rollout order stay.

- Every post 15-20 is one interview round played by the shared player: `<Interview slug>` with the script in
  `src/data/interviews/<slug>.json` (type and rules: `types.ts` there, `src/utils/interview.ts`). The DSA series uses the same player.
- A turn: the interviewer asks → the reader types or says an answer → optional hint → sample answer → the reader picks the
  line closest to their answer (three, said concretely) → the interviewer's reply and the next question depend on it.
- 3-5 turns per problem; a short helper turn catches weak answers and rejoins the main line.
- Each topic ends with a short debrief; the round ends with what to read again, then `Remember this / Cần nhớ`, both
  hidden until then because they give answers away.
- **No 25-question quiz** for posts 15-20: the round is the practice (AI's call, same as the DSA design).
- SQL and output in the script are checked against `demo-db/` by `scripts/db/codecheck.ts`.
- **One problem per round, with theory woven in** (Khang, 2026-12-24, after the first pilot): "like a real interview". A round takes one
  table or one case, asks for a little hands-on work, then follows it into theory: warm-up → problem → why → inside the
  database → on a live system. About 15 turns on the main line. This also applies to rounds 16-20.
- Round 15 is `db-interview-duplicate-signups` (was `db-interview-sql-problems` with five problems).
- **Teach how to answer** (Khang, 2026-12-24): every turn has a `tip`, shown as "How to answer / Cách trả lời" under the sample:
  interview technique for that kind of question, not database facts. Every db round sets `timed: true` for a clock per part
  (first only round 20; Khang asked for all, 2026-12-24).
- **No intro paragraph** (Khang, 2026-12-24): the post opens straight on the interview; the description and the series hook name the
  situation only, never the questions to come. Round 15 keeps the small answer-shape table.
- **No answer boxes** (Khang, 2026-12-24): the reader answers aloud or on paper; the page has only Hint and "I have answered".
  A timed round starts its clock from a button.
- Pilot is round 15 alone; the rest wait for Khang's review.

## Intent

Posts 1-14 end with 70 `<InterviewQ>`, almost all concept questions ("What is MVCC?"). Middle-level interviews also ask
the candidate to **do** things (write SQL, design tables, debug an incident) and to **connect** topics through follow-up
questions. Posts 15-17 cover doing, posts 18-20 cover connecting.

**Non-goals:** new theory (posts 1-14 taught it), distributed topics (DDIA), vendor trivia, rewriting posts 1-14.
**Anti-goals:** repeating the 70 existing questions one by one; answers nobody could say aloud; Vietnamese that reads as a translation.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| A | 3 practice posts only | Fills the gap; no place to revise the whole series |
| B | 3 quick Q&A posts by topic | Fast revision; repeats the 70 questions |
| C | 1 mock interview post (as in the Go series) | Cheapest; long, each kind only skimmed |
| **Chosen** | A plus general posts, B reshaped into follow-up chains, C as the last post | Most work, covers both needs |

Khang asked for the general interview posts on top of A (2026-12-24).

## The six posts

| # | Slug | Kind | Content |
|---|---|---|---|
| 15 | `db-interview-duplicate-signups` | practice | (superseded, see "Change of format") ~10 problems, easy to hard: duplicates, rows with no match, Nth highest, top N per group, latest row per group, running total, share of total, day-over-day change, consecutive days (gaps and islands), pivot by condition. First a method: ask about grain, ties, NULL, then write |
| 16 | `db-interview-schema-design` | practice | 3 prompts: ticket booking, wallet, online shop orders. Each: questions to ask back, ER figure, DDL that runs, the rule the database enforces (shown by a rejected write), indexes for the main queries, the interviewer's follow-ups |
| 17 | `db-interview-incidents` | practice | Slow query (real plan before/after), money lost to an overwrite, deadlock, connections exhausted, rows deleted by mistake. Each: symptom, what to look at first, cause, fix now, prevention |
| 18 | `db-interview-review-sql-design` | general | Posts 1-7 as ~12 question chains |
| 19 | `db-interview-review-engine` | general | Posts 8-14 as ~12 question chains |
| 20 | `db-mock-interview` | general | One 45-minute round mixing all topics; key questions answered at weak / passing / strong level, with why |

## Shape

- **15-17:** numbered sections (one per problem / prompt / incident) as plain prose, each with a figure and real output.
  Each problem: the task, how to think, the solution, the usual mistake. Plain paragraphs, no label template.
  End: `Remember this / Cần nhớ`, then `Asked in interviews / Câu hỏi phỏng vấn` with 5 `<InterviewQ>`.
- **18-19:** 6 numbered topic sections, 2 chains each (`###` heading per chain). A section opens with 1-2 sentences and a
  figure showing how the chain connects ideas. A chain is 3-4 `<InterviewQ>`, each following from the previous answer and
  at least one crossing into another post. The answer is what one would say in up to a minute, then a link to the post
  that teaches it. End: `Remember this / Cần nhớ` as a last-hour revision table. No separate `Asked in interviews`.
- **20:** numbered sections = phases of the round with minutes. End: `Remember this / Cần nhớ`. No `Asked in interviews`.
- `Say it in an interview / Nói khi phỏng vấn` line per numbered section in 15-17 only (18-20 are already spoken answers).
- Do not reuse the wording of an existing `<InterviewQ>` as a chain's question.
- Quiz per post: 25 questions, sets 01-02 direct must-know, 03-05 scenarios with a system map each. Scenarios outside the
  post's own examples and not reused from the db quizzes.

## Vietnamese must read smoothly (Khang, 2026-12-24)

Applies to prose, figures, captions, answers and the quiz. Vietnamese is **written**, not translated: take the idea of the
paragraph, close the English, and say it as a Vietnamese engineer would explain it to a colleague. EN and VI must agree
on facts and section numbers, not on sentence structure.

- Read it aloud. A sentence you would not say gets rewritten, split or merged.
- Drop what English needs and Vietnamese does not: "của nó", "một" before every noun, "được/bị" for each passive, "các/những" everywhere.
- Join ideas with natural words (vì vậy, còn, thì, mà, nhờ đó), not a run of clipped sentences.
- Keep the English terms engineers really use (transaction, index, lock, commit, deadlock, join); translate the rest.
- No word-for-word idioms and no hyphenated calques.

| Stiff (from existing posts) | Smooth |
|---|---|
| Transaction biến nhiều câu lệnh thành một bước tất cả-hoặc-không-gì mà các session khác không thấy làm dở | Transaction gộp nhiều câu lệnh thành một khối: hoặc thành công hết, hoặc coi như chưa làm gì. Session khác không thấy được phần đang làm dở |
| Gom nhóm có giá: database phải theo dõi các thay đổi cho tới khi nhóm kết thúc | Đổi lại, database phải ghi nhớ mọi thay đổi cho tới khi transaction kết thúc |
| Cái giá gần như luôn đáng với tiền | Với dữ liệu liên quan đến tiền, đánh đổi này gần như lúc nào cũng xứng đáng |
| Isolation nghĩa là các transaction chạy cùng lúc cư xử như thể chạy lần lượt | Isolation nghĩa là dù nhiều transaction chạy cùng lúc, kết quả vẫn như thể chúng chạy lần lượt |

## Rollout

Pilots 15 and 18 (one of each kind) → Khang reviews → 16, 17, 19, 20. Branch `feat/db-interview`, stacked on
`feat/db-wave-c`. All `draft: true`. One Sonnet writer per post, no reviewer agents; the lead reads all the Vietnamese and views figures.

## Builder's calls (AI)

Slugs; a third act "Interview practice / Luyện phỏng vấn" in the series entry; connection exhaustion added to post 17;
collapsed `<InterviewQ>` for chains so the reader can answer before opening.
