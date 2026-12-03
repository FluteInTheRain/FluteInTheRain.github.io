# Quiz progress sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let Khang's quiz progress follow him across devices on the public blog, through a small Cloudflare Worker + KV guarded by one shared secret.

**Architecture:** The blog (GitHub Pages) keeps `localStorage` as first writer. When a secret is stored on the device and `PUBLIC_PROGRESS_API` was set at build time, the quiz page merges with the Worker's copy on load and PUTs each answer. Merge and validation are the pure functions already proven in kmm-study. The Worker lives in `worker/` and imports those same functions.

**Tech Stack:** Astro 7, TypeScript, `node:test`, Cloudflare Workers + KV, `wrangler` via `npx`, WebCrypto. No new npm dependency.

**Spec:** `docs/superpowers/specs/2026-11-30-quiz-progress-sync-design.md`

**Reference code (read-only):** `~/Downloads/kmm-study`, ref `origin/main` (`20f9045`). Read with `git -C ~/Downloads/kmm-study show origin/main:<path>`. Fetch again only with the `FluteInTheRain` account (`git -c credential.helper= -c 'credential.helper=!f() { test "$1" = get && echo "username=FluteInTheRain" && echo "password=$(gh auth token --user FluteInTheRain)"; }; f' fetch`).

## Global Constraints

- All paths below are relative to `/Users/nguyennhatkhang/Downloads/learning/FluteInTheRain.github.io` (call it the repo). Work on branch `feat/quiz-progress-sync` cut from `main`; never commit to `main`.
- Every string a reader sees is `{ en, vi }` (`<T en vi />` in Astro, `data-lang-en`/`data-lang-vi` spans in scripts). Colours only from CSS tokens, light and dark. The page must work without JavaScript.
- No new npm dependency. The Worker uses WebCrypto and `fetch` only; `wrangler` runs through `npx`.
- Tests are `node:test`, run directly on `.ts` (`node --test <file>`); gates after each task: `npm run build` and `node --test` clean.
- Without `PUBLIC_PROGRESS_API` the site behaves exactly as today (no sync UI, no requests).
- Never commit the secret, a KV id other than in `worker/wrangler.toml`, `.dev.vars`, or tokens.
- Commit messages in English (`feat:`, `docs:`, `fix:`), one commit per task, ending with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Stage only files named in the task (AGENTS.md: do not stage unrelated files).

## Review Focus

Inputs the spec implies but the happy path does not exercise; each has a test in the task that owns the code.

1. Missing, empty, or wrong secret, or a Worker with no `SYNC_SECRET` set: never reads or writes KV; an empty `Bearer ` must not match an unset secret (Task 2).
2. Preflight or request from a non-allow-listed origin: gets no CORS headers (Task 2).
3. Secret pasted with a trailing newline or spaces: trimmed, so it still matches (Task 3).
4. `localStorage` throws (private mode, blocked): quiz and series page still work, sync UI says nothing and nothing throws (Task 3).
5. A reset made offline must not be undone by the older answer on the server (cleared entry `chosen: []` with a newer `at`): already covered by the ported `fromLegacy`/`winners` tests (Task 1); the quiz wiring in Task 4 must send removed answers as `chosen: []`.

---

### Task 1: Branch and shared pure core

**Files:**
- Create: `src/utils/progress-sync.ts`, `src/utils/progress-sync.test.ts` (copied once from kmm-study `origin/main`)
- Commit also: `docs/superpowers/specs/2026-11-30-quiz-progress-sync-design.md`, this plan

**Interfaces:**
- Produces (used by Tasks 2-5): `type Entry = { chosen: string[]; at: number }`, `type PostProgress = Record<string, Entry>`, `mergeProgress(a, b): PostProgress`, `winners(a, b): PostProgress`, `sanitizePostProgress(x: unknown): PostProgress | null`, `doneCount(p): number`, `fromLegacy(answers, times): PostProgress`, `toLegacy(p): Record<string, string[]>`, constants `MAX_QUESTIONS`, `MAX_CHOSEN`, `ID_PATTERN`.

