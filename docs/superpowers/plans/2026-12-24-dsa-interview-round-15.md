# DSA Interview Round 15 (Pilot) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One playable interview round, `dsa-interview-arrays-strings`, for Khang to try before rounds 16-20 are written.

**Architecture:** A normal MDX post in the DSA series renders the shared interview player from a JSON script, followed by one debrief per problem. Python lives in `demo-dsa/` with tests; the JSON and MDX only quote it.

**Tech Stack:** Astro 7 + MDX, `node --test`, Python 3 standard library.

**Spec:** `docs/superpowers/specs/2026-12-24-dsa-interview-rounds-design.md`

**Execution (series habit):** one owner, no reviewer agents, the lead checks. Tasks 1 and 2 can start now; Task 3 needs the player's JSON type and Task 4 its component, both from `feat/interview-player`.

## Global Constraints

- The player is not built or edited here; needs go to its owner.
- No answer is visible before the reader says they have answered. Self-rating choices describe an answer, not a grade.
- "Missed it" goes to a guiding question, then rejoins the main line; every path reaches the end.
- The interviewer has a role only: no name, no story. No quiz for this post.
- Vietnamese is written natively, never mirrored from the English; VI numbers use `1.000` and `0,5`.
- Python code in the post and JSON is a byte-exact excerpt of `demo-dsa/*.py`.
- Figures: CSS tokens only, light and dark, EN and VI, 360px. No new dependency, no shared mdx component edited.
- `draft: true` until Khang publishes.

## Review Focus

- `pair_with_sum` using one item twice (`[5]`, target 10): must be no pair. → Task 1
- `longest_unique` moving its left edge backwards on `abba`: answer 2, not 3. → Task 1
- `count_ranges` with negatives and zero, where a sliding window fails. → Task 1
- One item heavier than the average day's load: capacity never below the heaviest item. → Task 1
- A code sample in the JSON drifting from the tested file. → Task 2

## The four problems

| # | Problem | Opening idea → better idea | Twist |
|---|---|---|---|
| 1 | Two numbers in a sorted list that add up to a target | nested loops O(N²) → set O(N) space → two pointers O(N), O(1) space | The list is not sorted |
| 2 | Longest stretch of text with no repeated character | every start O(N²) → sliding window O(N) | At most two different characters |
| 3 | Count stretches of a list that total K | every start O(N²) → prefix sums with a dict O(N) | Why a sliding window fails with negatives |
| 4 | Smallest truck capacity that ships all parcels, in order, within D days | try each capacity → binary search on a yes/no condition | How do you know the condition flips only once? |

Turns per problem: clarify, first idea, better idea, code, cost, twist (4-6).

### Task 1: Tested Python

**Files:** Create `demo-dsa/p15_arrays_strings.py`, `demo-dsa/test_p15_arrays_strings.py`

**Interfaces (produces):**
- `pair_with_sum(numbers, target) -> tuple | None` (indexes, input sorted)
- `longest_unique(text) -> int`
- `count_ranges(numbers, total) -> int`
- `days_needed(weights, capacity) -> int`, `smallest_capacity(weights, days) -> int`
- `*_slow` brute-force version of each of the four answers

- [ ] **Step 1: Write the failing tests**

```python
self.assertEqual(pair_with_sum([1, 3, 4, 6, 9], 10), (0, 4))
self.assertEqual(pair_with_sum([5, 5], 10), (0, 1))
self.assertIsNone(pair_with_sum([5], 10))
self.assertIsNone(pair_with_sum([], 10))
self.assertEqual(longest_unique(""), 0)
self.assertEqual(longest_unique("abcabcbb"), 3)
self.assertEqual(longest_unique("abba"), 2)
self.assertEqual(count_ranges([1, 1, 1], 2), 2)
self.assertEqual(count_ranges([1, -1, 0], 0), 3)
self.assertEqual(smallest_capacity(list(range(1, 11)), 5), 15)
self.assertEqual(smallest_capacity([7], 3), 7)
self.assertEqual(smallest_capacity([1, 1, 9], 3), 9)
```

Plus one seeded random test per problem (200 small inputs) comparing with the `*_slow` version; for pairs compare whether a pair exists and that it adds up.

- [ ] **Step 2:** `cd demo-dsa && python3 -m unittest test_p15_arrays_strings` → FAIL, no module `p15_arrays_strings`
- [ ] **Step 3:** Implement; no function longer than about 15 lines, since it is read on a phone.
- [ ] **Step 4:** Same command → OK. Commit.

### Task 2: Register the post and check code in JSON

**Files:** Modify `scripts/dsa/ladder.ts`, `scripts/dsa/ladder.test.ts`, `scripts/dsa/codecheck.ts`, `scripts/dsa/codecheck.test.ts`, `src/data/series.ts`

**Interfaces (produces):** `missingJsonCode(json: unknown, demoDir: string): string[]`, first line of every `{ lang: "python", code }` found at any depth that is not an excerpt of `demo-dsa/`. `codecheck.ts` accepts `.mdx` or `.json`.

- [ ] **Step 1: Failing tests:** a nested matching block gives `[]`; a changed block gives its first line; `LADDER.length === 15` and `LADDER[14].slug === 'dsa-interview-arrays-strings'`; "sliding window" in `dsa-hash-tables` is reported as owned by the new post.
- [ ] **Step 2:** `node --test scripts/dsa/` → FAIL
- [ ] **Step 3:** Implement. The new ladder entry owns `two pointers`, `sliding window`, `prefix sums?`.
- [ ] **Step 4:** `node --test scripts/dsa/` → PASS; `node scripts/dsa/ladder.ts` on the 14 existing slugs → exit 0. If an old post trips on a new term, report it and narrow the term; do not edit the old post.
- [ ] **Step 5:** Add act `interview` ("5. Interview practice" / "5. Luyện phỏng vấn") and the part (`builds`: arrays, hash, space) to `series.ts`; kicker says 15. Check that a fifth act gets a colour. Commit.

### Task 3: The script

**Files:** Create `src/data/interviews/dsa-interview-arrays-strings.json`

**Interfaces:** Consumes the JSON type and validator from `feat/interview-player` (merge that branch first).

- [ ] **Step 1:** Write the English for the four problems.
- [ ] **Step 2:** Write the Vietnamese as its own pass, then read it aloud.
- [ ] **Step 3:** Player validator → no problems; `node scripts/dsa/codecheck.ts <json>` → exit 0. Commit.

### Task 4: The post, debriefs and figures

**Files:** Create `src/content/blog/dsa-interview-arrays-strings.mdx`, `src/components/mdx/Dsa15{Pointers,Window,Prefix,Condition}.astro`

- [ ] **Step 1:** Post: short intro on how to use the round, the player, four debriefs (signal, figure, code, Big O, usual mistake), `Remember this / Cần nhớ`.
- [ ] **Step 2:** `ladder.ts`, `codecheck.ts`, `node --test`, `npm run build` → all clean.
- [ ] **Step 3:** Play every branch in the browser, EN and VI, by keyboard, at 360px, light and dark, and once with JavaScript off. Reload mid-round keeps the answers; "Start again" clears them.
- [ ] **Step 4:** Changelog entry, commit, hand the dev-server link to Khang.

Rounds 16-20 get their own plan after Khang approves this pilot.
