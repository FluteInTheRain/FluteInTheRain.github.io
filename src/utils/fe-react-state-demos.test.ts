import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cacheStep, cacheTicking, GC_SECONDS, initialCache, isStale, windowRange, type CacheEvent, type CacheState } from './fe-react-state-demos.ts';

const run = (s: CacheState, ...events: CacheEvent[]) => events.reduce(cacheStep, s);
const tick: CacheEvent = { type: 'tick' };
const header: CacheEvent = { type: 'toggle', who: 'header' };
const page: CacheEvent = { type: 'toggle', who: 'page' };

test('two components mounting together share one request', () => {
  const s = run(initialCache(0), header, page, tick, tick);
  assert.equal(s.requests, 1);
  assert.equal(s.data, 12);
});

test('staleTime decides whether a new user or a focus refetches', () => {
  const stale = run(initialCache(0), header, tick, tick, page);
  assert.equal(stale.requests, 2);
  assert.equal(stale.data, 12, 'old data stays on screen while refetching');
  const fresh = run(initialCache(10), header, tick, tick, page, { type: 'focus' });
  assert.equal(fresh.requests, 1);
});

test('invalidate refetches even when the data is fresh', () => {
  const s = run(initialCache(10), header, tick, tick, { type: 'server' }, { type: 'invalidate' });
  assert.equal(isStale(s), true);
  assert.equal(run(s, tick, tick).data, 13);
});

test('an unused entry is removed after gcTime, and the timer then stops', () => {
  let s = run(initialCache(0), header, tick, tick, header);
  for (let i = 0; i < GC_SECONDS - 1; i++) s = cacheStep(s, tick);
  assert.equal(s.cached, true);
  s = cacheStep(s, tick);
  assert.equal(s.cached, false);
  assert.equal(cacheTicking(s), false);
});

test('a windowed list renders only rows near the view and stays inside the list', () => {
  assert.deepEqual(windowRange(0, 30, 180, 1000, 2), { start: 0, end: 8 });
  assert.deepEqual(windowRange(3015, 30, 180, 1000, 2), { start: 98, end: 109 });
  assert.deepEqual(windowRange(29820, 30, 180, 1000, 2), { start: 992, end: 1000 });
});
