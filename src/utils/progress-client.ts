// Browser side of the progress sync: answer times in a sidecar key, and fetch wrappers for the progress Worker.
// Every function here fails soft: a network error, a wrong secret or a bad body gives null, never an exception,
// so the quiz keeps working from localStorage.

import { sanitizePostProgress, type PostProgress } from './progress-sync.ts';
import type { Store } from './quiz.ts';

export type Api = { base: string; secret: string; onUnauthorized?: () => void };

export function loadTimes(store: Store | null, key: string): Record<string, number> {
  try {
    const raw = store?.getItem(key);
    if (!raw) return {};
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(data)) if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    return out;
  } catch {
    return {};
  }
}

export function saveTimes(store: Store | null, key: string, t: Record<string, number>): void {
  try {
    store?.setItem(key, JSON.stringify(t));
  } catch {
    // storage blocked or full: sync still works from the answers themselves
  }
}

async function request(api: Api, path: string, init: RequestInit, f: typeof fetch): Promise<unknown | null> {
  const res = await f(`${api.base}${path}`, {
    ...init,
    credentials: 'omit',
    headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${api.secret}` },
  });
  if (res.status === 401) { api.onUnauthorized?.(); return null; }
  if (!res.ok) return null;
  if (!(res.headers.get('Content-Type') ?? '').includes('application/json')) return null;
  return res.json();
}

/** every post's progress, or null when the server cannot be used */
export async function fetchAll(api: Api, f: typeof fetch = fetch): Promise<Record<string, PostProgress> | null> {
  try {
    const data = await request(api, '/api/progress', {}, f);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    const out: Record<string, PostProgress> = {};
    for (const [slug, p] of Object.entries(data)) {
      const clean = sanitizePostProgress(p);
      if (!clean) return null;
      out[slug] = clean;
    }
    return out;
  } catch {
    return null;
  }
}

/** send changed entries of one post; returns the merged progress the server now holds, or null on any failure */
export async function pushEntries(api: Api, slug: string, entries: PostProgress, f: typeof fetch = fetch): Promise<PostProgress | null> {
  try {
    const data = await request(api, `/api/progress?post=${encodeURIComponent(slug)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entries),
    }, f);
    return sanitizePostProgress(data);
  } catch {
    return null;
  }
}

/**
 * PUTs for one post, one at a time. Two writes in flight would each read the same stored copy on the server
 * and the second would drop the first's entries; the queue also keeps KV under its one-write-per-second-per-key limit.
 */
export function createPushQueue(api: Api, slug: string, f: typeof fetch = fetch): (entries: PostProgress) => Promise<PostProgress | null> {
  let tail: Promise<unknown> = Promise.resolve();
  return (entries) => {
    const run = tail.then(() => pushEntries(api, slug, entries, f));
    tail = run;
    return run;
  };
}