- [ ] **Step 1:** `git switch -c feat/quiz-progress-sync` (the spec and this plan are untracked on `main`; they come along).
- [ ] **Step 2:** Copy `src/utils/progress-sync.ts` and `src/utils/progress-sync.test.ts` verbatim from kmm-study `origin/main` with `git -C ~/Downloads/kmm-study show origin/main:<path> > <path>`. Do not edit the logic.
- [ ] **Step 3:** Run `node --test src/utils/progress-sync.test.ts`. Expected: all pass (union, later `at` wins, tie keeps `a`, bad shapes rejected, `fromLegacy`/`toLegacy` round trip, cleared entries).
- [ ] **Step 4:** Commit the two source files, the spec and this plan: `feat: shared pure merge for quiz progress sync`.

### Task 2: Worker (secret check, handler, CORS)

**Files:**
- Create: `worker/src/auth.ts`, `worker/src/progress-api.ts`, `worker/src/index.ts`, `worker/wrangler.toml`, `worker/README.md` (setup steps from the spec, short)
- Test: `worker/src/auth.test.ts`, `worker/src/progress-api.test.ts`
- Modify: `.gitignore` (add `worker/.wrangler/`, `worker/.dev.vars`)

**Interfaces:**
- Consumes: `mergeProgress`, `sanitizePostProgress`, `PostProgress` from `../../src/utils/progress-sync.ts`.
- Produces:
  - `secretMatches(given: string | null, expected: string | undefined): Promise<boolean>` in `worker/src/auth.ts`: SHA-256 both sides, compare bytes in constant time; `false` when `expected` is undefined or empty, or `given` is null or empty.
  - `export type KV = { get(k: string): Promise<string | null>; put(k: string, v: string): Promise<void>; list(o: { prefix: string }): Promise<{ keys: { name: string }[] }> }`
  - `export type Env = { PROGRESS?: KV; SYNC_SECRET?: string; ALLOWED_ORIGINS?: string }` (`ALLOWED_ORIGINS` is a comma-separated list).
  - `handleProgress(req: Request, env: Env): Promise<Response>` in `worker/src/progress-api.ts`. Only path `/api/progress` (else 404). `OPTIONS` answers 204 with CORS headers when the `Origin` is allowed, else 403 with none. `GET` returns `{ [slug]: PostProgress }` from `list({prefix:'p:'})`. `PUT ?post=<slug>` merges and returns the merged `PostProgress`. Status codes: missing `PROGRESS` or `SYNC_SECRET` 503; bad or missing bearer 401 with `{ error: 'unauthorized', reason }`; bad slug (`/^[a-z0-9-]{1,100}$/`) 400; body over 65 536 bytes 413; bad JSON or shape 400; other method 405; any thrown KV error 503 `{ error: 'storage unavailable' }`. KV key `p:<slug>`. Every JSON response carries `Cache-Control: no-store`; CORS headers `Access-Control-Allow-Origin: <origin>`, `Vary: Origin`, allowed headers `Authorization, Content-Type`, methods `GET, PUT, OPTIONS` only for allowed origins.
  - `index.ts`: `export default { fetch: (req: Request, env: Env) => handleProgress(req, env) }`.

