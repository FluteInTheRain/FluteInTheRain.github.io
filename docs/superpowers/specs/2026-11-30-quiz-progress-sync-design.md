# Quiz progress sync across devices (GitHub Pages + Cloudflare Worker + shared secret)

Date: 2026-11-30. Status: approach chosen with Khang (option 1 below); design awaiting approval. Size: a small feature, short design.

Reference implementation: private repo `FluteInTheRain/kmm-study`, `origin/main` at `20f9045` (merge `2e9737c`), design in its `docs/2026-11-28-quiz-progress-sync-design.md`. It runs on Cloudflare Pages behind Cloudflare Access. This site is public static hosting (GitHub Pages, `.github/workflows/deploy.yml`) and stays public, so the server part is a separate Worker and identity is a shared secret.

Reading the reference: it is fetched locally at `~/Downloads/kmm-study` (ref `origin/main`, read with `git show origin/main:<path>`). To fetch again use the `FluteInTheRain` GitHub account, not the work account.

## Why

Quiz progress lives only in the browser's `localStorage` (`quiz:<slug>`, `{ questionId: [chosen options] }`; `src/scripts/quiz.ts`, `src/utils/quiz.ts`). Khang studies on several machines and wants the same progress everywhere. kmm-study already does this.

## Goals

- Progress follows Khang across devices, for every post with a quiz.
- The blog stays public on GitHub Pages at `fluteintherain.github.io`; no domain change, no login screen, no accounts.
- The quiz never gets slower or breaks when the server is down, blocked, or sync is not set up. `localStorage` stays the first writer and the fallback.
- A series page shows `done / total` questions beside each quiz post when sync is set up.
- Reuse the kmm-study code: `progress-sync.ts` (pure merge/validation), `progress-client.ts`, the `quiz.ts` wiring, `series-progress.ts`, the request handler and their tests.

## Non-goals

- Several users, leaderboards, showing other people's progress.
- Read-tracking of posts or scroll position.
- Server-side reset UI.

## Anti-goals

- A reader without the secret sees no change, no nag, and the page makes no extra requests (the sync UI is hidden for them except a small "Set up sync" control, see Client).
- Breaking the page without JavaScript.
- Committing the secret, tokens or `.dev.vars`. (The KV namespace id sits in `worker/wrangler.toml`; it is not a credential and wrangler needs it there.)
- Letting a stranger write to KV or use up its daily free-tier quota.

## Approaches considered

| | Trade-off | Verdict |
|---|---|---|
| **1. Worker + KV, shared secret as bearer token** | One small Worker to deploy; only the secret holder can read or write; token has no other power | **Chosen (Khang, 2026-11-30)** |
| 2. Private gist as storage, GitHub token on each device | No server, but a classic `gist` token reaches all of Khang's gists and sits in each browser | Rejected |
| 3. Copy/paste export and import | No server, manual every time | Rejected |
| Earlier: GitHub OAuth, Cloudflare Access login, anonymous sync code | Built for many users or open sign-up; more than one person needs | Dropped |

## Design

### Worker (new folder `worker/`, own `wrangler.toml`, no npm dependency)

- `GET /api/progress`: returns `{ [slug]: { [questionId]: { chosen: string[], at: number } } }` for all slugs (one KV `list` plus one `get` per slug).
- `PUT /api/progress?post=<slug>`: body `{ [questionId]: { chosen, at } }` for changed questions; merged per question, later `at` wins; `chosen: []` is a cleared answer. Slug pattern `/^[a-z0-9-]{1,100}$/`, body cap 64 KB, bad shape 400, KV failure 503. Returns the merged progress now stored.
- Auth: `Authorization: Bearer <secret>`, compared with the Worker secret `SYNC_SECRET` in constant time (hash both with SHA-256, then compare). Anything else: 401 with a short `reason`. Setup generates the secret with `openssl rand -hex 32`, so guessing is not realistic.
- CORS: answer only allow-listed origins (`https://fluteintherain.github.io`, `http://localhost:4321` for dev) from the var `ALLOWED_ORIGINS`; handle `OPTIONS` preflight; allow `Authorization` and `Content-Type`.
- Storage: one KV namespace `PROGRESS`, key `p:<slug>`.
- Merge and validation are imported from `../src/utils/progress-sync.ts` (pure TypeScript, no imports; wrangler bundles relative imports). The request handler is adapted from kmm-study `functions/_lib/progress-api.ts` with the Access check replaced by the secret check.
- Free-tier KV limits (about 1,000 writes and 1,000 list calls per day for the account) are fine for one person: one write per answer, one list per series-page load. Keep the serial push queue (KV allows about one write per second per key).

