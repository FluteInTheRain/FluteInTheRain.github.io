# Post 2 (`go-slices-maps-strings`): kept / cut / moved

Old posts merged: `go-slices-maps-strings` (7,290 `wc -w`) and `go-memory-data-types-slices-maps-strings` (12,102 `wc -w`). The memory post is not edited here; the memory post stays live until the cleanup branch.
New post: 4,547 prose words (EN 2,156 + VI 2,391 at the last count), 17 questions as sections plus Remember and 5 interview questions.

## Old headings of `go-slices-maps-strings` (basics post)

| Old heading | Decision | Where it went |
|---|---|---|
| `len("Phở")` is 5 and an API returns null (opening) | cut as an opening | The two facts live in "nil vs empty slice" and "Why is len("Phở") 5" |
| TL;DR, Concepts boxes | cut | Remember table at the end |
| Arrays and slices (copy vs share, `GoP03ArraySliceCopy`) | kept, shortened | "Array vs slice" with a new snippet |
| make / len / cap (`GoP03LenCap`) | kept, shortened | "How does append grow ... make with a capacity"; `GoP03LenCap` figure dropped |
| Index out of range crash program | cut | Trivial |
| Sub-slices and sharing (`GoP03SubSlice`) | kept | "Does append change the original slice?" |
| How append grows (`GoSliceGrowthDemo`, growth program) | kept, shortened | Same section; the long program is dropped, runtime numbers are not promised |
| nil, empty, copy (JSON, `GoP03NilEmptyJson`) | kept | Two sections: nil vs empty, and copy |
| Maps (comma-ok, `GoP03MapLookup`, nil map crash) | kept | "nil map and comma-ok" |
| Map order (three-run program) | kept, new snippet | "Is map iteration ordered" |
| Strings and runes (`GoStringBytes`, range, `s[:3]`) | kept | "Why is len 5 ...", plus a new "truncate safely" section |
| Key takeaways, Review questions | cut | Replaced by Remember and Asked in interviews |

## Old headings of `go-memory-data-types-slices-maps-strings`

| Old heading | Decision | Where it went |
|---|---|---|
| aibrix PR #3508 case (opening) | kept, told once | "Why can a tiny sub-slice keep a huge array" |
| Slice headers, `GoP11SliceHeader`, runtime/slice.go GitHubCode, Go-blog diagrams | kept the figure, cut the rest | `GoP11SliceHeader` in "Does append change the original"; source listing and blog images dropped (internals) |
| Append growth numbers (`GoP11AppendGrowth`, `growslice`) | cut | Interviewers do not ask for the growth formula; one sentence says the numbers change |
| Preallocation benchmark | cut to one sentence | "make with a capacity" |
| Sub-slice capacity leak, pointer tails (`GoP11RetentionLeaks`) | kept, re-measured | "Why can a tiny sub-slice keep a huge array" (new 10 MiB program) |
| Map `make` hint benchmark | cut to one sentence | "Does a map give memory back" trap paragraph |
| SwissTable layout, h1/h2, `GoP11SwissTableDelete` | cut | Hash-table internals; only the "does not shrink" fact stays, with `GoMapBucketRetentionDemo` |
| Map memory after mass delete (program, `GoMemSliceMapDemo`) | kept, re-run (288.3 / 288.3 / 2.4 MiB) | "Does a map give memory back after delete" ; `GoMemSliceMapDemo` dropped |
| Range copies (`range` once, value copy, `GoP11RangeCopy`) | kept, shortened | "Does changing the loop variable change the slice" (new snippet) |
| Loop variable in Go 1.22 / Fixing For Loops quote | moved | Already in post 5 (goroutines); linked, not repeated |
| Adding keys while ranging a map | kept (one sentence) | map order section |
| Labeled `break` in `switch`/`select` | cut | Control flow, not collections; goes to post 1 or the mock interview if wanted |
| `TrimRight` vs `TrimSuffix` (`GoP11TrimCutset`) | kept, new example (`photo.json`) | End of the `strings.Builder` section |
| `strings.Builder`, `bytes` benchmarks | kept, re-run | "Why is += slow ..." (new benchmark, 500 x 8 bytes); `bytes.TrimSpace` benchmark cut |
| Comparing uncomparable values in `any` (panic) | moved | Interfaces post (3) |
| `reflect.DeepEqual` vs `slices.Equal` | kept | "How do you compare slices and maps" |
| Key takeaways, Review questions | cut | Replaced |

New sections added for common interview questions not in either old post: remove an element from a slice (`slices.Delete`), what can be a map key, slice and string header sizes (one paragraph), safe truncation by runes, copy semantics.

## Old quiz topics

| Old set | Topics | Decision |
|---|---|---|
| basics sets 1-4 (20 q) | arrays/slices, append growth, nil/empty/copy, maps, strings and runes | Ideas kept as direct "must-remember" questions; every situation question rewritten with new code |
| memory sets 1-8 (40 q) | slice header, value semantics, append into spare capacity, capacity growth rule, nil vs empty, copy overlap, short substring copy, three-index and GC, reslicing structs, delete and map memory, range over array, append in range, map add during range, `break` in `select`, cutset, Builder without Grow, DeepEqual vs `slices.Equal`, uncomparable `any`, keeping a request-body slice | Interview-track ones mined and re-verified; growth-rule, `break`, uncomparable-`any` and `ai`-track questions not carried over |
