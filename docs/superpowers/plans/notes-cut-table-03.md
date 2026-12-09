# Post 3 (`go-structs-methods-interfaces`): kept / cut / moved

Old posts merged: `go-structs-methods-interfaces` (8,078 words by `wc`, 4 quiz sets of 5) and `go-abstractions-interfaces-generics-errors` (12,630 words by `wc`, 8 quiz sets of 5; that file is not edited).
New post: 4,315 prose words (EN 2,035 + VI 2,280).

## Old headings of `go-structs-methods-interfaces`

| Old heading | Decision | Where it went |
|---|---|---|
| Opening quote, "Go has no class keyword...", TL;DR, Concepts boxes | cut | Two-sentence intro; Go FAQ quote kept inside the interface section |
| Structs (literal, `%+v`, `NewAccount`, `GoP04StructMemory`, "make the zero value useful") | kept, shortened | "What is a struct and what is its zero value?" (new snippet with nil slice vs nil map) |
| Methods and receivers (Counter program, `GoP04Receivers`) | kept | "Should a method take a value or a pointer receiver?" |
| One rule of thumb (table, `strings.Builder` copy panic) | kept as prose | Rule paragraph and the trap paragraph; the Builder program was cut |
| Embedding (Logger/Service, `GoP04Embedding`, `bufio.ReadWriter` doc) | kept | "Does Go have inheritance, and what is embedding?" |
| Interfaces (`io.Reader` `countLines`, `Stringer`, `http.Handler`) | kept, shortened | "How does a type implement an interface?" and "accept interfaces, return structs"; `http.Handler` sentence dropped |
| Which type fits which interface (pointer receiver rule, `GoSatisfyCheckerDemo`) | kept | Method-set paragraph in the receiver section (compile errors run); `GoSatisfyCheckerDemo` dropped; `GoP04InterfaceValue` kept there |
| Type switches and assertions (`GoP04TypeSwitch`) | kept | "What is any, and how do type assertions and type switches work?" |
| Generics (`Max[T cmp.Ordered]`, `Stack`) | kept, rewritten | "When do you use generics, and when not?" |
| Key takeaways, Review questions, Coming later | cut | `Remember this`, `Asked in interviews` |

## Old headings of `go-abstractions-interfaces-generics-errors`

| Old heading | Decision | Where it went |
|---|---|---|
| Opening quote, Babbage gears figure, recap and TL;DR callouts | cut | Not needed |
| A nil pointer that broke TLS handshakes (issue 79392, `GoP12KeyLogTrap`) | kept, shortened | Told once, in "Why is my interface not equal to nil?" |
| Runtime interface headers and the typed-nil trap (`iface`/`eface` layout, `println` hides it, nil receivers) | kept, shortened | Typed nil section; `iface`/`eface` memory layout dropped; nil receiver as one trap line |
| Consumer-side interfaces, any, io.Reader inputs (`GoP12ConsumerDeps`) | kept, shortened | "accept interfaces, return structs", interface pollution, and the `any` section |
| Accept io.Reader instead of a filename | kept | `countLines` snippet |
| Avoid any when static types fit | kept | Trap line of the `any` section |
| Generic types, slices, maps (`Stack[T]`, `slices`/`maps` helpers, `GoP12StackGenerics`, `GoGenericsStencilDemo`) | kept, shortened | Generics section; `slices`/`maps` helper tour and `GoGenericsStencilDemo` dropped |
| Constraints, `comparable`, `~` | kept | Generics section (`Sum`, `Index`, compile error run) |
| Generic methods vs interface methods | kept | "When not to" and trap lines |
| Type-embedding hazards and receiver identity (`GoP12EmbeddingPromo`) | kept, shortened | Embedding hazards list: `sync.Mutex`, `MarshalJSON`, ambiguity |
| Functional options (`GoP12FunctionalOptions`, `GitHubCode`, `YouTube`) | moved | Not in this post; belongs with a package/API design post (left for the cleanup branch to place) |
| Package initialization with init(), getters and setters (`GoP12InitOrder`) | moved | Same: design/packages post, not interview material for this one |
| Errors part of the old title | moved | Belongs to `go-errors-defer-panic` (post 4) |
| Key takeaways, Review questions | cut | Replaced |

## Old quiz topics, `go-structs-methods-interfaces` (4 sets)

| Topic | Decision |
|---|---|
| Structs, methods and receivers, rule of thumb, pointer receiver in an interface | kept as direct questions; code situations rewritten with new names |
| Embedding (promotion, no override) | kept; new code |
| Interfaces, which type fits which interface | kept; new code |
| Type switches and assertions, generics | kept; new code |
| All `ai`-track questions | dropped (no `ai` track in an interview quiz) |

## Old quiz topics, `go-abstractions-interfaces-generics-errors` (8 sets)

| Set | Topics | Decision |
|---|---|---|
| 01, 02 | Interface header, when an interface equals nil, typed nil returned as error, KeyLogWriter fix, nil receivers, `iface`/`eface`, optional logger that panics | typed nil, nil receiver kept; `iface`/`eface` layout dropped |
| 03, 04 | Where interfaces live, what a constructor returns, one method on the consumer side, reader instead of file name, `any`, assertions, wide producer interface, interface for every struct | kept (consumer-side, assertions, pollution) |
| 05, 06 | Receiver of a generic type, zero value of `T`, nil in generic code, rewriting interfaces as generics, `~`, `slices.SortFunc`, `Max` constraint, `Index` needs `comparable`, type parameter on an interface method | kept as constraint / `comparable` / zero value / method type parameter questions |
| 07 | Promoted `MarshalJSON`, receiver identity, depth decides which `Ping`, embedded mutex, when embedding is fine | kept as embedding hazard questions |
| 08 | Package var before `init`, zero value as default, database in `init`, getters and setters, moving setup out of `init` | not carried (belongs to the design/packages post) |