- [ ] **Step 1: Write failing tests** `auth.test.ts`: `secretMatches('abc','abc')` true; wrong value false; `null` false; `''` vs `''` false; `expected` undefined false; different lengths false.
- [ ] **Step 2: Write failing tests** `progress-api.test.ts` with an in-memory `KV` (copy the `memKV` helper from kmm-study `functions/_lib/progress-api.test.ts`) and a `call(env, method, url, { secret, origin, body, raw })` helper that sends `Authorization: Bearer <secret>`. Cases (names): `401 without a secret`; `401 with a wrong secret`; `empty bearer does not match an unset secret` (env without `SYNC_SECRET` gives 503, and KV untouched); `503 when PROGRESS is missing`; `GET returns every slug`; `PUT merges later at wins and returns merged`; `PUT stores cleared entry chosen [] with newer at`; `PUT rejects bad slug 400`; `PUT rejects bad shape 400`; `PUT rejects oversize 413`; `KV failure gives 503`; `404 for another path`; `CORS: allowed origin gets Allow-Origin and Vary`; `CORS: other origin gets no CORS headers`; `OPTIONS from allowed origin 204 with methods`; `OPTIONS from other origin 403`; `unauthorised response still carries CORS for an allowed origin` (so the browser can read the 401).
- [ ] **Step 3:** Run `node --test worker/src/` and confirm both files fail (modules missing).
- [ ] **Step 4:** Implement `auth.ts` and `progress-api.ts` to the signatures above. Adapt kmm-study `functions/_lib/progress-api.ts` (same body-size and slug logic, same merge call), dropping the Access/JWT parts; add the `OPTIONS` and CORS handling; check the secret before reading the body.
- [ ] **Step 5:** Add `index.ts` and `wrangler.toml`: `name = "fluteintherain-progress"`, `main = "src/index.ts"`, a current `compatibility_date`, `[[kv_namespaces]] binding = "PROGRESS"` with a placeholder id that Task 7 replaces, `[vars] ALLOWED_ORIGINS = "https://fluteintherain.github.io,http://localhost:4321"`. Write `worker/README.md` (the five setup steps of the spec).
- [ ] **Step 6:** Run `node --test worker/src/` and `node --test` (whole repo). Expected: all pass.
- [ ] **Step 7:** Commit: `feat: progress Worker with shared-secret auth and CORS`.

### Task 3: Browser client libraries

**Files:**
- Create: `src/utils/progress-client.ts`, `src/utils/progress-secret.ts`
- Test: `src/utils/progress-client.test.ts`, `src/utils/progress-secret.test.ts`

**Interfaces:**
- Consumes: `sanitizePostProgress`, `PostProgress` (Task 1); `Store` from `./quiz.ts` (`getItem`/`setItem`; no `removeItem`, so forgetting stores an empty string).
- Produces:
  - `export type Api = { base: string; secret: string; onUnauthorized?: () => void }`
  - `loadTimes(store: Store | null, key: string): Record<string, number>`, `saveTimes(store, key, t): void` (as in kmm-study, unchanged).
  - `fetchAll(api: Api, f?: typeof fetch): Promise<Record<string, PostProgress> | null>`: `GET <base>/api/progress` with `Authorization: Bearer`, `credentials: 'omit'`. Null on any failure; on status 401 also calls `api.onUnauthorized` first.
  - `pushEntries(api: Api, slug: string, entries: PostProgress, f?): Promise<PostProgress | null>` and `createPushQueue(api: Api, slug: string, f?): (entries: PostProgress) => Promise<PostProgress | null>` (serial queue as in kmm-study).
  - `loadSecret(store: Store | null): string | null`, `saveSecret(store: Store | null, secret: string): boolean` (trims; returns false for empty after trimming or storage failure), `forgetSecret(store: Store | null): void`. Storage key `quiz-sync-secret`. An empty stored string means no secret.

- [ ] **Step 1: Write failing tests.** Port kmm-study `src/utils/progress-client.test.ts` cases and adapt to the `Api` parameter. Add: `sends the bearer header and omits credentials`; `401 calls onUnauthorized and returns null`; `a non-JSON 200 returns null`; `push queue runs PUTs one at a time`. For `progress-secret.test.ts`, with a fake `Store`: `saveSecret trims a pasted newline` (stored value has no whitespace, `loadSecret` returns it); `saveSecret rejects whitespace-only`; `forgetSecret then loadSecret is null`; `a store that throws on read, write, or both never throws and loadSecret is null`; `null store is null and saveSecret false`.
- [ ] **Step 2:** Run the two test files; expect failures (modules missing).
- [ ] **Step 3:** Implement. `progress-client.ts` starts from kmm-study `src/utils/progress-client.ts`; replace the fixed endpoint with `${api.base}/api/progress`, drop `redirect: 'manual'`, add the header, keep the soft failures.
- [ ] **Step 4:** `node --test src/utils/progress-client.test.ts src/utils/progress-secret.test.ts`, then `node --test`. Expect all pass.
- [ ] **Step 5:** Commit: `feat: browser client for the progress Worker`.

