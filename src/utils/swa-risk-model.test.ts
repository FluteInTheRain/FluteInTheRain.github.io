// Models behind the demos in arch-risk-matrix-and-risk-storming. The post's prose quotes these results
// (the 6, 3 and 2 scores, the 99.9 and 99.99 downtimes, the lone 9 that group-first loses), so a change
// here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  riskScore,
  riskBand,
  likelihoodOrDefault,
  unknownTechScore,
  rankRisks,
  MATRIX_RISKS,
  assessmentTotals,
  filterHigh,
  trend,
  nextScore,
  START_GRID,
  PREVIOUS_GRID,
  consensus,
  groupFirstResult,
  stormRound,
  STORM_AREAS,
  downtimePerYear,
  cheapestFix,
} from '../components/demos/swa-risk-model.ts';

test('riskScore: all nine pairs', () => {
  const want = { '1,1': 1, '1,2': 2, '1,3': 3, '2,1': 2, '2,2': 4, '2,3': 6, '3,1': 3, '3,2': 6, '3,3': 9 };
  for (const [k, v] of Object.entries(want)) {
    const [i, l] = k.split(',').map(Number);
    assert.equal(riskScore(i, l), v, k);
  }
});

test('riskScore: out of range, fractional or NaN throws (no clamping)', () => {
  assert.throws(() => riskScore(0, 2), RangeError);
  assert.throws(() => riskScore(2, 4), RangeError);
  assert.throws(() => riskScore(1.5, 2), RangeError);
  assert.throws(() => riskScore(Number.NaN, 2), RangeError);
  assert.throws(() => riskScore(2, '3' as unknown as number), RangeError);
});

test('riskBand: 1-2 low, 3-4 medium, 6 and 9 high; impossible scores throw', () => {
  assert.deepEqual([1, 2, 3, 4, 6, 9].map(riskBand), ['low', 'low', 'medium', 'medium', 'high', 'high']);
  for (const bad of [0, 5, 7, 8, 10, -1, Number.NaN]) assert.throws(() => riskBand(bad), RangeError, String(bad));
});

test('likelihoodOrDefault: unknown or missing is 3, a valid number passes, a bad one throws', () => {
  assert.equal(likelihoodOrDefault(), 3);
  assert.equal(likelihoodOrDefault(undefined), 3);
  assert.equal(likelihoodOrDefault('unknown'), 3);
  assert.equal(likelihoodOrDefault(1), 1);
  assert.equal(likelihoodOrDefault(2), 2);
  assert.throws(() => likelihoodOrDefault(5), RangeError);
  assert.throws(() => likelihoodOrDefault(0), RangeError);
});

test('unknownTechScore: not knowing is 9, knowing hands back to normal rating, non-boolean throws', () => {
  assert.equal(unknownTechScore(false), 9);
  assert.equal(unknownTechScore(true), null);
  assert.throws(() => unknownTechScore('no' as unknown as boolean), TypeError);
  assert.throws(() => unknownTechScore(undefined as unknown as boolean), TypeError);
});

test('rankRisks: the post scenes (bid store 6, video 3, receipt 2) and the unknown relay at 9', () => {
  const ranked = rankRisks(MATRIX_RISKS);
  assert.deepEqual(ranked.map((r) => `${r.id}:${r.score}:${r.band}`), [
    'relay:9:high',
    'bidStore:6:high',
    'payment:4:medium',
    'video:3:medium',
    'receipt:2:low',
  ]);
  assert.equal(ranked[0].likelihoodUsed, 3);
});

test('rankRisks: a tie keeps input order, same input gives same output', () => {
  const tie = [
    { id: 'a', en: 'a', vi: 'a', impact: 2, likelihood: 3 },
    { id: 'b', en: 'b', vi: 'b', impact: 3, likelihood: 2 },
  ];
  assert.deepEqual(rankRisks(tie).map((r) => r.id), ['a', 'b']);
  assert.deepEqual(rankRisks(MATRIX_RISKS), rankRisks(MATRIX_RISKS));
});

