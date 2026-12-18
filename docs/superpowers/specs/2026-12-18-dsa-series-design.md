# Data Structures and Algorithms series: a short reference to know by heart

Date: 2026-12-18. Status: **approved by Khang (2026-12-18): category `system-design`, 1,400-2,600 words per post (raised from 2,200), post 1 pilot first; scope stays with the book. Posts 1-5 published 2026-12-18.**
Source book: "A Common-Sense Guide to Data Structures and Algorithms", 2nd ed., Jay Wengrow (2020), imported as the local
book skill `wengrow-dsa` (`~/.agents/skills/wengrow-dsa/`, never committed).

## Intent (Khang, 2026-12-18)

- A new blog series written from this book, bilingual EN/VI like the other series.
- **A concise reference to grasp the whole system and know it by heart.** Whoever wants depth reads the book; every post
  points to the chapter(s) to read.
- Each concept uses the Backend four-question format (`2026-12-18-four-questions-design.md`): Why it exists, What it solves,
  How it works, When to use it / when not, interview line, `Left open →` bridge.
- Code samples in **Python**. About **14 posts** (chapters merged). Quiz: **25 questions**, sets 01-02 direct must-know (10),
  sets 03-05 scenarios with a diagram (15), like Backend/Net.

## What "short reference" means in practice

- **The four parts form one causal chain** (Khang, 2026-12-18): Why states the problem; What opens with "so we need…";
  How opens with "to do that it must…" and shows the cost that follows from the mechanism; When is derived from that
  cost. No part may read as a standalone answer.
- With the chain the pilot is 2,544 words (EN+VI); Khang raised the cap to about 2,600.

- Prose EN+VI **1,400-2,600 words** per post (cap raised from 2,200 on 2026-12-18 for the causal chain) (Backend posts are ~4,000). Each of the four answers is 1-3 sentences or a
  table; "How it works" is one figure plus at most one short code block and one real run.
- Every post has a **Big O card**: one table with the operations of that structure/algorithm (read, search, insert,
  delete or best/average/worst, plus space). These cards add up to the series cheat sheet.
- Every post ends with `Remember this / Cần nhớ` (5-7 lines meant to be memorised) and `Asked in interviews / Câu hỏi phỏng vấn`
  (5 `<InterviewQ>`), then a line `Go deeper: chapters N-M of the book` / `Đọc sâu: chương N-M của sách`.
- Last post (14) adds the one-page cheat sheet of the whole series (all Big O cards + "which structure for which job").

## The 14 posts (ladder: no concept before the post that teaches it)

| # | Post (working title) | Book chapters | Concepts taught |
|---|---|---|---|
| 1 | Arrays, sets and binary search | 1-2 | data structure, operation, step counting, array, set, ordered array, linear vs binary search |
| 2 | Big O: how the steps grow | 3, 5 (constants), 7 | Big O, O(1)/O(N)/O(log N)/O(N²), dropping constants, Big O categories, reading everyday code |
| 3 | Bubble, selection and insertion sort | 4-6 | sorting, swaps vs comparisons, best/average/worst case, why same Big O can differ |
| 4 | Hash tables | 8 | hash function, collision, load factor, O(1) lookup, hash table for speed |
| 5 | Stacks and queues | 9 | abstract data type, LIFO, FIFO, constrained structures |
| 6 | Recursion | 10-11 | base case, call stack, stack overflow, top-down thinking, recursive patterns |
| 7 | Dynamic programming | 12 | overlapping subproblems, memoization, bottom-up |
| 8 | Quicksort and quickselect | 13 | partition, pivot, O(N log N), worst case, quickselect |
| 9 | Linked lists | 14 | node, pointer/link, doubly linked list, queue on a linked list |
| 10 | Binary search trees | 15 | tree, BST property, balanced vs unbalanced, in-order traversal |
| 11 | Heaps and priority queues | 16 | priority queue, heap condition, complete tree, last node, heapify up/down |
| 12 | Tries | 17 | trie, prefix search, autocomplete |
| 13 | Graphs | 18 | vertex, edge, adjacency list, BFS, DFS, weighted graph, Dijkstra |
| 14 | Space complexity and optimization techniques | 19-20 + cheat sheet | space complexity, trade time for space, best-imaginable Big O, magical lookups, recognising patterns |

## Code and real output

- Python 3 standard library only, in a new folder `demo-dsa/` (one file per post, with a small test using `unittest`).
- Code in a post is byte-identical to `demo-dsa/` (a `scripts/dsa/codecheck.ts` like Backend's), and every printed
  run (`<TerminalOutput>`) is a real capture: step counts and `timeit` timings that show the Big O.
- Paraphrase the book; never copy its text, figures or tables (book-to-post rules). Book examples may be reused as
  ideas, rewritten.

## Tooling (same pattern as other ladder series)

- `scripts/dsa/ladder.ts` (concept ledger from the table above, EN/VI parity, `--all --strict`).
- `scripts/dsa/codecheck.ts`, `npm run check:quiz-mix <slug>`, `scripts/go/prose-words.ts --min 1400 --max 2600`.
- Slugs `dsa-*`, category `system-design` (or a new `algorithms` category if Khang prefers), series entry in
  `src/data/series.ts`, quiz domain `interview`, `draft: true` until Khang publishes.

## Rollout

1. Tooling + `demo-dsa/` skeleton + **post 1 as the pilot**, on branch `feat/dsa-series`. Khang reviews.
2. After approval: posts 2-14 in waves of up to 4 (one Sonnet agent per post), each wave one PR.

## Scope (Khang, 2026-12-18)

- The series stays with the book: foundation only. Interview patterns the book does not teach (two pointers, sliding
  window, monotonic stack, top-k, backtracking, union-find, topological sort, amortised append, binary-search variants)
  are out of scope for now.

## Settled questions

- Category: `system-design` (Khang, 2026-12-18).