### Task 4: Quiz page wiring and sync control

**Files:**
- Create: `src/scripts/progress-config.ts`
- Modify: `src/scripts/quiz.ts` (sync wiring), `src/pages/blog/[id]/quiz.astro:57-60` (status control markup next to `quiz-bar-count`), `src/styles/style.css` (after the `.quiz-bar-count` rule at line 3071)

**Interfaces:**
- Consumes: Task 1 (`fromLegacy`, `winners`, `PostProgress`), Task 3 (`Api`, `createPushQueue`, `fetchAll`, `loadTimes`, `saveTimes`, `loadSecret`, `saveSecret`, `forgetSecret`).
- Produces: `export const API_BASE: string` in `progress-config.ts` = `import.meta.env.PUBLIC_PROGRESS_API ?? ''` with any trailing slash removed.

- [ ] **Step 1:** Add `progress-config.ts`.
- [ ] **Step 2:** In `quiz.ts`, port the sync wiring from kmm-study (`git -C ~/Downloads/kmm-study diff f519472 origin/main -- src/scripts/quiz.ts`): `times` sidecar `quiz-at:<slug>`, `touch(ids)` used by `answer`, the retry-wrong handler (removed ids) and the reset handler (all ids), `renderAll()`, and `sync()` that merges the viewed post once after first render. Differences from the reference: everything sync-related is skipped when `API_BASE` is empty or no secret is stored (the quiz must then behave and cost exactly as before); build `api: Api` from `API_BASE` and the stored secret with `onUnauthorized` that calls `forgetSecret` and shows the "Set up sync" state; removed answers go out as `{ chosen: [], at }`.
- [ ] **Step 3:** In `quiz.astro`, replace nothing and add a `data-sync` block after the `quiz-bar-count` span, hidden by default, containing: a "Set up sync" button that reveals a one-line form (password input, "Save" button); the states "Synced" / "Offline, saved on this device" with a "Forget on this device" button. Every string via `<T en vi />`; suggested wording EN/VI: "Set up sync / Cài đặt đồng bộ", "Synced / Đã đồng bộ", "Offline, saved on this device / Ngoại tuyến, đã lưu trên máy này", "Forget on this device / Quên trên máy này", "Sync password / Mật khẩu đồng bộ", "Save / Lưu". The whole block stays `hidden` in the markup and quiz.ts un-hides it only when `API_BASE` is set (no JS, or no API base: nothing visible).
- [ ] **Step 4:** In `quiz.ts`, wire the form: Save calls `saveSecret(store, input.value)`; on success reload the sync state and run `sync()`; on failure keep the form open. Forget calls `forgetSecret` and returns to "Set up sync". Add `.quiz-sync` styles in `style.css` using only tokens (`var(--text-muted)`, `var(--border)`, `var(--red)` as the nearby rules do) and check 360 px width does not overflow.
- [ ] **Step 5:** Verify: `npm run build` clean and `node --test` clean. With no env var, `npm run dev` and open any `/blog/<post>/quiz/`: the page is identical to before (no sync block visible, no network request to the Worker).
- [ ] **Step 6:** Verify against a local Worker: in `worker/` create `.dev.vars` with `SYNC_SECRET=testsecret`, run `npx wrangler dev` (local KV). In the repo run `PUBLIC_PROGRESS_API=http://localhost:8787 npm run dev`, open a quiz in two browser profiles, set the password `testsecret` in both, answer in one and reload the other: answers appear; "Forget" returns to "Set up sync"; stopping the Worker shows "Offline" and the quiz keeps working; a wrong password shows "Set up sync" again after the first request.
- [ ] **Step 7:** Commit: `feat: sync quiz answers with the progress Worker`.

### Task 5: Series page counts