test('assessmentTotals: the starting grid', () => {
  const t = assessmentTotals(START_GRID);
  assert.deepEqual(t.rows, [13, 17, 9]);
  assert.deepEqual(t.cols, [17, 10, 12]);
  assert.equal(t.max, 9);
  assert.deepEqual(t.maxAt, { row: 1, col: 0 });
});

test('assessmentTotals: row total sum equals column total sum on fixed grids', () => {
  const grids = [START_GRID, [[1, 1, 1], [1, 1, 1], [1, 1, 1]], [[9, 9, 9], [9, 9, 9], [9, 9, 9]], [[1, 2, 3], [4, 6, 9], [9, 6, 1]]];
  for (const g of grids) {
    const t = assessmentTotals(g);
    assert.equal(t.rows.reduce((a, b) => a + b, 0), t.cols.reduce((a, b) => a + b, 0));
  }
});

test('assessmentTotals: ragged, empty or out-of-range cells throw', () => {
  assert.throws(() => assessmentTotals([[1, 2, 3], [1, 2], [1, 2, 3]]), RangeError);
  assert.throws(() => assessmentTotals([]), RangeError);
  assert.throws(() => assessmentTotals([[1, 2, 3], [1, 10, 3]]), RangeError);
  assert.throws(() => assessmentTotals([[1, 2, 3], [0, 2, 3]]), RangeError);
  assert.throws(() => assessmentTotals([[1, 2, 3], [1.5, 2, 3]]), RangeError);
});

test('filterHigh: keeps 6 and above, does not change the input, all-low gives all null', () => {
  const before = JSON.stringify(START_GRID);
  assert.deepEqual(filterHigh(START_GRID), [[6, null, null], [9, 6, null], [null, null, 6]]);
  assert.equal(JSON.stringify(START_GRID), before);
  assert.deepEqual(filterHigh([[1, 2, 3], [4, 2, 1]]), [[null, null, null], [null, null, null]]);
});

test('trend: higher is worse, lower is better, equal is steady, no earlier score is none', () => {
  assert.equal(trend(4, 6), 'worse');
  assert.equal(trend(9, 6), 'better');
  assert.equal(trend(3, 3), 'steady');
  assert.equal(trend(null, 6), 'none');
  assert.throws(() => trend(4, 0), RangeError);
  assert.throws(() => trend(12, 3), RangeError);
});

test('the starting grid against the last review: two worse, two better, one with no data', () => {
  const dirs = START_GRID.map((row, r) => row.map((cell, c) => trend(PREVIOUS_GRID[r][c], cell)));
  assert.deepEqual(dirs, [
    ['worse', 'steady', 'steady'],
    ['worse', 'steady', 'none'],
    ['steady', 'better', 'better'],
  ]);
});

test('nextScore cycles 1, 2, 3, 4, 6, 9 and back; an impossible score throws', () => {
  assert.deepEqual([1, 2, 3, 4, 6, 9].map(nextScore), [2, 3, 4, 6, 9, 1]);
  assert.throws(() => nextScore(5), RangeError);
});

test('consensus: equal skips, any spread discusses, one lone high is flagged', () => {
  assert.equal(consensus([3, 3, 3, 3, 3]), 'skip');
  assert.equal(consensus([6, 6, 6, 3, 6]), 'discuss');
  assert.equal(consensus([3, 3, 3, 3, 9]), 'loneHighFlag');
  assert.equal(consensus([2, 3, 2, 1, 6]), 'loneHighFlag');
  assert.equal(consensus([2, 3, 2, 3, 2]), 'discuss');
  assert.equal(consensus([6, 6, 3, 3, 3]), 'discuss');
  assert.equal(consensus([4, 3, 3, 3, 3]), 'discuss');
});

test('consensus: fewer than two raters or a bad score throws', () => {
  assert.throws(() => consensus([3]), RangeError);
  assert.throws(() => consensus([]), RangeError);
  assert.throws(() => consensus([3, 12]), RangeError);
});