### Blog client

- `src/utils/progress-sync.ts`: copied once from kmm-study, with its tests.
- `src/utils/progress-client.ts`: copied, changed to take the API base URL and send `Authorization: Bearer <secret>`; a 401 clears the stored secret. Still fails soft, never throws.
- New `src/utils/progress-secret.ts`: read/store/forget the secret in `localStorage`, try/catch everywhere.
- `src/scripts/quiz.ts`: same wiring as kmm-study (`touch`, `renderAll`, `sync`, push queue, `quiz-at:<slug>` sidecar), but sync and pushes run only when a secret is stored. On load only the viewed post is merged; other posts merge when opened, and the series page shows server counts.
- Status control next to the quiz progress bar (`src/pages/blog/[id]/quiz.astro`), every string `{ en, vi }` via `T.astro`, colours from CSS tokens, light and dark:
  - no secret: a small "Set up sync" link that opens a field to paste the secret;
  - secret set: "Synced" / "Offline, saved on this device", plus "Forget on this device".
- Series page (`src/pages/blog/series/[id].astro`, `src/components/series/`): `done / total` beside each quiz post, hidden unless a secret is stored and the fetch worked.
- The API base URL is a build-time value `PUBLIC_PROGRESS_API` (GitHub repo variable passed in `deploy.yml`). If unset, all sync UI stays hidden and the site behaves exactly as today, also in `astro dev`.

### One-time setup Khang runs (documented in `docs/`)

1. `npx wrangler kv namespace create PROGRESS`; put the id in `worker/wrangler.toml`.
2. `openssl rand -hex 32`, then `npx wrangler secret put SYNC_SECRET` and paste it; keep it in a password manager.
3. `npx wrangler deploy` from `worker/` (manual, not part of the Pages workflow). Default Worker name `fluteintherain-progress`.
4. Set the repo variable `PUBLIC_PROGRESS_API` to the Worker URL, push to redeploy the blog.
5. On each device, open any quiz, "Set up sync", paste the secret.

## Constraints

- AGENTS.md rules: bilingual `{ en, vi }`, CSS tokens only, progressive enhancement, no new npm dependency (Worker uses WebCrypto and `fetch`; `wrangler` through `npx`), `node:test`, gates `npm run build` + `node --test`, branch `feat/quiz-progress-sync`, PR to `main`, Khang merges.
- The secret sits in `localStorage` of each device and is readable by any script on the origin. Acceptable: the site is static and first-party only, and the secret protects only quiz progress. If it leaks, run `wrangler secret put SYNC_SECRET` with a new value and paste it again on each device.

## Tests

- Pure: `progress-sync` (ported), request handler (valid and wrong secret, missing header, bad slug, bad shape, oversize, merge result, CORS allow and deny), constant-time compare helper.
- Client: `progress-client` (ported) plus 401-clears-secret and "no secret, no request".
- Manual: set up on two browsers, answer on one, see it on the other; forget the secret; block the Worker and confirm the quiz still works.

## Left to the builder

File layout inside `worker/`, status text wording, `wrangler.toml` details, setup doc layout, whether `Forget` asks for confirmation.
