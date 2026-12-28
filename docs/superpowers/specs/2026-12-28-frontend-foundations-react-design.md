# Frontend interview series: web foundations, then React (8 posts)

Date: 2026-12-28. Status: **approved by Khang (2026-12-28).**
Replaces `2026-12-25-frontend-series-design.md` on the local branch `feat/frontend-series`, which Khang dropped. Nothing is
reused from that pilot's text.

## Intent (Khang, 2026-12-28)

- A small series of about 8 posts in two parts. Part 1 is foundations: one post on what you must know about the Web, then
  HTML, CSS and JS as interview revision. Part 2 is the knowledge you must have when working with React, above all what
  interviews ask.
- It is for revising before an interview, **but the knowledge must still be logical and connected**.

## Why the first pilot failed, and what changes

Khang said the pilot was hard to understand, with no logic or system. The causes below are AI's reading of it.

| Pilot | This series |
|---|---|
| Six unrelated topics in one post | One subject per post |
| A new example in every section | One small example per post, reused in every section (posts 2-5: ordered by the subject itself) |
| A five-stage map that was only decoration | No map. Each section answers the question the previous one left open |
| Text squeezed under a word cap until terms piled up | No word cap. "Short" means fewer ideas; each new term is explained when the example needs it |
| Khang saw it only after figures, demos and quiz were built | Khang approves the plain prose of post 1 first |

## The 8 posts

"Example" and section lists are AI's proposal. Each arrow is a reason, not only an order.

### Part 1: Foundations

**1. `fe-how-the-web-works`: How the Web works.** Example: opening a shop's product page and logging in.
1. From a URL to a response: DNS, connection, HTTP request and response, in one pass
2. HTTP forgets you → cookies and sessions; `localStorage` and `sessionStorage`; which one holds what
3. Asking again is slow → browser cache: fresh, revalidate, file names with a hash
4. The browser holds your cookies → same-origin policy and CORS: who blocks what
5. What an attacker can still do → XSS and CSRF, and the defence for each
6. The response has arrived → how the browser turns it into pixels: DOM, CSSOM, layout, paint

Leaves open: the browser builds everything from HTML, so what should the HTML say?
The `net-*` series already teaches DNS, TCP, TLS, HTTP caching and CORS in depth. This post gives the browser's view of
each in a few sentences and links there.

**Posts 2-5 are full reviews (Khang, 2026-12-28).** After reading the first version of post 2, built around one login page,
he asked for a review of all HTML knowledge instead. So posts 2-5 cover the whole subject at interview level, ordered by
the structure of the subject and not by one example. The section lists of posts 3-5 below are a minimum and get the same
treatment, with an outline shown to Khang first. Each section: short explanation, a table or figure, common mistakes, an
interview line. Each post ends with a quick-reference table and about 15 interview questions.

**2. `fe-html`: HTML, the full review.** Order: the structure of an HTML file, from the outside in.
1. The document: doctype, `lang`, `head` and `body`, charset, viewport, tags for search and sharing
2. Elements and attributes: nesting, void elements, block and inline, `id`, `class`, `data-*`
3. Text: headings, lists, `strong`/`b`, `em`/`i`, links and `target="_blank"`
4. Layout with meaning: `header`, `nav`, `main`, `article`/`section`, `aside`, `footer`, `div`/`span`
5. Tables: `caption`, `thead`, `th scope`, when not to use one
6. Forms: input types, `label`, `name`, buttons, validation, GET and POST
7. Images and media: `alt`, `srcset`, `picture`, `lazy`, video, SVG and canvas, `iframe`
8. Built-in interactive elements: `details`, `dialog`, `template`
9. Accessibility: keyboard, `tabindex`, ARIA
10. Loading resources: `script`, `async`/`defer`, `link`, `preload`

Leaves open: the structure is right, but who decides how it looks?

**3. `fe-css`: CSS.** Example: one product card, then a grid of them.
1. Several rules want the same element → cascade, specificity, inheritance
2. How big is the box → box model, `box-sizing`, margin collapse
3. Where does the box go → normal flow, `display`, `position`, stacking context and `z-index`
4. Arranging many boxes → flexbox (one direction) and grid (two), and how to choose
5. Other screen sizes → responsive units, media queries, mobile first
6. Moving things cheaply → layout vs paint vs composite, `transform` and `opacity`

Leaves open: the page still does not react to the user.

**4. `fe-javascript-language`: JavaScript, the language.** Example: a shopping cart, as plain functions and objects.
1. Values and references: primitive vs object, `===`, copying, mutation
2. Where a name is visible → scope, `let`/`const`/`var`, hoisting, TDZ
3. A function that remembers → closure, including the loop trap
4. A function that needs an owner → `this`, `call`/`apply`/`bind`, arrow functions
5. Sharing methods between objects → prototype and `class`
6. Working without mutation → `map`/`filter`/`reduce`, spread, shallow vs deep copy

Leaves open: this code runs line by line; what about clicks, timers and network?

