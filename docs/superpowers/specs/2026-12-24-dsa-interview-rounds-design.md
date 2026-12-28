# DSA series: six role-played interview rounds (15-20)

Date: 2026-12-24. Status: **approved by Khang (2026-12-24)**, including the split: the shared player is built on `feat/interview-player`
Extends `2026-12-18-dsa-series-design.md`. Sister work: the db interview posts 15-20 (branch `feat/db-interview`).

## Change after the pilot (Khang, 2026-12-24)

**One coding problem per round, mixed with theory, like a real interview.** This replaces the "Problems" column below.
A round is about 30 minutes: warm-up theory, one problem, theory about the tools the reader just used, closing judgement
questions. Round 15 follows it (slug `dsa-interview-arrays-hashing`). Rounds 16-20 were agreed the same day; see
`docs/superpowers/plans/2026-12-24-dsa-interview-rounds-16-20.md`. Further decisions by Khang that day:

- every turn also teaches how to answer (`tip`, shown as "How to answer / Cách trả lời");
- every round shows the clock (`timed: true`), about 30 minutes for rounds 15-19 and 45 for round 20;
- no answer boxes: the reader answers aloud or on paper;
- no intro paragraph about length or how to play. Round 15 keeps only the table answer, reason, example, limit.

The three problems removed from
round 15 (sliding window, prefix sums, binary search on the answer) are in git at `85a61786`; two of them are used in rounds 16 and 20.

## Intent

Khang wants interview practice where an interviewer plays their part: they ask, the reader answers, they push further.
Reading a post with the solutions already in view does not train that.

**Goals**
- The reader answers before seeing any answer, by typing or aloud.
- The next question depends on how good the answer was.
- The round ends with what went well and which post to reread.
- The common coding-interview patterns, left out of posts 1-14, are taught here.

**Non-goals:** AI judging of answers, a server, voice input, running the reader's code, rewriting posts 1-14.
**Anti-goals:** a quiz in disguise (options shown before the reader answers); answers nobody would say aloud; an
interviewer with a life story; Vietnamese that reads as a translation.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| **1 (picked by Khang)** | Scripted rounds on the blog, reader rates their own answer | Free, open to every visitor; cannot read what was typed |
| 2 | AI interviewer on the blog | Closest to real; needs a server, API cost and abuse limits |
| 3 | Practice with Claude in the terminal | Real follow-ups; private to Khang. The scripts below can feed it later |

## The six rounds

| # | Slug | Round | Problems |
|---|---|---|---|
| 15 | `dsa-interview-arrays-strings` | Arrays and strings | Two pointers, sliding window, prefix sums, binary search on a condition |
| 16 | `dsa-interview-stacks-heaps` | Stacks, heaps, intervals | Monotonic stack, top-k, merging intervals |
| 17 | `dsa-interview-trees-graphs` | Trees and graphs | Tree depth and validity, islands on a grid, topological sort, union-find |
| 18 | `dsa-interview-backtracking-dp` | Backtracking and DP | Subsets and permutations, coin change, longest increasing subsequence |
| 19 | `dsa-interview-concepts` | Concept questions | About 12 chains of 3-4 questions over posts 1-14 |
| 20 | `dsa-mock-interview` | Full 45-minute round | Warm-up concepts, one medium problem, one harder problem, closing questions |

## What the reader does

One turn of a round:

    Interviewer   Find two numbers in this list that add up to the target.
                  Before you write code, what would you ask me?
    You           [ type here, or say it aloud ]
                  [Hint]  [I have answered]
    -- after "I have answered" --
    Sample answer Is the list sorted? Can I use the same item twice? ...
    How close were you?   [Missed it]  [Partly]  [Got it]
    Interviewer   (reply and next question depend on the choice)

- A coding problem has 4-6 turns: clarify, first idea, better idea, code, cost, twist.
- The self-rating choices describe the answer concretely ("two loops, O(N²)" / "hash table, O(N)"), not a grade.
- "Missed it" leads to a smaller guiding question and then rejoins the main line. Every path reaches the end.
- Each problem closes with a **debrief**: the signal that gives the pattern away, one figure, the Python code, the
  Big O, the usual mistake. This is where a new pattern is taught.
- The end of the round lists each problem with the reader's own ratings and links to the posts to reread.
- Round 20 shows elapsed time per phase against a target; it never cuts the reader off. Other rounds have no timer.

## Constraints

- Works without JavaScript: the whole main line is readable as a dialogue, with answers inside `<details>`.
- Typed text and progress stay in the browser's `localStorage`; nothing is sent or synced. A "Start again" button clears them.
- Bilingual, light and dark, 360px, usable by keyboard; new turns are announced to screen readers.
- No new dependency; shared mdx components are not edited; colours from CSS tokens.
- Python code is a byte-exact excerpt of `demo-dsa/` with a unittest, checked by `scripts/dsa/codecheck.ts`.
- `scripts/dsa/ladder.ts` gets the new posts in order, so posts 1-14 may not use the new pattern names.
- Vietnamese is written, not translated line by line (rules and examples in the db interview spec).

## Shape of the build

- Each round is a normal post in the DSA series (new act "Interview practice / Luyện phỏng vấn"): a short MDX intro, the
  round component, the debriefs, `Remember this / Cần nhớ`.
- The dialogue lives in `src/data/interviews/<slug>.json`, so approach 3 can reuse it. A pure helper module validates it
  under `node --test`: EN and VI both present, every branch target exists, no loops, every turn reachable, every path
  reaches the end, reread links resolve.
- One Astro component with a small script plays any round; no React.

## Calls made by the AI, open to correction

- **No 25-question quiz for these six posts.** The round is the practice; a quiz would repeat it.
- Interviewer has no name or backstory, only a role.
- Three ratings per turn; one hint per turn.
- Python only, as in posts 1-14.

## Rollout

1. The player plus round 15 as the pilot. Khang tries it on the dev server.
2. After approval: rounds 16-20, one Sonnet writer each, no reviewer agents; the lead reads all Vietnamese, plays
   every branch and views every figure.
3. Branch `feat/dsa-interview`, cut from `main`; `draft: true` until Khang publishes.
