// Models behind the two demos in arch-fitness-functions-governance
// (SwaFitnessRulesDemo, SwaFitnessClosingMinuteDemo). The post's prose describes what these
// return, so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_EDGES,
  IMPORTS,
  IMPORT_IDS,
  edgesFor,
  findCycles,
  violations,
  checkRules,
  freeze,
  ratchet,
  INSTANCES,
  PER_INSTANCE,
  bidsPerSecond,
  closingMinute,
  promiseBroken,
  alertFires,
  PROMISE_MS,
} from '../components/demos/swa-fitness-model.ts';

// ------------------------------------------------------------------ demo 1: structure rules

test('rules: today\'s codebase passes every rule', () => {
  const r = checkRules(BASE_EDGES, null);
  assert.equal(r.buildPasses, true);
  assert.deepEqual(r.results.map((x) => x.status), ['pass', 'pass', 'pass']);
  assert.deepEqual(violations(BASE_EDGES), []);
});

test('rules: there are four auto-import prompts, and one of them is harmless', () => {
  assert.equal(IMPORT_IDS.length, 4);
  const harmless = IMPORT_IDS.filter((id) => violations(edgesFor([id])).length === 0);
  assert.deepEqual(harmless, ['video-overlay']);
});

test('rules: findCycles returns each tangle once, members sorted', () => {
  assert.deepEqual(findCycles(BASE_EDGES), []);
  assert.deepEqual(findCycles(edgesFor(['payment-receipt'])), [['AuctionSession', 'Payment']]);
  assert.deepEqual(findCycles(edgesFor(['payment-receipt', 'tracker-closed'])), [['AuctionSession', 'BidTracker', 'Payment']]);
});

test('rules: Payment calling back breaks two rules at once', () => {
  const v = violations(edgesFor(['payment-receipt']));
  assert.deepEqual(v.map((x) => x.rule).sort(), ['no-cycles', 'payment-no-callback']);
});

test('rules: a streamer importing BidCapture breaks only the read-only rule', () => {
  const v = violations(edgesFor(['streamer-echo']));
  assert.deepEqual(v.map((x) => x.rule), ['streamers-read-only']);
  assert.deepEqual(v[0].comps, ['BidStreamer', 'BidCapture']);
});

test('rules: BidTracker asking AuctionSession makes a cycle', () => {
  const v = violations(edgesFor(['tracker-closed']));
  assert.deepEqual(v.map((x) => x.rule), ['no-cycles']);
});

test('rules: any violation fails the build when nothing is frozen', () => {
  const r = checkRules(edgesFor(['streamer-echo']), null);
  assert.equal(r.buildPasses, false);
  assert.equal(r.results.find((x) => x.rule === 'streamers-read-only')!.status, 'fail');
});

test('freeze: frozen violations are reported as known and do not fail the build', () => {
  const edges = edgesFor(['streamer-echo']);
  const base = freeze(edges);
  assert.equal(base.length, 1);
  const r = checkRules(edges, base);
  assert.equal(r.buildPasses, true);
  const res = r.results.find((x) => x.rule === 'streamers-read-only')!;
  assert.equal(res.status, 'frozen');
  assert.equal(res.known.length, 1);
  assert.equal(res.fresh.length, 0);
});

test('freeze: a new violation after freezing still fails', () => {
  const base = freeze(edgesFor(['streamer-echo']));
  const r = checkRules(edgesFor(['streamer-echo', 'payment-receipt']), base);
  assert.equal(r.buildPasses, false);
  assert.equal(r.results.find((x) => x.rule === 'streamers-read-only')!.status, 'frozen');
  assert.equal(r.results.find((x) => x.rule === 'no-cycles')!.status, 'fail');
});

test('freeze: a frozen cycle that grows counts as a new violation', () => {
  const base = freeze(edgesFor(['payment-receipt']));
  const r = checkRules(edgesFor(['payment-receipt', 'tracker-closed']), base);
  assert.equal(r.results.find((x) => x.rule === 'no-cycles')!.status, 'fail');
});

test('ratchet: fixing a frozen violation removes it from the baseline for good', () => {
  const base = freeze(edgesFor(['streamer-echo']));
  const after = ratchet(base, BASE_EDGES);
  assert.deepEqual(after, []);
  // bring it back: it is new again, so the build fails
  const r = checkRules(edgesFor(['streamer-echo']), after);
  assert.equal(r.buildPasses, false);
});

test('ratchet: a violation still present stays in the baseline', () => {
  const base = freeze(edgesFor(['streamer-echo', 'tracker-closed']));
  assert.equal(base.length, 2);
  assert.equal(ratchet(base, edgesFor(['streamer-echo'])).length, 1);
});

test('imports: every prompt adds exactly one edge not already in the codebase', () => {
  for (const id of IMPORT_IDS) {
    const e = IMPORTS[id];
    assert.ok(!BASE_EDGES.some((b) => b.from === e.from && b.to === e.to), id);
    assert.equal(edgesFor([id]).length, BASE_EDGES.length + 1);
  }
});