**Files:**
- Create: `src/scripts/series-progress.ts` (port of kmm-study `src/scripts/series-progress.ts`, using `API_BASE`, the stored secret and `fetchAll(api)`)
- Modify: `src/components/series/SeriesContents.astro` (the file already computes `quizTotal` via `hasQuiz`/`loadQuizSets`/`questionCount` from `src/data/quiz`; add the hidden count element and the script import, as in kmm-study `origin/main:src/components/series/SeriesContents.astro`), `src/styles/style.css` or the component's `<style>` for `.sct-quiz`

**Interfaces:**
- Consumes: `doneCount` (Task 1), `fetchAll`, `loadSecret` (Task 3), `API_BASE` (Task 4).

- [ ] **Step 1:** Add the hidden element `<span class="sct-quiz" data-quiz-count data-post="<slug>" data-total="<n>" hidden>` beside each published part that has a quiz, and `<script>import '../../scripts/series-progress';</script>`.
- [ ] **Step 2:** `series-progress.ts` does nothing unless `API_BASE` is set, a secret is stored, and the fetch succeeds; then fills `<done> / <total> questions` and `<done> / <total> câu` as two `data-lang-en`/`data-lang-vi` spans and un-hides the element.
- [ ] **Step 3:** `npm run build` and `node --test` clean. Local check with the Task 4 setup: after answering some questions, `/blog/series/<id>/` shows the counts for signed-in devices and nothing without a secret.
- [ ] **Step 4:** Commit: `feat: quiz counts on the series page`.

### Task 6: Deploy wiring, docs, changelog

**Files:**
- Modify: `.github/workflows/deploy.yml` (the "Install, build, and upload" step gets `env: PUBLIC_PROGRESS_API: ${{ vars.PUBLIC_PROGRESS_API }}`), `CHANGELOG.md` (new top entry, Vietnamese, format of the existing entries)
- Create: `docs/progress-sync-setup.md` (the one-time steps from the spec plus "secret leaked: rotate with `wrangler secret put SYNC_SECRET` and paste again on each device")

- [ ] **Step 1:** Edit the three files. The CHANGELOG entry says: what was built, that Khang chose option 1 (Worker + shared secret, public blog), and what is left open (not yet deployed until Task 7 is done; only one user supported).
- [ ] **Step 2:** `npm run build` and `node --test` clean.
- [ ] **Step 3:** Commit: `docs: setup guide, deploy env and changelog for progress sync`.

### Task 7: Deploy the Worker and switch it on (needs Khang's `wrangler login`)

**Files:**
- Modify: `worker/wrangler.toml` (the real KV namespace id)

- [ ] **Step 1:** Check `npx wrangler whoami` shows the personal account (the one Khang logged in). Stop and tell Khang if not.
- [ ] **Step 2:** From `worker/`: `npx wrangler kv namespace create PROGRESS`; put the printed id into `wrangler.toml`.
- [ ] **Step 3:** Generate the secret with `openssl rand -hex 32` and send it to `npx wrangler secret put SYNC_SECRET` through stdin; show the value to Khang once in the terminal so it can be stored in a password manager. Do not write it to any file in the repo.
- [ ] **Step 4:** `npx wrangler deploy` from `worker/`; note the printed `https://fluteintherain-progress.<account>.workers.dev` URL.
- [ ] **Step 5:** Smoke test with `curl`: no header gives 401; `Authorization: Bearer <secret>` on `GET /api/progress` gives `200 {}`; a `PUT /api/progress?post=test-post` with `{"q1":{"chosen":["a"],"at":1}}` returns the merged map, then a `GET` shows it. Delete the `test-post` key afterwards with `npx wrangler kv key delete --binding PROGRESS p:test-post`.
- [ ] **Step 6:** Set the repo variable with `gh variable set PUBLIC_PROGRESS_API --body <worker url> --repo FluteInTheRain/FluteInTheRain.github.io` (active `gh` account must be `FluteInTheRain`).
- [ ] **Step 7:** Commit the `wrangler.toml` change (`chore: bind the real KV namespace`), push the branch and open a PR to `main` (do not merge; Khang merges). After Khang merges and the Pages deploy finishes, check on the live site that a quiz page shows "Set up sync" and that two devices stay in step.
