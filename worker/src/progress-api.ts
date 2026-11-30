// Request handler for /api/progress: Khang's quiz answers in KV, guarded by one shared secret (Bearer token).
// Merge and validation come from the same pure module the browser uses.

import { mergeProgress, sanitizePostProgress, type PostProgress } from '../../src/utils/progress-sync.ts';
import { secretMatches } from './auth.ts';

export type KV = {
  get(k: string): Promise<string | null>;
  put(k: string, v: string): Promise<void>;
  list(o: { prefix: string }): Promise<{ keys: { name: string }[] }>;
};

export type Env = { PROGRESS?: KV; SYNC_SECRET?: string; ALLOWED_ORIGINS?: string };

const MAX_BODY_BYTES = 65_536;
const SLUG_PATTERN = /^[a-z0-9-]{1,100}$/;
const PREFIX = 'p:';

/** CORS headers for an allow-listed origin, none for anyone else */
function corsFor(origin: string | null, allowed: string | undefined): Record<string, string> {
  if (!origin) return {};
  const list = (allowed ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!list.includes(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  };
}

async function readPost(kv: KV, key: string): Promise<PostProgress> {
  const raw = await kv.get(key);
  if (!raw) return {};
  try {
    return sanitizePostProgress(JSON.parse(raw)) ?? {};
  } catch {
    return {};
  }
}

export async function handleProgress(req: Request, env: Env): Promise<Response> {
  const cors = corsFor(req.headers.get('Origin'), env.ALLOWED_ORIGINS);
  const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors },
    });

  try {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') {
      return Object.keys(cors).length ? new Response(null, { status: 204, headers: cors }) : new Response(null, { status: 403 });
    }
    if (url.pathname !== '/api/progress') return json(404, { error: 'not found' });

    const { PROGRESS: kv, SYNC_SECRET: secret } = env;
    if (!kv || !secret) return json(503, { error: 'not configured' });

    const bearer = /^Bearer (.+)$/.exec(req.headers.get('Authorization') ?? '')?.[1] ?? null;
    if (!(await secretMatches(bearer, secret))) return json(401, { error: 'unauthorized', reason: bearer ? 'secret' : 'no-token' });

    if (req.method === 'GET') {
      const out: Record<string, PostProgress> = {};
      for (const { name } of (await kv.list({ prefix: PREFIX })).keys) {
        out[name.slice(PREFIX.length)] = await readPost(kv, name);
      }
      return json(200, out);
    }

    if (req.method === 'PUT') {
      const slug = url.searchParams.get('post') ?? '';
      if (!SLUG_PATTERN.test(slug)) return json(400, { error: 'bad post' });
      if (Number(req.headers.get('Content-Length') ?? 0) > MAX_BODY_BYTES) return json(413, { error: 'too large' });
      const text = await req.text();
      if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return json(413, { error: 'too large' });
      let body: unknown;
      try {
        body = JSON.parse(text);
      } catch {
        return json(400, { error: 'bad json' });
      }
      const incoming = sanitizePostProgress(body);
      if (!incoming) return json(400, { error: 'bad shape' });
      const key = `${PREFIX}${slug}`;
      const merged = mergeProgress(await readPost(kv, key), incoming);
      await kv.put(key, JSON.stringify(merged));
      return json(200, merged);
    }

    return json(405, { error: 'method not allowed' });
  } catch {
    // KV can fail or rate-limit (one write per second per key): the client treats 503 as offline and retries on the next load
    return json(503, { error: 'storage unavailable' });
  }
}
