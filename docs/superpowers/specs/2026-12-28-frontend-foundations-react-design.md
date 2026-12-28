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
the structure of the subject and not by one example. Posts 3-5 get the same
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

**3. `fe-css`: CSS, the full review.** Order: pick elements, which rule wins, size, position, layout, adapting, organising.
1. Selectors, pseudo-classes, pseudo-elements
2. Cascade, specificity, inheritance, `!important`, `@layer`
3. Box model, `box-sizing`, margin collapse, units `px`/`rem`/`em`/`%`/`vh`
4. `display`, `position`, `z-index` and stacking context, `overflow`
5. Flexbox
6. Grid, and how to choose between grid and flexbox
7. Responsive: mobile first, media queries, container queries, `clamp()`
8. Fonts, colours, custom properties, dark mode
9. `transition`, `animation`, `transform`, reflow and repaint
10. Organising CSS (BEM, CSS Modules, Tailwind) and common tasks: centring, truncating text, sticky footer

Leaves open: the page still does not react to the user.

**4. `fe-javascript-language`: JavaScript, the language, full review.** Order: values, variables, functions, objects, data.
1. Data types, `typeof`, `null` and `undefined`
2. Type conversion, `==` and `===`, truthy and falsy, `??` and `||`
3. Values and references, shallow and deep copies
4. `var`/`let`/`const`, scope, hoisting, TDZ
5. Functions: declarations, arrows, parameters, callbacks, higher-order functions
6. Closures
7. `this`, `call`/`apply`/`bind`
8. Prototypes and `class`
9. Arrays and objects: `map`/`filter`/`reduce`, destructuring, spread, `Map`/`Set`
10. Errors (`try`/`catch`) and modules (`import`/`export`)

Leaves open: this code runs line by line; what about clicks, timers and network?

**5. `fe-javascript-browser`: JavaScript in the browser, full review.** Order: read the page, hear the user, wait, ask the server, stay fast.
1. The DOM: find, change, create elements
2. Events: bubbling, capturing, delegation, `preventDefault`
3. Call stack, event loop, tasks and microtasks
4. Callbacks, promises, `async`/`await`
5. Several at once: `Promise.all`, `allSettled`, `race`, `any`
6. `fetch`, HTTP errors, `AbortController`, answers out of order
7. Debounce and throttle, written by hand
8. Storage: cookies, `localStorage`, `sessionStorage`
9. Memory leaks, Web Workers, `IntersectionObserver`
10. Common live-coding tasks: debounce, `Promise.all`, deep clone, event emitter

Leaves open: we now update data and DOM by hand in several places, and they drift apart.

### Part 2: React

**6. `fe-react-rendering`: Components and rendering (8 sections).**
1. What React solves compared with changing the DOM by hand
2. JSX, components, props, `children`
3. State, snapshots, updater function, batching
4. Render, compare, commit; what "virtual DOM" means
5. When a component re-renders
6. Lists and `key`, what breaks with the index
7. Why state is never mutated
8. Forms: controlled and uncontrolled

Leaves open: rendering must be pure, so where do requests, timers and subscriptions go?

**7. `fe-react-hooks`: Hooks (9 sections; the lifecycle was added at Khang's request).**
1. Why hooks exist, the two rules
2. `useEffect` and the dependency array
3. Cleanup, why Strict Mode runs effects twice
4. The component lifecycle: mount, update, unmount; class methods next to hooks; parent and child order
5. Fetching in an effect, race conditions
6. Stale closures
7. `useRef`, `useLayoutEffect`
8. When you do not need an effect
9. Custom hooks

Leaves open: the app grows. Where should each piece of state live, and why does typing feel slow?

**8. `fe-react-state-performance`: State, data and performance (8 sections).**
1. Local, lifted and derived state
2. Context and its re-render cost
3. `useReducer`; when Redux or Zustand is worth it
4. Server data is a cache (React Query)
5. Profiler first, then `memo`, `useMemo`, `useCallback`, React Compiler
6. `lazy`, Suspense, virtualised lists
7. Error boundaries
8. New in React 19: Actions, `useActionState`, `useOptimistic`, `use`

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
- Demo logic lives in tested pure functions, `src/utils/fe-*-demos.ts`. No new dependency for the site.

## Approaches considered

| Approach | Gives | Costs |
|---|---|---|
| **A. One subject per post, chained by the question left open (approved outline)** | revision by subject, still connected | best read in order the first time |
| B. One screen built by hand, then rebuilt in React | shows clearly why React exists | Khang declined: he wants required knowledge, not a project |
| C. Question bank | fastest to look up | no logic between ideas |

## Rollout

1. **Prose only for post 1**, Vietnamese and English, no figures, demo or quiz. Khang reads it and settles voice and level.
2. Post 1 completed (figures, quiz, tooling). Khang reviews on the dev server.
3. Post 2 by the lead, then posts 3-5 in parallel, one Sonnet writer agent per post; Khang reads them before posts 6-8 start
   the same way. No reviewer agents; the lead runs the checks, reads all the
   Vietnamese and looks at the figures.

Branch: `feat/frontend-foundations`, cut from `origin/main`.

## Left to the builder

Titles, figure choice, which sections get a demo, cover photo (free licence), and small moves of a topic between sections of
the same post.
