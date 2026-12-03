# Progress Worker

Stores quiz answers for the blog in Cloudflare KV, one private store per sync key. The key is made in the browser (64 hex characters) and sent as `Authorization: Bearer <key>`; the Worker keeps only its SHA-256 (`k:<hash>:<post>`). There is no sign-up and no server-side secret. Design: `docs/superpowers/specs/2026-11-30-sync-key-design.md`. Setup: `docs/progress-sync-setup.md`.

- Code: `src/progress-api.ts` (handler), `src/auth.ts` (key format and store id). Merge logic is shared with the browser: `../src/utils/progress-sync.ts`.
- Local run: `npx wrangler dev --port 8787` (local KV, nothing else to configure).
- Deploy: `npx wrangler deploy` from this folder (manual; the Pages workflow does not touch it).
