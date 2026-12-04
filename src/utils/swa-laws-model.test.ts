// Models behind the demos in arch-intersections-and-laws. The post's prose quotes these results
// (the crash at 120,000 bidders, 13 machines in elastic mode, the flip between year 1 and year 3),
// so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  instancesNeeded,
  clusterMemory,
  crashPoint,
  splitCacheCost,
  GGG_CLUSTER,
  GGG_PLANNED_BIDDERS,
  auditKata,
  allAligned,
  INTERSECTIONS,
  FINDINGS,
  KATAS,
  tallyPluses,
  weightedScores,
  contextDrift,
  needsReanalysis,
  REUSE_OPTIONS,
  GG_YEARS,
  type KataId,
  type Marks,
} from '../components/demos/swa-laws-model.ts';

const base = { usersPerInstance: 1500, appMb: 500, cacheMb: 1500, vms: 10, vmMb: 16000 };

test('instancesNeeded: rounds up, 0 users is 0, bad divisor throws', () => {
  assert.equal(instancesNeeded(120000, 1500), 80);
  assert.equal(instancesNeeded(121500, 1500), 81);
  assert.equal(instancesNeeded(1, 1500), 1);
  assert.equal(instancesNeeded(0, 1500), 0);
  assert.throws(() => instancesNeeded(10, 0), /usersPerInstance/);
  assert.throws(() => instancesNeeded(10, -5), /usersPerInstance/);
});

test('clusterMemory full: 120,000 fits exactly, 121,500 does not', () => {
  assert.deepEqual(clusterMemory({ ...base, users: 120000, mode: 'full' }), {
    instances: 80, usedMb: 160000, capacityMb: 160000, fits: true, vmsUsed: 10,
  });
  const over = clusterMemory({ ...base, users: 121500, mode: 'full' });
  assert.equal(over.instances, 81);
  assert.equal(over.usedMb, 162000);
  assert.equal(over.fits, false);
});

test('clusterMemory split: each instance carries one slice, rounded up', () => {
  const r = clusterMemory({ ...base, users: GGG_PLANNED_BIDDERS, mode: 'split' });
  assert.equal(r.instances, 100);
  assert.equal(r.usedMb, 100 * (500 + 15));
  assert.equal(r.fits, true);
  const odd = clusterMemory({ ...base, users: 3 * 1500, mode: 'split' });
  assert.equal(odd.usedMb, 3 * (500 + 500));
  assert.equal(clusterMemory({ ...base, users: 0, mode: 'split' }).usedMb, 0);
});

test('clusterMemory elastic: adds machines so it always fits', () => {
  const r = clusterMemory({ ...base, users: GGG_PLANNED_BIDDERS, mode: 'elastic' });
  assert.equal(r.usedMb, 200000);
  assert.equal(r.vmsUsed, 13);
  assert.equal(r.capacityMb, 13 * 16000);
  assert.equal(r.fits, true);
  assert.equal(clusterMemory({ ...base, users: 1500, mode: 'elastic' }).vmsUsed, 10);
});

test('crashPoint: 120,000 for the launch-week numbers, monotone in cache and machines', () => {
  assert.equal(crashPoint(base), 120000);
  assert.equal(crashPoint(GGG_CLUSTER), 120000);
  assert.ok(crashPoint({ ...base, cacheMb: 3000 }) < crashPoint(base));
  assert.ok(crashPoint({ ...base, vms: 20 }) > crashPoint(base));
  assert.ok(crashPoint(base) < GGG_PLANNED_BIDDERS);
  assert.throws(() => crashPoint({ ...base, usersPerInstance: 0 }), /usersPerInstance/);
});

test('splitCacheCost: (1 - local hit rate) times the remote time', () => {
  assert.equal(splitCacheCost(1, 2), 0);
  assert.equal(splitCacheCost(0, 2), 2);
  assert.equal(splitCacheCost(0.75, 2), 0.5);
  assert.throws(() => splitCacheCost(1.2, 2), /hitRateLocal/);
  assert.throws(() => splitCacheCost(-0.1, 2), /hitRateLocal/);
});

function marksWith(off: string[]): Marks {
  const m = allAligned();
  for (const id of off) (m as Record<string, boolean>)[id] = false;
  return m;
}

test('auditKata: all aligned is empty for every kata', () => {
  for (const k of KATAS) assert.deepEqual(auditKata(k.id, allAligned()), []);
});