test('groupFirstResult: the first speaker number becomes everyone number; four 3s and one 9', () => {
  const scores = [3, 3, 3, 3, 9];
  const groupFirst = groupFirstResult(scores, [0, 1, 2, 3, 4]);
  assert.deepEqual(groupFirst, [3, 3, 3, 3, 3]);
  assert.equal(consensus(groupFirst), 'skip');
  assert.equal(consensus(scores), 'loneHighFlag');
  assert.deepEqual(groupFirstResult(scores, [4, 0, 1, 2, 3]), [9, 9, 9, 9, 9]);
  assert.deepEqual(scores, [3, 3, 3, 3, 9]);
});

test('groupFirstResult: a bad order or too few raters throws', () => {
  assert.throws(() => groupFirstResult([3, 3, 3], [0, 1]), RangeError);
  assert.throws(() => groupFirstResult([3, 3, 3], [0, 0, 1]), RangeError);
  assert.throws(() => groupFirstResult([3], [0]), RangeError);
});

test('stormRound alone: two skipped, two discussed, one lone high flag', () => {
  const rows = stormRound(STORM_AREAS, 'alone');
  assert.deepEqual(rows.map((r) => r.verdict), ['skip', 'skip', 'discuss', 'discuss', 'loneHighFlag']);
  assert.equal(Math.max(...rows.flatMap((r) => r.shown)), 9);
});

test('stormRound group first with Mai speaking first: nothing discussed, nothing flagged', () => {
  const rows = stormRound(STORM_AREAS, 'group', 0);
  assert.deepEqual(rows.map((r) => r.verdict), ['skip', 'skip', 'skip', 'skip', 'skip']);
  assert.equal(Math.max(...rows.flatMap((r) => r.shown)), 6);
  assert.deepEqual(rows[4].shown, [3, 3, 3, 3, 3]);
});

test('stormRound group first with Thu speaking first: the 9 becomes everyone number', () => {
  const rows = stormRound(STORM_AREAS, 'group', 4);
  assert.deepEqual(rows[4].shown, [9, 9, 9, 9, 9]);
  assert.deepEqual(rows[2].shown, [6, 6, 6, 6, 6]);
});

test('downtimePerYear: 99.9 is 525.6 minutes, 99.99 is 52.56, 100 is 0, out of range throws', () => {
  assert.ok(Math.abs(downtimePerYear(99.9) - 525.6) < 0.01);
  assert.ok(Math.abs(downtimePerYear(99.9) / 60 - 8.76) < 0.01);
  assert.ok(Math.abs(downtimePerYear(99.99) - 52.56) < 0.01);
  assert.equal(downtimePerYear(100), 0);
  assert.ok(Math.abs(downtimePerYear(0) - 525600) < 0.01);
  assert.throws(() => downtimePerYear(-0.1), RangeError);
  assert.throws(() => downtimePerYear(100.1), RangeError);
  assert.throws(() => downtimePerYear(Number.NaN), RangeError);
});

test('cheapestFix: cheapest option that reaches medium or low within budget', () => {
  const options = [
    { name: 'cluster and split', cost: 50, resultingScore: 2 },
    { name: 'split by domain', cost: 16, resultingScore: 4 },
    { name: 'add a replica', cost: 8, resultingScore: 6 },
  ];
  assert.equal(cheapestFix(options, 60)?.name, 'split by domain');
  assert.equal(cheapestFix(options, 20)?.name, 'split by domain');
  assert.equal(cheapestFix(options, 10), null);
  assert.equal(cheapestFix([], 100), null);
});

test('cheapestFix: a tie returns the first, a negative cost or a bad score throws', () => {
  const tie = [
    { name: 'first', cost: 10, resultingScore: 3 },
    { name: 'second', cost: 10, resultingScore: 2 },
  ];
  assert.equal(cheapestFix(tie, 10)?.name, 'first');
  assert.throws(() => cheapestFix([{ name: 'x', cost: -1, resultingScore: 2 }], 10), RangeError);
  assert.throws(() => cheapestFix([{ name: 'x', cost: 1, resultingScore: 5 }], 10), RangeError);
});
