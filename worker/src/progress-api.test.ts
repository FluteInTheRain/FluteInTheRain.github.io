import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleProgress, MAX_POSTS_PER_KEY, type Env, type KV } from './progress-api.ts';
import { storeId } from './auth.ts';

function memKV(): KV & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    get: async (k) => data.get(k) ?? null,
    put: async (k, v) => { data.set(k, v); },
    list: async ({ prefix }) => ({ keys: [...data.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }),
  };
}

const ORIGIN = 'https://fluteintherain.github.io';
const KEY_A = 'a'.repeat(64);
const KEY_B = 'b'.repeat(64);
const mkEnv = (kv: KV | undefined): Env => ({ PROGRESS: kv, ALLOWED_ORIGINS: `${ORIGIN},http://localhost:4321` });
const call = (env: Env, method: string, url: string, o: { key?: string; origin?: string; body?: unknown; raw?: string; auth?: string } = {}) => {
  const headers: Record<string, string> = {};
  if (o.auth !== undefined) headers.Authorization = o.auth;
  else if (o.key !== undefined) headers.Authorization = `Bearer ${o.key}`;
  if (o.origin) headers.Origin = o.origin;
  return handleProgress(
    new Request(`https://w.test${url}`, { method, headers, body: o.raw ?? (o.body === undefined ? undefined : JSON.stringify(o.body)) }),
    env,
  );
};
const E = (chosen: string[], at: number) => ({ chosen, at });
const kvKey = async (key: string, slug: string) => `k:${await storeId(key)}:${slug}`;