// ------------------------------------------------------------------ demo 2: the closing minute

test('closing: capacity is 4 instances of 100 bids a second', () => {
  assert.equal(INSTANCES, 4);
  assert.equal(PER_INSTANCE, 100);
});

test('closing: bids pile up toward the last second', () => {
  const r = Array.from({ length: 60 }, (_, t) => bidsPerSecond(3000, t));
  for (let t = 1; t < 60; t++) assert.ok(r[t] >= r[t - 1]);
  assert.ok(r[59] > 10 * r[0]);
  assert.equal(Math.round(r[59]), 255);
});

test('closing: p99 is above the average every second, and max above p99 once 100+ bids arrive', () => {
  for (const s of closingMinute(3000, true)) {
    assert.ok(s.p99 > s.avg);
    assert.ok(s.max > s.avg);
    if (s.bids >= 100) assert.ok(s.max >= s.p99);
  }
});

test('closing: with 2,000 bidders and nothing killed the promise holds', () => {
  const secs = closingMinute(2000, false);
  assert.equal(secs.filter((s) => promiseBroken(s)).length, 0);
});

test('closing: the default case hides the problem from an average alert', () => {
  // 3,000 bidders, one BidCapture instance killed at 40 s
  const secs = closingMinute(3000, true);
  const broken = secs.filter((s) => promiseBroken(s)).length;
  assert.ok(broken > 0, 'the promise should break');
  const avg = alertFires(secs, 'avg', 500);
  const p99 = alertFires(secs, 'p99', 500);
  assert.equal(avg.firstSecond, null, 'an average alert at 500 ms stays quiet');
  assert.notEqual(p99.firstSecond, null, 'a p99 alert at 500 ms fires');
  assert.equal(avg.caught, 0);
  assert.equal(p99.caught, broken);
});

test('closing: before the kill, the same traffic keeps its promise', () => {
  const secs = closingMinute(3000, true);
  assert.ok(secs.slice(0, 40).every((s) => !promiseBroken(s)));
  assert.equal(PROMISE_MS, 1000);
});

test('closing: killing an instance makes things worse, never better', () => {
  const a = closingMinute(3000, false);
  const b = closingMinute(3000, true);
  for (let t = 0; t < 60; t++) assert.ok(b[t].p99 >= a[t].p99 - 1e-9);
});

test('closing: with enough traffic and a kill, a queue builds and even the average goes red', () => {
  const secs = closingMinute(5000, true);
  assert.ok(secs[59].backlog > 0);
  assert.notEqual(alertFires(secs, 'avg', 1000).firstSecond, null);
});

test('closing: a max alert fires even when the promise holds (noise)', () => {
  const secs = closingMinute(2000, false);
  const r = alertFires(secs, 'max', 500);
  assert.notEqual(r.firstSecond, null);
  assert.equal(r.caught, 0);
  assert.ok(r.falseAlarms > 0);
});

test('closing: the slow-bid count matches the fraction over one second', () => {
  const secs = closingMinute(2000, false);
  for (const s of secs) assert.ok(s.slowBids >= 0 && s.slowBids <= s.bids);
  const heavy = closingMinute(5000, true);
  assert.ok(heavy.reduce((n, s) => n + s.slowBids, 0) > secs.reduce((n, s) => n + s.slowBids, 0));
});

// ------------------------------------------------------------------ review fixes (post 5)

test('rules: a frozen cycle stays frozen when it grows and the growth is undone (freeze, grow, undo)', () => {
  const start = edgesFor(['payment-receipt']);
  let baseline = freeze(start);
  const grown = edgesFor(['payment-receipt', 'tracker-closed']);
  baseline = ratchet(baseline, grown);
  assert.ok(baseline.includes('no-cycles:AuctionSession,Payment'), 'frozen cycle key survives growth');
  const undone = edgesFor(['payment-receipt']);
  baseline = ratchet(baseline, undone);
  const r = checkRules(undone, baseline);
  assert.equal(r.buildPasses, true);
});

test('rules: a frozen cycle is dropped once its members no longer form a loop', () => {
  const baseline = freeze(edgesFor(['payment-receipt']));
  assert.ok(!ratchet(baseline, edgesFor([])).some((k) => k.startsWith('no-cycles:')));
});

test('closing: 3000 bidders and a kill, p99 at 1 s catches 3 with no false alarms; max at 500 ms is noisy', () => {
  const secs = closingMinute(3000, true);
  const p99 = alertFires(secs, 'p99', 1000);
  assert.equal(p99.caught, 3);
  assert.equal(p99.falseAlarms, 0);
  assert.ok(alertFires(secs, 'max', 500).falseAlarms > 0);
});

test('closing: the slowest bid is never drawn below p99', () => {
  for (const bidders of [500, 3000]) for (const s of closingMinute(bidders, true)) assert.ok(s.max >= s.p99);
});