**5. `fe-javascript-browser`: JavaScript in the browser.** Example: a product search box.
1. Reading and changing the page → DOM
2. Knowing the user did something → events, bubbling, delegation, `preventDefault`
3. One thread, many things waiting → call stack, event loop, tasks and microtasks
4. Waiting without blocking → callback, promise, `async`/`await`, errors, `Promise.all`
5. Asking the server → `fetch`, HTTP errors, loading and error states
6. The user types faster than the server answers → debounce, throttle, out-of-order answers, `AbortController`

Leaves open: we now update data and DOM by hand in several places, and they drift apart.

### Part 2: React

**6. `fe-react-rendering`: Components and rendering.** Example: the search box from post 5, in React.
1. UI as a function of data → component, JSX, props, one-way data flow
2. Data that changes → state, state as a snapshot, updater function, batching
3. What happens after `setState` → render, comparison, commit; "virtual DOM" in plain words
4. When a component re-renders, and why that is not the same as a DOM change
5. Lists → `key`, and what breaks with the index as key
6. Why state must not be mutated (references, post 4); controlled and uncontrolled inputs

Leaves open: rendering must be pure, so where do requests, timers and subscriptions go?

**7. `fe-react-hooks`: Hooks.** Example: the same search box, now calling the API.
1. Why hooks exist and the two rules (order of calls)
2. Leaving React → `useEffect`, dependency array, when it runs
3. Cleaning up → cleanup function, race conditions, why Strict Mode runs effects twice in development
4. The effect sees old values → stale closure (closure, post 4)
5. Remembering without rendering → `useRef`
6. When you do not need an effect; sharing logic → custom hooks

Leaves open: the app grows. Where should each piece of state live, and why does typing feel slow?

**8. `fe-react-state-performance`: State, data and performance.** Example: search, product list and cart on one page.
1. Where state lives → local, lifted up, derived instead of stored
2. Passing through many layers → context, and its re-render cost
3. Related changes in one place → `useReducer`; when an external store is worth it
4. Data from a server is a cache → what a query library handles for you
5. Slow screen → measure with the Profiler first, then `memo`, `useMemo`, `useCallback` (references, post 4)
6. Too much code or too many rows → `lazy` and Suspense, virtualised lists; error boundaries

Closes the series with one table: common question → key idea → post and section.

## Out of scope

- Next.js, SSR and Server Components, a review post and a mock interview: left out for now (Khang: "nhiêu đây trước đi").
- TypeScript as a subject. React samples use simple prop types, explained in one line where they first appear.
- Comparing React with Vue or Angular, library catalogues, class components beyond what error boundaries need.

## Shape of a post

- Opens with the example and the question the previous post left open. No story plot, no "chapter" wording.
- 5-6 numbered sections (up to 10 in the full reviews, posts 2-5). Inside each, plain connected paragraphs: problem → idea → how it works → when to use it and when
  not. **No repeated bold labels** (the `db-*` form, since the four labels were part of what made the pilot heavy).
- Each section ends with `> **Say it in an interview:** ...` and hands a question to the next section.
- About one on-page figure per 200-250 English words, site tokens, light and dark, no infographic images. A live React demo
  only where doing it teaches more than a figure. The post still works without JavaScript.
- Ends with `Remember this / Cần nhớ` (5-8 lines) and `Asked in interviews / Câu hỏi phỏng vấn` (5 `<InterviewQ>`; about 15 in posts 2-5).
- Vietnamese is written natively as its own pass.
- Facts are checked against MDN, react.dev, web.dev, the HTML spec and OWASP, and listed under References. Code shown in a
  post is run first.

## Quiz

25 questions per post, 5 sets, all `track: interview`: sets 01-02 direct must-know (10), sets 03-05 applied situations with a
diagram (15), as in `net-*` and `backend-go-*`. Same checks: `QUIZ_MATRIX`, `QUIZ_APPLIED`, `npm run check:quiz-mix <slug>`,
`node --test`.

## Tooling

- Category `frontend` (already exists), series id `frontend`, `draft: true` until Khang publishes.
- `scripts/fe/ladder.ts` with tests, on the `scripts/db` pattern: no term before the post that teaches it.
- Runnable samples in `demo-frontend/`. No new dependency for the site.

## Approaches considered

| Approach | Gives | Costs |
|---|---|---|
| **A. One subject per post, chained by the question left open (approved outline)** | revision by subject, still connected | best read in order the first time |
| B. One screen built by hand, then rebuilt in React | shows clearly why React exists | Khang declined: he wants required knowledge, not a project |
| C. Question bank | fastest to look up | no logic between ideas |

## Rollout

1. **Prose only for post 1**, Vietnamese and English, no figures, demo or quiz. Khang reads it and settles voice and level.
2. Post 1 completed (figures, quiz, tooling). Khang reviews on the dev server.
3. Posts 2-5, then 6-8, one Sonnet writer agent per post. No reviewer agents; the lead runs the checks, reads all the
   Vietnamese and looks at the figures.

Branch: `feat/frontend-foundations`, cut from `origin/main`.

## Left to the builder

Titles, figure choice, which sections get a demo, cover photo (free licence), and small moves of a topic between sections of
the same post.
