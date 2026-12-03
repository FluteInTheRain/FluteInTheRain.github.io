import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchAll, pushEntries, createPushQueue, loadTimes, saveTimes, type Api } from './progress-client.ts';

const api: Api = { base: 'https://w.test', secret: 'sek' };
const res = (body: string, init: { status?: number; type?: string } = {}) =>
  new Response(body, { status: init.status ?? 200, headers: { 'Content-Type': init.type ?? 'application/json' } });
const fakeFetch = (r: Response | Error) => (async () => { if (r instanceof Error) throw r; return r; }) as unknown as typeof fetch;

test('fetchAll returns null when fetch throws', async () => {
  assert.equal(await fetchAll(api, fakeFetch(new TypeError('network'))), null);
});
test('fetchAll returns null for an HTML page with status 200', async () => {
  assert.equal(await fetchAll(api, fakeFetch(res('<html></html>', { type: 'text/html' }))), null);
});
test('fetchAll returns null when a post has a bad shape', async () => {
  assert.equal(await fetchAll(api, fakeFetch(res(JSON.stringify({ p: { q1: { chosen: 'a', at: 1 } } })))), null);
});
test('fetchAll returns the parsed map on a good response', async () => {
  const body = { p: { q1: { chosen: ['a'], at: 3 } } };
  assert.deepEqual(await fetchAll(api, fakeFetch(res(JSON.stringify(body)))), body);
});
test('fetchAll sends the bearer header and omits credentials', async () => {
  let seen: { url: string; init?: RequestInit } | null = null;
  const f = (async (url: string, init?: RequestInit) => { seen = { url, init }; return res('{}'); }) as unknown as typeof fetch;
  await fetchAll(api, f);
  assert.equal(seen!.url, 'https://w.test/api/progress');
  assert.equal((seen!.init?.headers as Record<string, string>).Authorization, 'Bearer sek');
  assert.equal(seen!.init?.credentials, 'omit');
});
test('fetchAll with a post asks for ?post=<slug>', async () => {
  let seen = '';
  const f = (async (url: string) => { seen = url; return res('{}'); }) as unknown as typeof fetch;
  await fetchAll(api, f, 'my post');
  assert.equal(seen, 'https://w.test/api/progress?post=my%20post');
});
test('a 401 calls onUnauthorized and returns null', async () => {
  let called = 0;
  const out = await fetchAll({ ...api, onUnauthorized: () => { called++; } }, fakeFetch(res('{}', { status: 401 })));
  assert.equal(out, null);
  assert.equal(called, 1);
});
test('a 500 does not call onUnauthorized', async () => {
  let called = 0;
  await fetchAll({ ...api, onUnauthorized: () => { called++; } }, fakeFetch(res('{}', { status: 500 })));
  assert.equal(called, 0);
});
test('pushEntries sends a PUT with the entries and returns the merged result', async () => {
  let seen: { url: string; init?: RequestInit } | null = null;
  const merged = { q1: { chosen: ['a'], at: 3 }, q2: { chosen: [], at: 4 } };
  const f = (async (url: string, init?: RequestInit) => { seen = { url, init }; return res(JSON.stringify(merged)); }) as unknown as typeof fetch;
  const out = await pushEntries(api, 'my-post', { q1: { chosen: ['a'], at: 3 } }, f);
  assert.deepEqual(out, merged);
  assert.equal(seen!.url, 'https://w.test/api/progress?post=my-post');
  assert.equal(seen!.init?.method, 'PUT');
  assert.equal((seen!.init?.headers as Record<string, string>).Authorization, 'Bearer sek');
  assert.deepEqual(JSON.parse(String(seen!.init?.body)), { q1: { chosen: ['a'], at: 3 } });
});
test('pushEntries returns null on failure and never throws', async () => {
  assert.equal(await pushEntries(api, 'p', {}, fakeFetch(new TypeError('x'))), null);
  assert.equal(await pushEntries(api, 'p', {}, fakeFetch(res('oops', { status: 500 }))), null);
});
test('loadTimes ignores corrupt JSON and non-number values', () => {
  const store = (v: string | null) => ({ getItem: () => v, setItem: () => {} });
  assert.deepEqual(loadTimes(store('{nope'), 'k'), {});
  assert.deepEqual(loadTimes(store('[1,2]'), 'k'), {});
  assert.deepEqual(loadTimes(store(JSON.stringify({ a: 5, b: 'x', c: null })), 'k'), { a: 5 });
  assert.deepEqual(loadTimes(null, 'k'), {});
});
test('saveTimes writes JSON and swallows storage errors', () => {
  let saved = '';
  saveTimes({ getItem: () => null, setItem: (_k, v) => { saved = v; } }, 'k', { a: 1 });
  assert.equal(saved, '{"a":1}');
  assert.doesNotThrow(() => saveTimes({ getItem: () => null, setItem: () => { throw new Error('full'); } }, 'k', { a: 1 }));
});
test('push queue runs PUTs one after another, never two at once', async () => {
  const log: string[] = [];
  let release!: () => void;
  const gate = new Promise<void>((r) => { release = r; });
  let calls = 0;
  const f = (async (_url: string, init?: RequestInit) => {
    const n = ++calls;
    log.push(`start ${n}`);
    if (n === 1) await gate;
    log.push(`end ${n}`);
    return res(String(init?.body));
  }) as unknown as typeof fetch;
  const push = createPushQueue(api, 'p', f, 0);
  const a = push({ q1: { chosen: ['a'], at: 1 } });
  const b = push({ q2: { chosen: ['b'], at: 2 } });
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(log, ['start 1']);
  release();
  const [ra, rb] = await Promise.all([a, b]);
  assert.deepEqual(log, ['start 1', 'end 1', 'start 2', 'end 2']);
  assert.deepEqual(ra, { q1: { chosen: ['a'], at: 1 } });
  assert.deepEqual(rb, { q2: { chosen: ['b'], at: 2 } });
});
test('a failed PUT is carried into the next one so no answer is lost', async () => {
  const bodies: unknown[] = [];
  let n = 0;
  const f = (async (_u: string, init?: RequestInit) => { bodies.push(JSON.parse(String(init?.body))); if (++n === 1) throw new TypeError('x'); return res(String(init?.body)); }) as unknown as typeof fetch;
  const push = createPushQueue(api, 'p', f, 0);
  assert.equal(await push({ q1: { chosen: ['a'], at: 1 } }), null);
  const second = await push({ q2: { chosen: ['b'], at: 2 } });
  assert.deepEqual(second, { q1: { chosen: ['a'], at: 1 }, q2: { chosen: ['b'], at: 2 } });
  assert.deepEqual(bodies[1], second);
});
test('after a success nothing is carried: the next PUT holds only its own entries', async () => {
  const bodies: unknown[] = [];
  const f = (async (_u: string, init?: RequestInit) => { bodies.push(JSON.parse(String(init?.body))); return res(String(init?.body)); }) as unknown as typeof fetch;
  const push = createPushQueue(api, 'p', f, 0);
  await push({ q1: { chosen: ['a'], at: 1 } });
  await push({ q2: { chosen: ['b'], at: 2 } });
  assert.deepEqual(bodies, [{ q1: { chosen: ['a'], at: 1 } }, { q2: { chosen: ['b'], at: 2 } }]);
});
test('a carried older entry never overrides a newer one for the same question', async () => {
  let n = 0;
  const bodies: unknown[] = [];
  const f = (async (_u: string, init?: RequestInit) => { bodies.push(JSON.parse(String(init?.body))); if (++n === 1) throw new TypeError('x'); return res(String(init?.body)); }) as unknown as typeof fetch;
  const push = createPushQueue(api, 'p', f, 0);
  await push({ q1: { chosen: ['a'], at: 1 } });
  await push({ q1: { chosen: [], at: 5 } });
  assert.deepEqual(bodies[1], { q1: { chosen: [], at: 5 } });
});
test('PUTs are spaced at least gapMs apart (KV allows one write per second per key)', async () => {
  const starts: number[] = [];
  const f = (async (_u: string, init?: RequestInit) => { starts.push(Date.now()); return res(String(init?.body)); }) as unknown as typeof fetch;
  const push = createPushQueue(api, 'p', f, 120);
  await Promise.all([push({ q1: { chosen: ['a'], at: 1 } }), push({ q2: { chosen: ['b'], at: 2 } })]);
  assert.ok(starts[1] - starts[0] >= 110, `gap was ${starts[1] - starts[0]}ms`);
});
