# Quiz progress sync: one-time setup

What it is: a small Cloudflare Worker (`worker/`) that keeps the quiz answers in KV so they follow Khang between devices. The blog stays public on GitHub Pages. Only someone with the sync password can read or write. Design: `docs/superpowers/specs/2026-11-30-quiz-progress-sync-design.md`.

Run these from the repo. You need `npx wrangler login` done once on this machine (personal Cloudflare account).

1. **KV namespace.** From `worker/`: `npx wrangler kv namespace create FLUTEINTHERAIN_PROGRESS` (a namespace called `PROGRESS` already exists on this Cloudflare account, from another project, so use a different title). Put the printed `id` into the `[[kv_namespaces]]` block of `worker/wrangler.toml`; the binding name there stays `PROGRESS`. Already done for the live Worker.
2. **Secret.** Generate a password: `openssl rand -hex 32`. Store it: `npx wrangler secret put SYNC_SECRET` and paste it. Keep a copy in a password manager; you need it on every device.
3. **Deploy the Worker.** From `worker/`: `npx wrangler deploy`. Note the printed URL (`https://fluteintherain-progress.<account>.workers.dev`). Not part of the Pages workflow; redeploy by hand when `worker/` changes.
4. **Switch the blog on.** (Done: the variable is set; the next deploy of `main` picks it up.) Set the repo variable `PUBLIC_PROGRESS_API` to the Worker URL (no trailing slash): `gh variable set PUBLIC_PROGRESS_API --body <url> --repo FluteInTheRain/FluteInTheRain.github.io`. Push to `main` (or run the deploy workflow) so the site rebuilds with it.
5. **Each device.** Open any quiz page, press "Set up sync", paste the password, press Save. The line below the quiz bar then says "Synced". "Forget on this device" removes the password from that browser only.

## Local testing

`worker/.dev.vars` with `SYNC_SECRET=testsecret` (git-ignored), `cd worker && npx wrangler dev --port 8787`, and in the repo `PUBLIC_PROGRESS_API=http://localhost:8787 npm run dev` (the dev site must be on port 4321, the origin the Worker allows).

## If the password leaks

Run `npx wrangler secret put SYNC_SECRET` with a new value, then paste the new one on each device. The old password stops working at once; stored progress is kept.

## Limits to know

- Cloudflare free KV: about 1,000 writes and 1,000 list calls a day for the whole account. One person answering quizzes stays far below it.
- One user only: every holder of the password sees and changes the same progress.
