# DSA Interview Rounds 16-20 Implementation Plan

**Goal:** five more interview rounds for the DSA series, in the shape Khang approved with round 15.

**Architecture:** each round is a dialogue JSON played by the shared interview player, an MDX post with debriefs, one new figure, and one tested Python module. The player is not edited on this branch.

**Spec:** `docs/superpowers/specs/2026-12-24-dsa-interview-rounds-design.md` (section "Change after the pilot")

## Rounds (approved by Khang, 2026-12-24)

| # | Slug | One problem | Theory mixed in |
|---|---|---|---|
| 16 | `dsa-interview-strings` | Longest stretch without a repeated character | Strings, sets, trading memory for time |
| 17 | `dsa-interview-sorting-heaps` | The K largest numbers | Sorting, stacks, queues, heaps |
| 18 | `dsa-interview-trees-graphs` | Count the islands on a map | Recursion, trees, BFS and DFS |
| 19 | `dsa-interview-dynamic-programming` | Pay an amount with the fewest notes | Recursion, dynamic programming |
| 20 | `dsa-mock-interview` | The smallest truck that is big enough | The whole series, 45 minutes, with a clock |

## Global constraints

- One coding problem per round, theory before and after it; about 30 minutes (round 20: 45).
- Bilingual; Vietnamese written natively. No interviewer name or story. No quiz. No "illustrative" labels.
- An interviewer line may refer to an earlier answer only if every path gives that answer.
- Python 3 standard library; every shown block matches `demo-dsa/` verbatim. Colours only from CSS tokens.
- `draft: true` stays until Khang decides to publish.

## Tasks

- [ ] 1. `demo-dsa/p16`..`p20` with tests, each fast answer compared with a slow one on random input.
- [ ] 2. Register the five posts in `scripts/dsa/ladder.ts` (+ test) and `src/data/series.ts` (15 to 20 parts).
- [ ] 3. Rounds 16-19: JSON, MDX, figure. Gates: codecheck on MDX and JSON, ladder, `node --test`, build.
- [ ] 4. Round 20: same, plus the clock once `feat/interview-player` has it.
- [ ] 5. Browser play-through of every path (EN/VI, 1000 and 360px), look at each new figure in light and dark, then CHANGELOG.

## Review focus

- Every rating's `next` reaches the end; no question is skipped on the good path that a later line relies on.
- Reread links point at headings that exist.
- Python wraps nowhere at 360px inside the dialogue.
- Round 20 still works without JavaScript and without the clock.
