# Progress Worker

Stores quiz answers for the blog in Cloudflare KV, guarded by one shared secret. Design: `docs/superpowers/specs/2026-11-30-quiz-progress-sync-design.md`. Setup steps: `docs/progress-sync-setup.md`.

- Code: `src/progress-api.ts` (handler), `src/auth.ts` (secret check). Merge logic is shared with the browser: `../src/utils/progress-sync.ts`.
- Local run: put `SYNC_SECRET=testsecret` in `worker/.dev.vars` (git-ignored), then `npx wrangler dev`.
- Deploy: `npx wrangler deploy` from this folder (manual; the Pages workflow does not touch it).
