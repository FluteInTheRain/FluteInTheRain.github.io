import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleProgress, type Env, type KV } from './progress-api.ts';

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
const mkEnv = (kv: KV | undefined): Env => ({
  PROGRESS: kv, SYNC_SECRET: 's3cret', ALLOWED_ORIGINS: `${ORIGIN},http://localhost:4321`,
});
const call = (env: Env, method: string, url: string, o: { secret?: string; origin?: string; body?: unknown; raw?: string; auth?: string } = {}) => {
  const headers: Record<string, string> = {};
  if (o.auth !== undefined) headers.Authorization = o.auth;
  else if (o.secret !== undefined) headers.Authorization = `Bearer ${o.secret}`;
  if (o.origin) headers.Origin = o.origin;
  return handleProgress(
    new Request(`https://w.test${url}`, { method, headers, body: o.raw ?? (o.body === undefined ? undefined : JSON.stringify(o.body)) }),
    env,
  );
};
const E = (chosen: string[], at: number) => ({ chosen, at });

test('401 without a secret', async () => {
  assert.equal((await call(mkEnv(memKV()), 'GET', '/api/progress')).status, 401);
});
test('401 with a wrong secret and KV is untouched', async () => {
  const kv = memKV();
  const res = await call(mkEnv(kv), 'PUT', '/api/progress?post=p', { secret: 'nope', body: { q1: E(['a'], 1) } });
  assert.equal(res.status, 401);
  assert.equal(kv.data.size, 0);
});
test('empty bearer does not match an unset secret', async () => {
  const kv = memKV();
  const res = await call({ PROGRESS: kv, ALLOWED_ORIGINS: ORIGIN }, 'GET', '/api/progress', { auth: 'Bearer ' });
  assert.equal(res.status, 503);
  assert.equal(kv.data.size, 0);
});
test('503 when PROGRESS is missing', async () => {
  assert.equal((await call(mkEnv(undefined), 'GET', '/api/progress', { secret: 's3cret' })).status, 503);
});
test('GET returns every slug', async () => {
  const kv = memKV();
  kv.data.set('p:post-a', JSON.stringify({ q1: E(['a'], 1) }));
  kv.data.set('p:post-b', JSON.stringify({ q2: E(['b'], 2) }));
  const res = await call(mkEnv(kv), 'GET', '/api/progress', { secret: 's3cret' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { 'post-a': { q1: E(['a'], 1) }, 'post-b': { q2: E(['b'], 2) } });
});
test('PUT merges, later at wins, and returns the merged map', async () => {
  const kv = memKV();
  kv.data.set('p:post-a', JSON.stringify({ q1: E(['a'], 5), q2: E(['b'], 1) }));
  const res = await call(mkEnv(kv), 'PUT', '/api/progress?post=post-a', { secret: 's3cret', body: { q1: E(['z'], 3), q2: E(['c'], 9) } });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { q1: E(['a'], 5), q2: E(['c'], 9) });
  assert.deepEqual(JSON.parse(kv.data.get('p:post-a')!), { q1: E(['a'], 5), q2: E(['c'], 9) });
});
test('PUT stores a cleared entry chosen [] with a newer at', async () => {
  const kv = memKV();
  kv.data.set('p:post-a', JSON.stringify({ q1: E(['a'], 1) }));
  await call(mkEnv(kv), 'PUT', '/api/progress?post=post-a', { secret: 's3cret', body: { q1: E([], 2) } });
  assert.deepEqual(JSON.parse(kv.data.get('p:post-a')!), { q1: E([], 2) });
});
test('PUT rejects a bad slug with 400', async () => {
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress?post=Bad_Slug', { secret: 's3cret', body: {} })).status, 400);
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress', { secret: 's3cret', body: {} })).status, 400);
});
test('PUT rejects a bad shape with 400', async () => {
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress?post=p', { secret: 's3cret', body: { q1: { chosen: 'a', at: 1 } } })).status, 400);
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress?post=p', { secret: 's3cret', raw: '{not json' })).status, 400);
});
test('PUT rejects an oversize body with 413', async () => {
  assert.equal((await call(mkEnv(memKV()), 'PUT', '/api/progress?post=p', { secret: 's3cret', raw: ' '.repeat(70_000) })).status, 413);
});
test('a KV failure gives 503', async () => {
  const kv = memKV();
  kv.get = async () => { throw new Error('kv down'); };
  assert.equal((await call(mkEnv(kv), 'PUT', '/api/progress?post=p', { secret: 's3cret', body: { q1: E(['a'], 1) } })).status, 503);
});
test('404 for another path and 405 for another method', async () => {
  assert.equal((await call(mkEnv(memKV()), 'GET', '/other', { secret: 's3cret' })).status, 404);
  assert.equal((await call(mkEnv(memKV()), 'DELETE', '/api/progress', { secret: 's3cret' })).status, 405);
});
test('CORS: an allowed origin gets Allow-Origin and Vary', async () => {
  const res = await call(mkEnv(memKV()), 'GET', '/api/progress', { secret: 's3cret', origin: ORIGIN });
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.match(res.headers.get('Vary') ?? '', /Origin/);
});
test('CORS: another origin gets no CORS headers', async () => {
  const res = await call(mkEnv(memKV()), 'GET', '/api/progress', { secret: 's3cret', origin: 'https://evil.example' });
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
