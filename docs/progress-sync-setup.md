# Quiz progress sync: setup and use

What it is: a small Cloudflare Worker (`worker/`) keeps quiz answers in KV so a reader's progress follows them between devices. The blog stays public on GitHub Pages. There are no accounts: each person makes their own **sync key** in the browser and moves it between their devices. Design: `docs/superpowers/specs/2026-11-30-sync-key-design.md` (builds on `2026-11-30-quiz-progress-sync-design.md`).

## For readers (this is also the short guide shown on the page)

1. On your first device, open any quiz and press **Set up sync**, then **Create a new key**.
2. Save the key (**Copy key**) in your password manager. It is the only way back to your progress; nobody can recover it for you.
3. On another device, either open the quiz, press **Set up sync** and paste the key under **I already have a key**, or on the first device press **Add another device** and open the link (or scan the QR code) on the other one. The link contains the key, so send it only to yourself.

Each key is its own private store. Two keys never see each other's progress. "Forget on this device" removes the key from that browser only. A key typed wrongly but with the right shape (64 letters and digits) simply opens an empty store.

## For the owner: one-time setup (already done for the live site)

Run from the repo. `npx wrangler login` is needed once on this machine (personal Cloudflare account).

1. **KV namespace.** From `worker/`: `npx wrangler kv namespace create FLUTEINTHERAIN_PROGRESS` (a namespace called `PROGRESS` already exists on this account from another project). Put the printed `id` in the `[[kv_namespaces]]` block of `worker/wrangler.toml`; the binding name stays `PROGRESS`.
2. **Deploy the Worker first, then the site.** Order matters: a site that creates keys needs the keyed Worker, and an older Worker answers 401 to new keys (the browser keeps the key and shows Offline, so nothing is lost, but nothing syncs). From `worker/`: `npx wrangler deploy`. It prints the URL (`https://fluteintherain-progress.<account>.workers.dev`). Not part of the Pages workflow; redeploy by hand when `worker/` changes. There is no secret to set (an old `SYNC_SECRET`, if present, can be removed with `npx wrangler secret delete SYNC_SECRET`).
3. **Switch the blog on.** Repo variable `PUBLIC_PROGRESS_API` = the Worker URL, no trailing slash: `gh variable set PUBLIC_PROGRESS_API --body <url> --repo FluteInTheRain/FluteInTheRain.github.io`. Push to `main` so the site rebuilds with it. Without the variable the sync panel stays hidden and the site makes no request.

## Moving from the single-password version (done 2026-11-30)

The first version stored data under `p:<post>` for one shared password. That password is a valid key (64 hex characters), but its store is now `k:<sha256(password)>:<post>`, so the old `p:*` entries are no longer read. They were copied once with `wrangler kv key get/put --remote` to the new names (checked identical), and `SYNC_SECRET` was deleted from the Worker. The old `p:*` entries can be deleted at any time. A device that still has its answers in localStorage would also re-upload them on its next visit.

## Local testing

`cd worker && npx wrangler dev --port 8787`, and in the repo `PUBLIC_PROGRESS_API=http://localhost:8787 npm run dev` (the dev site must be on port 4321, the origin the Worker allows).

## Limits and risks

- Anyone can create a key (owner's decision), so strangers could use up the Cloudflare free KV quota (about 1,000 writes and 1,000 list calls a day for the whole account); sync then shows "Offline" for everyone until the next day, and quizzes keep working from local storage. If it happens: add a Cloudflare rate-limiting rule on the Worker route, move to the paid plan, or move storage to D1.
- A key may hold at most 200 posts and each write is at most 64 KB.
- A lost key means lost access to the old progress; there is no recovery.
- KV listing is eventually consistent: a second device can take up to about a minute to see new answers.
