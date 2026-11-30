# Sync key: anyone creates their own key and moves it between devices

Date: 2026-11-30. Status: agreed with Khang in conversation (approach, open creation, short on-page guide); this file writes it down. Size: a small-to-medium change on top of PR #90 (quiz progress sync).
Builds on: `docs/superpowers/specs/2026-11-30-quiz-progress-sync-design.md`, which this replaces in one respect: identity is no longer one password set on the Worker.

## Why

PR #90 syncs quiz progress with one password that the owner set on the Worker (`SYNC_SECRET`) and copies by hand to each device. Khang wants a person to create their own key on the blog, then move it between their devices easily, and wants several people to be able to do the same.

## Goals

- A reader presses "Create a new key" on any quiz page; the browser generates the key. No sign-up, no email, no account, no invite code (Khang's decision: anyone can create one).
- Moving the key to another device without typing: a link and a QR code ("Add another device"). Typing or pasting the key also works ("I already have a key").
- Each key is its own private store; two keys never see each other's progress.
- A short on-page guide (3 steps, `{ en, vi }`) at the place where the key is created.
- Everything from PR #90 that is not about identity stays: offline-first quiz, merge rules, series counts, no requests when sync is off.

## Non-goals

- Accounts, passwords chosen by the person, recovery of a lost key, server-side delete.
- Per-user quotas beyond a cap on posts per key; rate limiting beyond what Cloudflare gives for free.
- Sharing progress between people.

## Anti-goals

- Putting the key in a request URL or query string, or logging it: it travels only in the `Authorization` header and in the URL fragment (`#sync=`), which browsers do not send.
- Storing the raw key on the server: only its SHA-256 is used, as the storage prefix.
- Any new request, UI or slowdown for a reader who never opens the sync panel.

## Design

**Key.** 32 random bytes from `crypto.getRandomValues`, written as 64 lowercase hex characters. Valid format: `/^[0-9a-f]{64}$/`. (The password already issued under PR #90 has this format, so it keeps working as a key.)

**Worker** (`worker/`):
- No registration step and no `SYNC_SECRET`. Auth: `Authorization: Bearer <key>`; a key with a bad format gets 401. The store id is `hex(SHA-256(key))`; KV key `k:<id>:<slug>`.
- A key that has never been used is a valid empty store: `GET` returns `{}`. So a mistyped key of the right format shows an empty progress, not an error; the guide says to paste the exact key.
- `GET /api/progress` returns every post of the key; new `GET /api/progress?post=<slug>` returns only that post (`{}` if none), so the quiz page needs no `list` call.
- `PUT /api/progress?post=<slug>` as before. New cap `MAX_POSTS_PER_KEY = 200`: a PUT for a post the key does not have yet is rejected with 400 when the key already holds 200 posts.
- `ALLOWED_ORIGINS`, CORS, body cap, slug pattern, KV-failure 503 unchanged. `SYNC_SECRET` is deleted from the deployed Worker.

**Browser:**
- `progress-secret.ts` gains `generateKey()`, `isValidKey(s)`, `keyFromFragment(hash)`; the stored value keeps the same localStorage name so a device that already holds a key keeps it.
- On load, any quiz page with `#sync=<valid key>` in its URL saves the key, removes the fragment with `history.replaceState`, and connects.
- The sync row (below the quiz bar) becomes a small panel in its own component `QuizSync.astro` with its logic in `src/scripts/sync-panel.ts`:
  - No key: "Set up sync" opens the panel with the guide, a "Create a new key" button, and an "I already have a key" field with Save (client-side check of the format, error if it does not match).
  - After creating: the key is shown once with a "Copy key" button and the note "Save it in your password manager; it is the only way back to your progress".
  - Has a key: status "Synced"/"Offline", "Add another device" (shows the link `<this page>#sync=<key>`, a "Copy link" button and a QR code of the same link), "Forget on this device".
- QR: dependency `uqr` (MIT, no dependencies, about 79 KB unpacked), imported dynamically only when "Add another device" opens, drawn as inline SVG with `currentColor`/token colours.
- Guide text (EN; VI is the same meaning): "1. On your first device, press Create a new key. 2. Save the key (Copy key). It is the only way back to your progress. 3. On another device, press I already have a key and paste it, or open the link or QR from Add another device."

## Approaches considered

| | Trade-off | Verdict |
|---|---|---|
| Key made in the browser, no registration (this design) | Nothing to deploy beyond the Worker change; unguessable key is the only credential; lost key = lost access | Chosen |
| Worker issues keys on request | Same result, adds an endpoint and a place to abuse | Rejected |
| Invite code to create a key | Protects KV quota from strangers | Rejected by Khang: anyone can create |

## Constraints and risks

- Anyone can write to KV: the free tier (about 1,000 writes and 1,000 list calls a day for the whole account) can be used up by strangers, and sync then reports Offline for everyone until the next day. Accepted by Khang. The `?post=` GET and the per-key post cap keep the cost per user small; the fallback is Cloudflare's paid plan or D1.
- The key is in `localStorage` and, once shared, in the link and the browser history of the device that opened it; send the link only to yourself.
- AGENTS.md rules apply: bilingual `{ en, vi }`, CSS tokens, no JS needed for the quiz itself, `node:test`, gates `npm run build` + `node --test`; the one new dependency `uqr` has a stated reason (no QR code without it).

## Left to the builder

Panel layout and wording of the status lines, QR size and error correction level, how the key is shown (masked or plain), file split inside `src/scripts/`.