test('401 without a key', async () => {
  assert.equal((await call(mkEnv(memKV()), 'GET', '/api/progress')).status, 401);
});
test('401 for a key with a bad format and KV is untouched', async () => {
  const kv = memKV();
  let touched = 0;
  const spy: KV = { get: async (k) => { touched++; return kv.get(k); }, put: async (k, v) => { touched++; return kv.put(k, v); }, list: async (o) => { touched++; return kv.list(o); } };
  for (const bad of ['short', 'A'.repeat(64), 'g'.repeat(64), 'a'.repeat(65), 'a'.repeat(63)]) {
    assert.equal((await call(mkEnv(spy), 'PUT', '/api/progress?post=p', { key: bad, body: { q1: E(['a'], 1) } })).status, 401, bad);
  }
  assert.equal((await call(mkEnv(spy), 'GET', '/api/progress', { auth: 'Bearer ' })).status, 401);
  assert.equal(touched, 0);
});
test('503 when PROGRESS is missing', async () => {
  assert.equal((await call(mkEnv(undefined), 'GET', '/api/progress', { key: KEY_A })).status, 503);
});
test('a never-used key reads as {}', async () => {
  const res = await call(mkEnv(memKV()), 'GET', '/api/progress', { key: KEY_A });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {});
});
test('GET returns every post of the key', async () => {
  const kv = memKV();
  kv.data.set(await kvKey(KEY_A, 'post-a'), JSON.stringify({ q1: E(['a'], 1) }));
  kv.data.set(await kvKey(KEY_A, 'post-b'), JSON.stringify({ q2: E(['b'], 2) }));
  const res = await call(mkEnv(kv), 'GET', '/api/progress', { key: KEY_A });
  assert.deepEqual(await res.json(), { 'post-a': { q1: E(['a'], 1) }, 'post-b': { q2: E(['b'], 2) } });
});
test('two keys never see each other\'s progress', async () => {
  const kv = memKV();
  await call(mkEnv(kv), 'PUT', '/api/progress?post=post-a', { key: KEY_A, body: { q1: E(['a'], 1) } });
  await call(mkEnv(kv), 'PUT', '/api/progress?post=post-a', { key: KEY_B, body: { q1: E(['z'], 2) } });
  assert.deepEqual(await (await call(mkEnv(kv), 'GET', '/api/progress', { key: KEY_A })).json(), { 'post-a': { q1: E(['a'], 1) } });
  assert.deepEqual(await (await call(mkEnv(kv), 'GET', '/api/progress', { key: KEY_B })).json(), { 'post-a': { q1: E(['z'], 2) } });
});
test('the raw key never appears in any KV key', async () => {
  const kv = memKV();
  await call(mkEnv(kv), 'PUT', '/api/progress?post=post-a', { key: KEY_A, body: { q1: E(['a'], 1) } });
  for (const k of kv.data.keys()) {
    assert.ok(k.startsWith('k:'));
    assert.ok(!k.includes(KEY_A));
  }
});
test('GET ?post returns only that post and does not call list', async () => {
  const kv = memKV();
  kv.data.set(await kvKey(KEY_A, 'post-a'), JSON.stringify({ q1: E(['a'], 1) }));
  kv.data.set(await kvKey(KEY_A, 'post-b'), JSON.stringify({ q2: E(['b'], 2) }));
  let lists = 0;
  const spy: KV = { get: kv.get, put: kv.put, list: async (o) => { lists++; return kv.list(o); } };
  const res = await call(mkEnv(spy), 'GET', '/api/progress?post=post-a', { key: KEY_A });
  assert.deepEqual(await res.json(), { 'post-a': { q1: E(['a'], 1) } });
  assert.equal(lists, 0);
  assert.deepEqual(await (await call(mkEnv(spy), 'GET', '/api/progress?post=nothing-yet', { key: KEY_A })).json(), {});
});
test('GET ?post with a bad slug is 400', async () => {
  assert.equal((await call(mkEnv(memKV()), 'GET', '/api/progress?post=Bad_Slug', { key: KEY_A })).status, 400);
});
test('PUT merges, later at wins, and returns the merged map', async () => {
  const kv = memKV();
  kv.data.set(await kvKey(KEY_A, 'post-a'), JSON.stringify({ q1: E(['a'], 5), q2: E(['b'], 1) }));
  const res = await call(mkEnv(kv), 'PUT', '/api/progress?post=post-a', { key: KEY_A, body: { q1: E(['z'], 3), q2: E(['c'], 9) } });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { q1: E(['a'], 5), q2: E(['c'], 9) });
});
test('PUT stores a cleared entry chosen [] with a newer at', async () => {
  const kv = memKV();
  kv.data.set(await kvKey(KEY_A, 'post-a'), JSON.stringify({ q1: E(['a'], 1) }));
  await call(mkEnv(kv), 'PUT', '/api/progress?post=post-a', { key: KEY_A, body: { q1: E([], 2) } });
  assert.deepEqual(JSON.parse(kv.data.get(await kvKey(KEY_A, 'post-a'))!), { q1: E([], 2) });
});
test('PUT rejects a bad slug with 400', async () => {
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress?post=Bad_Slug', { key: KEY_A, body: {} })).status, 400);
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress', { key: KEY_A, body: {} })).status, 400);
});
test('PUT rejects a bad shape with 400', async () => {
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress?post=p', { key: KEY_A, body: { q1: { chosen: 'a', at: 1 } } })).status, 400);
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress?post=p', { key: KEY_A, raw: '{not json' })).status, 400);
});
test('PUT rejects an oversize body with 413', async () => {
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress?post=p', { key: KEY_A, raw: ' '.repeat(70_000) })).status, 413);
});
test('PUT stops adding new posts at MAX_POSTS_PER_KEY but still updates an existing post', async () => {
  const kv = memKV();
  const id = await storeId(KEY_A);
  for (let i = 0; i < MAX_POSTS_PER_KEY; i++) kv.data.set(`k:${id}:post-${i}`, JSON.stringify({ q1: E(['a'], 1) }));
  assert.equal((await call(mkEnv(kv), 'PUT', '/api/progress?post=brand-new', { key: KEY_A, body: { q1: E(['a'], 1) } })).status, 400);
  assert.equal((await call(mkEnv(kv), 'PUT', '/api/progress?post=post-0', { key: KEY_A, body: { q1: E(['b'], 9) } })).status, 200);
  assert.equal((await call(mkEnv(kv), 'PUT', '/api/progress?post=brand-new', { key: KEY_B, body: { q1: E(['a'], 1) } })).status, 200);
});
test('a KV failure gives 503', async () => {
  const kv = memKV();
  kv.get = async () => { throw new Error('kv down'); };
  assert.equal((await call(mkEnv(kv), 'PUT', '/api/progress?post=p', { key: KEY_A, body: { q1: E(['a'], 1) } })).status, 503);
});
test('404 for another path and 405 for another method', async () => {
  assert.equal((await call(mkEnv(memKV()), 'GET', '/other', { key: KEY_A })).status, 404);
  assert.equal((await call(mkEnv(memKV()), 'DELETE', '/api/progress', { key: KEY_A })).status, 405);
});
test('CORS: an allowed origin gets Allow-Origin and Vary', async () => {
  const res = await call(mkEnv(memKV()), 'GET', '/api/progress', { key: KEY_A, origin: ORIGIN });
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.match(res.headers.get('Vary') ?? '', /Origin/);
});
test('CORS: another origin gets no CORS headers', async () => {
  const res = await call(mkEnv(memKV()), 'GET', '/api/progress', { key: KEY_A, origin: 'https://evil.example' });
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
});
test('OPTIONS from an allowed origin is 204 with methods and headers', async () => {
  const res = await call(mkEnv(memKV()), 'OPTIONS', '/api/progress', { origin: ORIGIN });
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('Access-Control-Allow-Methods'), 'GET, PUT, OPTIONS');
  assert.equal(res.headers.get('Access-Control-Allow-Headers'), 'Authorization, Content-Type');
});
test('OPTIONS from another origin is 403 with no CORS headers', async () => {
  const res = await call(mkEnv(memKV()), 'OPTIONS', '/api/progress', { origin: 'https://evil.example' });
  assert.equal(res.status, 403);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
});
test('an unauthorised response still carries CORS for an allowed origin', async () => {
  const res = await call(mkEnv(memKV()), 'GET', '/api/progress', { origin: ORIGIN });
  assert.equal(res.status, 401);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), ORIGIN);
});
