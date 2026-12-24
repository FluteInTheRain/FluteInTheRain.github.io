# System design interview rounds: design

**Why.** Khang prepares for full-stack / backend interviews. The blog explains the building blocks (DDIA, architecture, databases, backend, networking) but has no practice at designing a system from an open question.

**Goal.** Six role-played rounds, 45 minutes each, on the existing interview player. The reader learns to lead the conversation as well as the design itself.

**Not in scope.** New player features, quizzes, reading posts that repeat DDIA, vendor-specific cloud diagrams.

## Rounds

| # | Slug | Problem | What it adds |
|---|---|---|---|
| 1 | `sd-interview-url-shortener` | Shorten links | Leading a round: scope, numbers, API, diagram, failures |
| 2 | `sd-interview-rate-limiter` | Limit requests per client | Shared counters, algorithms, fail open or closed |
| 3 | `sd-interview-notifications` | Notify millions of people | Queues, fan-out, retries, priorities |
| 4 | `sd-interview-payments` | Never charge twice | Idempotency, state machine, reconciliation |
| 5 | `sd-interview-live-prices` | Live stock price board | WebSocket fan-out, snapshot plus updates, slow clients |
| 6 | `sd-mock-interview` | Unseen problem | Everything, without the topic given away |

They form a new series, `system-design`. Parts are added to `src/data/series.ts` as they are written. Topics 3 to 6 are proposals until round 1 is reviewed.

## Shape of a round

- One problem, `timed: true`, topics adding up to 45 minutes: scope, numbers, API and data, diagram, the hard part, failures, closing.
- 14 to 16 turns on the main line, 2 to 4 helper turns after a weak answer.
- Every turn has a "How to answer" tip about technique, not facts.
- The diagram turn asks the reader to draw on paper first; the sample answer shows a figure to compare with.
- Every number states its assumption in the dialogue and is recomputed before publishing. SQL is run.
- Interviewer lines never claim the reader said something unless every path leads there.
- No answer boxes, no introduction, no quiz, no interviewer name or story. Vietnamese is written natively.
- Each topic closes with a debrief (what to keep, how to answer); the end has a table of the 45 minutes.

## Approaches considered

1. **Rounds on the existing player** (picked by Khang): the reader practises aloud, and nothing new has to be built.
2. Written case studies: easier to skim, but it is reading again, not practice.
3. Live chat with an AI interviewer: most realistic, but needs a server and a key on a static site.

## Order of work

Round 1 as a pilot and draft, reviewed by Khang, then rounds 2 to 6. No review agents, as with the DSA and database rounds; the lead runs the checks: `node --test`, build, an automated play-through of every rating path in both languages at 1000 and 360 px, and a look at each figure in light and dark.