test('auditKata: each intersection, alone, puts its own qualities at risk', () => {
  const expected: Record<KataId, Record<string, string[]>> = {
    ggg: {
      implementation: ['scalability', 'elasticity'], infrastructure: ['elasticity', 'availability'],
      data: ['scalability', 'responsiveness'], practices: ['deployability'],
      teams: ['deployability', 'evolvability'], integration: ['responsiveness', 'availability'],
      enterprise: ['maintainability'], business: ['evolvability'],
    },
    ss: {
      implementation: ['maintainability', 'evolvability'], infrastructure: ['availability'],
      data: ['responsiveness'], practices: ['deployability', 'maintainability'],
      teams: ['deployability', 'evolvability'], integration: ['responsiveness'],
      enterprise: ['security'], business: ['evolvability'],
    },
    gg: {
      implementation: ['maintainability', 'evolvability'], infrastructure: ['responsiveness', 'availability'],
      data: ['deployability', 'evolvability'], practices: ['deployability'],
      teams: ['evolvability'], integration: ['responsiveness'],
      enterprise: ['security'], business: ['scalability', 'evolvability'],
    },
  };
  for (const k of KATAS) {
    for (const { id } of INTERSECTIONS) {
      assert.deepEqual(auditKata(k.id, marksWith([id])), expected[k.id][id], `${k.id}/${id}`);
    }
  }
});

test('auditKata: several misses merge without duplicates, in a fixed order', () => {
  assert.deepEqual(auditKata('ggg', marksWith(['business', 'implementation', 'infrastructure'])), [
    'scalability', 'elasticity', 'availability', 'evolvability',
  ]);
  assert.throws(() => auditKata('xyz' as KataId, allAligned()), /unknown kata/);
});

test('findings: every kata has a bilingual finding for all eight intersections', () => {
  assert.equal(INTERSECTIONS.length, 8);
  for (const k of KATAS) {
    for (const { id } of INTERSECTIONS) {
      const f = FINDINGS[k.id][id];
      assert.ok(f.text.en && f.text.vi && f.risks.length > 0, `${k.id}/${id}`);
    }
  }
});

test('tallyPluses ignores weights; weightedScores sums weight times score', () => {
  assert.deepEqual(tallyPluses(REUSE_OPTIONS), { totals: { library: 3, service: 2 }, winners: ['library'] });
  assert.deepEqual(weightedScores(REUSE_OPTIONS, GG_YEARS[1]), { totals: { library: 9, service: -9 }, winners: ['library'] });
  assert.deepEqual(weightedScores(REUSE_OPTIONS, GG_YEARS[3]), { totals: { library: -4, service: 4 }, winners: ['service'] });
});

test('weightedScores: ties return both ids in input order; all-zero weights throw', () => {
  const even = { platforms: 1, churn: 2, callTime: 1, networkFailure: 1, buildCheck: 1 };
  assert.deepEqual(weightedScores(REUSE_OPTIONS, even).winners, ['library', 'service']);
  const zero = { platforms: 0, churn: 0, callTime: 0, networkFailure: 0, buildCheck: 0 };
  assert.throws(() => weightedScores(REUSE_OPTIONS, zero), /weight/);
});

test('contextDrift: factors that moved by 2 or more, in factor order', () => {
  assert.deepEqual(contextDrift(GG_YEARS[1], GG_YEARS[1]), []);
  assert.deepEqual(contextDrift(GG_YEARS[1], GG_YEARS[2]), ['platforms', 'churn']);
  assert.deepEqual(contextDrift(GG_YEARS[1], GG_YEARS[3]), ['platforms', 'churn', 'callTime', 'networkFailure']);
  assert.deepEqual(contextDrift(GG_YEARS[1], GG_YEARS[3], 4), ['platforms']);
});

test('needsReanalysis: year 3 flips the winner, year 2 does not, the tally never moves', () => {
  const y3 = needsReanalysis(GG_YEARS[1], GG_YEARS[3], REUSE_OPTIONS);
  assert.equal(y3.needed, true);
  assert.equal(y3.flipped, true);
  assert.deepEqual(y3.recordedWinners, ['library']);
  assert.deepEqual(y3.currentWinners, ['service']);
  const y2 = needsReanalysis(GG_YEARS[1], GG_YEARS[2], REUSE_OPTIONS);
  assert.equal(y2.needed, false);
  assert.equal(y2.flipped, false);
  assert.equal(needsReanalysis(GG_YEARS[1], GG_YEARS[1], REUSE_OPTIONS).needed, false);
  // the Out of Context point: an unweighted tally gives the same answer in both years
  assert.deepEqual(tallyPluses(REUSE_OPTIONS).winners, ['library']);
});

test('needsReanalysis: a drifted top-two factor is enough even without a flip', () => {
  const moved = { ...GG_YEARS[1], callTime: 1 };
  const r = needsReanalysis(GG_YEARS[1], moved, REUSE_OPTIONS);
  assert.equal(r.flipped, false);
  assert.equal(r.needed, true);
});

test('inputs are never mutated', () => {
  const w = { ...GG_YEARS[1] };
  const copy = JSON.stringify(w);
  needsReanalysis(w, GG_YEARS[3], REUSE_OPTIONS);
  weightedScores(REUSE_OPTIONS, w);
  assert.equal(JSON.stringify(w), copy);
  const m = allAligned();
  auditKata('gg', m);
  assert.deepEqual(m, allAligned());
});
