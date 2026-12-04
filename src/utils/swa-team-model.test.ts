// Models behind the demos in arch-teams-negotiation-leadership. The post's prose quotes these results
// (+80 at month one, +20 at month seven, 66 and 190 paths, 86.4 seconds a day), so a change here must be
// a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  involvementScore,
  involvementReading,
  communicationPaths,
  addPeopleVerdict,
  downtimePerDay,
  ninesToPercent,
  splitCost,
  GOING_GREEN_MONTH_1,
  GOING_GREEN_MONTH_7,
  GOING_GREEN_SPLIT,
  type Factors,
} from '../components/demos/swa-team-model.ts';

const zero: Factors = { familiarity: 0, size: 0, experience: 0, complexity: 0, duration: 0 };
const allLess: Factors = { familiarity: -20, size: -20, experience: -20, complexity: -20, duration: -20 };

test('involvement: Going Green month one scores +80, month seven +20', () => {
  assert.equal(involvementScore(GOING_GREEN_MONTH_1), 80);
  assert.equal(involvementScore(GOING_GREEN_MONTH_7), 20);
  assert.equal(involvementScore(allLess), -100);
  assert.equal(involvementScore(zero), 0);
});

test('involvement: weights stay inside -100..100', () => {
  const v = involvementScore({ ...zero, experience: 20 }, { experience: 2 });
  assert.ok(v > 0 && v <= 100, `got ${v}`);
  assert.equal(v, 33.3);
  // weights of 1 everywhere change nothing
  assert.equal(involvementScore(GOING_GREEN_MONTH_1, { familiarity: 1, size: 1 }), 80);
  // all factors at +20 stay at +100 whatever the weights
  const allMore: Factors = { familiarity: 20, size: 20, experience: 20, complexity: 20, duration: 20 };
  assert.equal(involvementScore(allMore, { experience: 3, duration: 0.5 }), 100);
});

test('involvement: bad input throws instead of clamping', () => {
  assert.throws(() => involvementScore({ ...zero, size: 10 }), /must be -20, 0 or 20/);
  const missing = { familiarity: 0, size: 0, experience: 0, complexity: 0 } as unknown as Factors;
  assert.throws(() => involvementScore(missing), /missing/);
  assert.throws(() => involvementScore(zero, { size: -1 }), /weight/);
  assert.throws(() => involvementScore(zero, { familiarity: 0, size: 0, experience: 0, complexity: 0, duration: 0 }), /at least one weight/);
});

test('reading: thresholds at -30 and 30 are balanced', () => {
  assert.equal(involvementReading(-31), 'stay back');
  assert.equal(involvementReading(-30), 'balanced');
  assert.equal(involvementReading(30), 'balanced');
  assert.equal(involvementReading(31), 'stay close');
  assert.equal(involvementReading(80), 'stay close');
  assert.throws(() => involvementReading(101));
  assert.throws(() => involvementReading(-100.5));
});

test('paths: n(n-1)/2, 20 people give the 190 quoted by Team Topologies', () => {
  assert.equal(communicationPaths(1), 0);
  assert.equal(communicationPaths(8), 28);
  assert.equal(communicationPaths(12), 66);
  assert.equal(communicationPaths(16), 120);
  assert.equal(communicationPaths(20), 190);
  assert.throws(() => communicationPaths(0));
  assert.throws(() => communicationPaths(-3));
  assert.throws(() => communicationPaths(2.5));
});

test('add people: 12 + 4 warns with one stream, fine with two', () => {
  assert.deepEqual(addPeopleVerdict(12, 4, 1), { before: 66, after: 120, subTeams: 2, verdict: 'warn' });
  assert.equal(addPeopleVerdict(12, 4, 2).verdict, 'ok');
  const none = addPeopleVerdict(12, 0, 1);
  assert.equal(none.verdict, 'ok');
  assert.equal(none.before, none.after);
  assert.throws(() => addPeopleVerdict(12, -1, 1));
  assert.throws(() => addPeopleVerdict(-12, 4, 1));
  assert.throws(() => addPeopleVerdict(12, 4, 0));
});

test('downtime per day: three nines is 86.4 seconds, opening hours halve it', () => {
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.001, `${a} vs ${b}`);
  near(downtimePerDay(99.9), 86.4);
  near(downtimePerDay(99.99), 8.64);
  near(downtimePerDay(99.999), 0.864);
  near(downtimePerDay(99.9, 12), 43.2);
  assert.equal(downtimePerDay(100), 0);
  assert.throws(() => downtimePerDay(-1));
  assert.throws(() => downtimePerDay(100.1));
  assert.throws(() => downtimePerDay(99.9, 0));
  assert.throws(() => downtimePerDay(99.9, 25));
});

test('nines to percent', () => {
  assert.equal(ninesToPercent(2), 99);
  assert.equal(ninesToPercent(3), 99.9);
  assert.equal(ninesToPercent(4), 99.99);
  assert.equal(ninesToPercent(5), 99.999);
  assert.throws(() => ninesToPercent(1));
  assert.throws(() => ninesToPercent(6));
});

test('split cost: the Going Green split is under a fifth of five nines everywhere', () => {
  const r = splitCost(GOING_GREEN_SPLIT);
  assert.deepEqual(r.perPart.map((p) => p.effort), [100, 10, 10, 1]);
  assert.equal(r.total, 121);
  assert.equal(r.allAtFive, 4000);
  assert.ok(r.total < r.allAtFive / 5);
  // the kiosk part counts only its 12 opening hours
  assert.ok(Math.abs(r.perPart[0].downtimeSec - 4.32) < 0.001);
  assert.throws(() => splitCost([{ id: 'x', nines: 6, openingHoursOnly: false }]));
  assert.throws(() => splitCost([{ id: 'x', nines: 1, openingHoursOnly: false }]));
});
