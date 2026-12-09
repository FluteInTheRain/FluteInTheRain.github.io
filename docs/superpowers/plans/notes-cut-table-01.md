# Post 1 (`go-first-program-modules-packages`): kept / cut / moved

Old posts: `go-first-program-modules-packages` (EN+VI 7,379 words by `wc`) and `go-variables-types-pointers-functions` (9,480 by `wc`). New post: 4,865 prose words (EN 2,315 + VI 2,550), 13 sections plus the end blocks. The old variables post is not edited; its cleanup is a later branch.

## Old headings of `go-first-program-modules-packages`

| Old heading | Decision | Where it went |
|---|---|---|
| Go started as a way to stop waiting for builds (Pike quote, 45-minute build, `GoP01BuildWait`) | cut | History; no interviewer asks for it |
| TL;DR callout and Concepts boxes (every section) | cut | The Remember table does the recap |
| Run, build, install | kept, shortened | "What do `go run`, `go build` and `go install` do?" |
| One file, nothing to install (`GoBuildToBinaryDemo`) | kept | Follow-up inside the same section; `GOOS`/`GOARCH` build to Linux added and run |
| Compiler is strict (unused import / variable) | kept, one sentence | The trap line of the build section |
| Modules and `go.mod` | kept | "What do `go.mod` and `go.sum` do?" |
| Adding a dependency, `go.sum` checksum mismatch | kept | Same section (`GoP01DependencyGraph` figure dropped; the two outputs carry it) |
| Why the versions do not move | kept, shortened | A trap bullet |
| Packages: folders with a visibility rule (`GoP01Visibility`) | kept, shortened | "What is the difference between a module and a package...?"; `GoP01ModuleImport` kept, `GoP01Visibility` dropped (the compile error shows it) |
| `internal/` (`GoP01InternalRule`) | kept | Same section |
| Naming packages (`util`, variable named like a package) | kept, shortened | Two trap bullets |
| Comment what you export (`go doc`) | cut | Not asked in interviews |
| Project layout | kept, shortened | A 4-line tree in the package section; `go list ./...` kept only in the setup |
| `gofmt` and `go vet` | kept, shortened | Last section; `gofmt -d` diff, the pre-commit one-liner and the CI callout cut |
| Key takeaways, Review questions | cut | Replaced by `Remember this` and `Asked in interviews` |

## Old headings of `go-variables-types-pointers-functions`

| Old heading | Decision | Where it went |
|---|---|---|
| Ariane 5 opening (`GoP02Ariane`) | moved | Told once, as the real case inside the conversion and overflow section |
| TL;DR callout, "A rocket..." list, Concepts boxes | cut | Remember table |
| Variables and zero values (`%` verb table) | kept, shortened | "What is a zero value?"; the verb table is cut (not asked); `var`/`:=` rules moved to the `:=` section |
| Types, constants and conversions | kept | "How do you convert between number types...?" and "What are untyped constants...?" |
| Constants and `iota` | kept, extended | Added the `_` skip and `1 << (10 * iota)` form |
| The octal trap | kept, one sentence | Trap line of the constants section |
| Overflow and floating point (`GoP02Wrap`) | kept | Conversion section; the const-arithmetic `0.1+0.2 == 0.3` surprise added and run |
| Functions, multiple return values | kept, shortened | "How do multiple return values work?" |
| Keep the happy path on the left (`GoP02HappyPath`, Mat Ryer) | cut / one sentence | One sentence in the multiple-returns trap; figure and `join` program dropped |
| Pointers and pass by value (`GoPassByValueStepper`, `%p` program) | kept, rewritten | "Does Go pass by value or by reference?" without the `%p` printing |
| When to pass a pointer (table) | kept as a sentence | Same section |
| Pointers are small and safe (`p++`, nil deref) | kept as trap bullets | Same section, panic output re-run |
| defer (`GoP02DeferStack`) | kept | "When does `defer` run...?"; closure-reads-later-value case added and run |
| Arguments are fixed at the defer line | kept | Same section |
| Shadowing, the first trap (`GoP02Shadow`) | kept | "What is the difference between `var` and `:=`...?" |
| Coming later in the series | cut | Links to other posts are inline |

## Old quiz topics

| Old set | Topic | Decision |
|---|---|---|
| go-first-program set-01 | `go build` leaves a file, exported names, why a binary runs on a bare server, AI-review of a greeter, `internal/` with `replace` | first three kept as direct questions; AI ones dropped |
| go-first-program set-02 | what `go.sum` holds, module vs package, `go vet` vs `go build`, CI step, `util` advice | kept as direct and situation questions (new code) |
| go-first-program set-03 | exact versions, edited `go.sum`, Dockerfile advice, two-file diagnosis, moving `internal` | exact version and checksum kept; the rest rewritten as new situations |
| go-first-program set-04 | `go get -u`, Mac-built binary on Linux, multi program layout | cross-OS and layout kept; AI ones dropped |
| go-variables set-01 to set-04 | zero values, conversion, overflow, floats, pass by value, defer, octal, nil pointer, shadowing, when to pass a pointer | kept as ideas, every code sample is new |
