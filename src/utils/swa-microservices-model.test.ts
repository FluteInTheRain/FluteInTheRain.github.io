// Models behind the three demos in arch-soa-and-microservices. The post's prose quotes these results
// (7 vs 1 services, 11 calls and 55 ms at 12 services, four services with 0 crossings, the saga undo order),
// so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHANGES,
  ENTITIES,
  TRANSACTIONS,
  SAGA_STEPS,
  rippleSet,
  layout,
  bidPathCost,
  transactionsAcross,
  crossingTransactions,
  sizeVerdict,
  clampServices,
  runSaga,
} from '../components/demos/swa-microservices-model.ts';

test('ripple: soa returns the engine plus every consumer, contexts only the owner', () => {
  const soa = rippleSet('bidderField', 'soa');
  assert.equal(soa.length, 7);
  assert.ok(soa.includes('Engine'));
  assert.deepEqual(rippleSet('bidderField', 'contexts'), ['Bidding']);
  assert.deepEqual(rippleSet('cardField', 'contexts'), ['Billing']);
  assert.equal(rippleSet('minStep', 'soa').length, 4);
});

test('ripple: unknown change gives an empty set, results are copies', () => {
  assert.deepEqual(rippleSet('nope', 'soa'), []);
  assert.deepEqual(rippleSet('nope', 'contexts'), []);
  rippleSet('bidderField', 'soa').pop();
  assert.equal(CHANGES[0].soa.length, 7);
});

test('ripple: contexts never touch more services than soa', () => {
  for (const c of CHANGES) assert.ok(rippleSet(c.id, 'contexts').length < rippleSet(c.id, 'soa').length, c.id);
});

test('layout: every entity lives in exactly one service, for every count', () => {
  for (let k = 1; k <= 12; k++) {
    const l = layout(k);
    assert.equal(l.length, k, `count ${k}`);
    assert.deepEqual(l.flat().sort((a, b) => a - b), ENTITIES.map((_, i) => i));
  }
});

test('bidPathCost: calls are services minus one, wait grows linearly', () => {
  assert.deepEqual(bidPathCost(1, 5), { calls: 0, waitMs: 0 });
  assert.deepEqual(bidPathCost(4, 5), { calls: 3, waitMs: 15 });
  assert.deepEqual(bidPathCost(12, 5), { calls: 11, waitMs: 55 });
  assert.equal(bidPathCost(99, 5).calls, 11);
  assert.equal(clampServices(0), 1);
});

test('transactionsAcross: four services keep every step whole, twelve split all four', () => {
  assert.equal(transactionsAcross(1), 0);
  assert.equal(transactionsAcross(4), 0);
  assert.equal(transactionsAcross(5), 1);
  assert.equal(transactionsAcross(12), TRANSACTIONS.length);
  assert.deepEqual(crossingTransactions(2), []);
  assert.deepEqual(crossingTransactions(5), ['placeBid']);
});

test('transactionsAcross never decreases once services are past four', () => {
  for (let k = 4; k < 12; k++) assert.ok(transactionsAcross(k + 1) >= transactionsAcross(k));
});

test('sizeVerdict: below four is too big, four fits, above is too small', () => {
  assert.equal(sizeVerdict(1), 'too-big');
  assert.equal(sizeVerdict(3), 'too-big');
  assert.equal(sizeVerdict(4), 'fits');
  assert.equal(sizeVerdict(5), 'too-small');
});

test('runSaga: no failure ends done, pending until the last step, no undo', () => {
  const r = runSaga(SAGA_STEPS, null);
  assert.equal(r.final, 'done');
  assert.deepEqual(r.undoOrder, []);
  assert.equal(r.frames.length, SAGA_STEPS.length + 1);
  assert.deepEqual(r.frames.map((f) => f.order), ['pending', 'pending', 'pending', 'pending', 'done']);
  assert.ok(r.frames.at(-1)!.statuses.every((s) => s === 'done'));
});

test('runSaga: failure at step 3 undoes step 2 then step 1 and ends rolled back', () => {
  const r = runSaga(SAGA_STEPS, 3);
  assert.equal(r.final, 'rolledBack');
  assert.deepEqual(r.undoOrder, [2, 1]);
  const last = r.frames.at(-1)!;
  assert.deepEqual(last.statuses, ['undone', 'undone', 'failed', 'waiting']);
  assert.equal(last.order, 'rolledBack');
  assert.ok(r.frames.slice(0, -1).every((f) => f.order === 'pending'));
});

test('runSaga: failure at step 1 has nothing to undo, failure at the last step undoes three', () => {
  const first = runSaga(SAGA_STEPS, 1);
  assert.deepEqual(first.undoOrder, []);
  assert.equal(first.final, 'rolledBack');
  assert.equal(first.frames.at(-1)!.order, 'rolledBack');
  assert.deepEqual(runSaga(SAGA_STEPS, 4).undoOrder, [3, 2, 1]);
});

test('runSaga: same input twice gives the same output', () => {
  assert.deepEqual(runSaga(SAGA_STEPS, 2), runSaga(SAGA_STEPS, 2));
});
