// Models behind the two demos in arch-monolith-or-distributed (SwaChangeRippleDemo, SwaTailLatencyDemo).
// The post's prose quotes these results (touched-box counts, the 5-call and 1-vs-8-call numbers at a 500 ms
// timeout), so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CUTS,
  CHANGES,
  ripple,
  cheaperCut,
  percentile,
  simulatePages,
  sampleSingleCalls,
  histogram,
  callLatency,
  type ChangeId,
  type CutId,
} from '../components/demos/swa-distributed-model.ts';

const counts = (cut: CutId, change: ChangeId) => {
  const r = ripple(cut, change);
  return [r.boxes.length, r.teams.length];
};

test('ripple: expected boxes and teams per cut and change', () => {
  assert.deepEqual(counts('domain', 'discount'), [2, 2]);
  assert.deepEqual(counts('technical', 'discount'), [3, 2]);
  assert.deepEqual(counts('domain', 'payment'), [1, 1]);
  assert.deepEqual(counts('technical', 'payment'), [3, 3]);
  assert.deepEqual(counts('domain', 'database'), [5, 5]);
  assert.deepEqual(counts('technical', 'database'), [1, 1]);
  assert.deepEqual(counts('domain', 'delivery-fee'), [1, 1]);
  assert.deepEqual(counts('technical', 'delivery-fee'), [3, 2]);
});

test('ripple: the database change is cheaper in the technical cut, the others in the domain cut', () => {
  assert.equal(cheaperCut('database'), 'technical');
  for (const c of ['discount', 'payment', 'delivery-fee'] as const) assert.equal(cheaperCut(c), 'domain');
});

test('ripple: every touched box exists in its cut, is deterministic, and teams own boxes', () => {
  for (const cut of ['domain', 'technical'] as const) {
    const ids = new Set(CUTS[cut].boxes.map((b) => b.id));
    const teams = new Set(CUTS[cut].teams.map((t) => t.id));
    for (const b of CUTS[cut].boxes) assert.ok(teams.has(b.team), `${cut}/${b.id} has an unknown team`);
    for (const ch of CHANGES) {
      const a = ripple(cut, ch.id);
      assert.deepEqual(a, ripple(cut, ch.id));
      assert.ok(a.boxes.length >= 1);
      for (const b of a.boxes) assert.ok(ids.has(b));
    }
  }
});

test('percentile: exact values on known arrays (nearest rank)', () => {
  const hundred = Array.from({ length: 100 }, (_, i) => i + 1);
  assert.equal(percentile(hundred, 50), 50);
  assert.equal(percentile(hundred, 95), 95);
  assert.equal(percentile(hundred, 99), 99);
  assert.equal(percentile(hundred, 100), 100);
  const ten = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  assert.equal(percentile(ten, 50), 5);
  assert.equal(percentile(ten, 95), 10);
  assert.equal(percentile([7], 99), 7);
  assert.throws(() => percentile([], 50), RangeError);
  assert.throws(() => percentile(ten, 0), RangeError);
});

test('simulate: the same seed gives the same result, another seed does not', () => {
  const a = simulatePages(5, 500, 7);
  const b = simulatePages(5, 500, 7);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.times, simulatePages(5, 500, 8).times);
});

test('simulate: the numbers the post quotes (5 calls, and 1 versus 8 calls, at 500 ms)', () => {
  const five = simulatePages(5, 500);
  assert.equal(Math.round(five.avg), 79);
  assert.equal(Math.round(five.p95), 240);
  assert.equal(Math.round(five.p99), 414);
  const one = simulatePages(1, 500);
  const eight = simulatePages(8, 500);
  assert.equal(Math.round(one.avg), 61);
  assert.equal(Math.round(eight.avg), 90);
  assert.equal(Math.round(one.p95), 65);
  assert.equal(Math.round(eight.p95), 348);
  assert.equal(five.timeoutShare, 0);
});

test('simulate: more calls per page never lowers any percentile or the average, for a fixed seed', () => {
  for (const t of [100, 250, 500, 1000]) {
    for (let n = 1; n < 8; n++) {
      const a = simulatePages(n, t);
      const b = simulatePages(n + 1, t);
      assert.ok(b.p50 >= a.p50 && b.p95 >= a.p95 && b.p99 >= a.p99 && b.avg >= a.avg, `n=${n} t=${t}`);
      assert.ok(b.timeoutShare >= a.timeoutShare);
    }
  }
});

test('simulate: more calls push the 95th percentile up by a bigger factor than the average', () => {
  const one = simulatePages(1, 500);
  const eight = simulatePages(8, 500);
  assert.ok(eight.p95 / one.p95 > eight.avg / one.avg);
});

test('simulate: rejects a timeout of zero or less, or a bad call count', () => {
  assert.throws(() => simulatePages(3, 0), RangeError);
  assert.throws(() => simulatePages(3, -5), RangeError);
  assert.throws(() => simulatePages(3, Number.NaN), RangeError);
  assert.throws(() => simulatePages(0, 500), RangeError);
  assert.throws(() => simulatePages(9, 500), RangeError);
  assert.throws(() => simulatePages(2.5, 500), RangeError);
});

test('simulate: share of timeouts stays between 0 and 1, and a page time never exceeds the timeout plus the page work', () => {
  for (const n of [1, 4, 8]) {
    for (const t of [100, 250, 500, 1000]) {
      const r = simulatePages(n, t);
      assert.ok(r.timeoutShare >= 0 && r.timeoutShare <= 1);
      assert.ok(r.times[r.times.length - 1] <= 30 + t);
    }
  }
});

test('figure data: 100 single calls with seed 3 have two slow ones and the quoted summary', () => {
  const s = sampleSingleCalls(100, 3);
  assert.equal(s.length, 100);
  assert.equal(s.filter((x) => x > 100).length, 2);
  assert.equal(Math.round(s.reduce((a, b) => a + b, 0) / 100), 33);
  assert.equal(Math.round(percentile(s, 95)), 34);
  assert.equal(Math.round(percentile(s, 99)), 219);
  assert.ok(callLatency(3, 0, 0) === callLatency(3, 0, 0));
});

test('histogram: counts add up and the last bin collects the rest', () => {
  const h = histogram([5, 15, 25, 999], 10, 30);
  assert.deepEqual(h, [1, 1, 2]);
});

test('simulate: the timeout shares the post quotes for 8 calls', () => {
  assert.equal((simulatePages(8, 100).timeoutShare * 100).toFixed(1), '9.2');
  assert.equal((simulatePages(8, 250).timeoutShare * 100).toFixed(1), '6.7');
});
