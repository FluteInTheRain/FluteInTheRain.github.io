// Models behind the demos in arch-event-driven-broker-mediator. The post's prose quotes these results
// (the event order, the 300-order backlog, the 10-minute drain, the lost and late orders), so a
// change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CORE_PARTS,
  LOYALTY_PART,
  runBroker,
  partsChangedByAdding,
  hasLoop,
  backlog,
  backlogSeries,
  capacity,
  lastOrderWaitMinutes,
  drainMinutes,
  handleFailure,
  runMediator,
  brokerWithFailure,
} from '../components/demos/swa-event-model.ts';

test('broker: four parts react in a fixed order, two rounds', () => {
  const run = runBroker(CORE_PARTS);
  assert.deepEqual(run.steps.map((s) => `${s.round}:${s.part}`), ['1:kitchen', '1:payment', '1:stock', '2:texting']);
  assert.equal(run.rounds, 2);
  assert.deepEqual(run.steps.find((s) => s.part === 'texting')?.emitted, ['text sent']);
  assert.deepEqual(run.failed, []);
});

test('broker: adding a loyalty part changes no other part', () => {
  assert.equal(partsChangedByAdding(CORE_PARTS, LOYALTY_PART), 0);
  const run = runBroker([...CORE_PARTS, LOYALTY_PART]);
  assert.deepEqual(run.steps.map((s) => s.part), ['kitchen', 'payment', 'stock', 'texting', 'loyalty']);
  assert.equal(run.steps.at(-1)?.round, 2);
});

test('broker: a failing part does not stop the others', () => {
  const run = runBroker(CORE_PARTS, ['payment']);
  assert.deepEqual(run.failed, ['payment']);
  assert.deepEqual(run.done, ['kitchen', 'stock', 'texting']);
  // a part that listens to what the failed part would have announced simply never runs
  const withLoyalty = runBroker([...CORE_PARTS, LOYALTY_PART], ['payment']);
  assert.ok(!withLoyalty.steps.some((s) => s.part === 'loyalty'));
});

test('broker: failing the first link of a chain silences the rest of that chain', () => {
  const run = runBroker(CORE_PARTS, ['kitchen']);
  assert.deepEqual(run.done, ['payment', 'stock']);
  assert.ok(!run.steps.some((s) => s.part === 'texting'));
});

test('loop: A announces B and B announces A is a loop; a chain that ends is not', () => {
  assert.equal(hasLoop([{ listensTo: 'a', emits: 'b' }, { listensTo: 'b', emits: 'a' }]), true);
  assert.equal(hasLoop([{ listensTo: 'a', emits: 'b' }, { listensTo: 'b', emits: 'c' }]), false);
  assert.equal(hasLoop(CORE_PARTS.map((p) => ({ listensTo: p.listensTo[0], emits: p.emits[0] }))), false);
  // a longer loop of three
  assert.equal(hasLoop([{ listensTo: 'a', emits: 'b' }, { listensTo: 'b', emits: 'c' }, { listensTo: 'c', emits: 'a' }]), true);
});

test('loop: a looping broker run is stopped by the round cap', () => {
  const loop = [
    { id: 'kitchen' as const, en: '', vi: '', listensTo: ['order placed', 'b'], emits: ['a'] },
    { id: 'stock' as const, en: '', vi: '', listensTo: ['a'], emits: ['b'] },
  ];
  const run = runBroker(loop, [], 6);
  assert.equal(run.rounds, 6);
});

test('backlog: below capacity returns 0; 120 vs 90 for 10 minutes returns 300', () => {
  assert.equal(backlog(80, 3, 30, 10), 0);
  assert.equal(backlog(90, 3, 30, 10), 0);
  assert.equal(backlog(120, 3, 30, 10), 300);
});

test('backlog series: default rush of 120 per minute with 3 workers', () => {
  const s = backlogSeries(120, 3);
  assert.equal(s.length, 30);
  assert.equal(s[0], 30);
  assert.equal(s[9], 300);
  // calm arrivals of 60 against capacity 90 drain 30 a minute: empty at minute index 19 (the 20th minute)
  assert.equal(s[10], 270);
  assert.equal(s[19], 0);
  assert.equal(s[29], 0);
});

test('rush: last order waits 300 / 90 minutes, and the queue drains in 10 more minutes', () => {
  assert.equal(capacity(3), 90);
  assert.ok(Math.abs(lastOrderWaitMinutes(120, 3) - 300 / 90) < 1e-9);
  assert.equal(drainMinutes(120, 3), 10);
});

test('rush: a fourth worker removes the backlog; two workers never drain', () => {
  assert.equal(backlogSeries(120, 4).every((q) => q === 0), true);
  assert.equal(drainMinutes(120, 4), 0);
  assert.equal(backlogSeries(120, 2)[9], 600);
  assert.equal(drainMinutes(120, 2), Infinity);
  assert.equal(drainMinutes(150, 4), 300 / (120 - 60));
});

test('failure: retry forever blocks the queue at the bad order', () => {
  const r = handleFailure('retry-forever');
  assert.equal(r.blocked, true);
  assert.deepEqual(r.done, [1, 2, 3]);
  assert.deepEqual(r.stuck, [4, 5, 6, 7, 8]);
  assert.deepEqual(r.lost, []);
});

test('failure: drop loses one order and keeps the rest in order', () => {
  const r = handleFailure('drop');
  assert.deepEqual(r.lost, [4]);
  assert.deepEqual(r.done, [1, 2, 3, 5, 6, 7, 8]);
  assert.equal(r.outOfOrder, false);
  assert.equal(r.blocked, false);
});

test('failure: repair loses nothing and the repaired order finishes last, out of order', () => {
  const r = handleFailure('repair');
  assert.deepEqual(r.lost, []);
  assert.deepEqual(r.done, [1, 2, 3, 5, 6, 7, 8, 4]);
  assert.equal(r.outOfOrder, true);
  assert.deepEqual(r.stuck, []);
});

test('mediator: expired card halts at step 1, keeps state, steps 2 and 3 do not run', () => {
  const r = runMediator('payment');
  assert.equal(r.status, 'halted');
  assert.equal(r.stateSaved, true);
  assert.deepEqual(r.steps.map((s) => s.status), ['halted', 'not run', 'not run']);
  assert.deepEqual(r.steps[0].parts, [
    { part: 'payment', status: 'failed' },
    { part: 'stock', status: 'done' },
  ]);
  assert.ok(r.steps[1].parts.every((p) => p.status === 'not run'));
});

test('mediator: resume after the fix runs the failed part and the later steps once', () => {
  const r = runMediator('payment', true);
  assert.equal(r.status, 'done');
  assert.equal(r.stateSaved, false);
  assert.deepEqual(r.steps.map((s) => s.status), ['done', 'done', 'done']);
  assert.deepEqual(runMediator(null).steps.map((s) => s.status), ['done', 'done', 'done']);
});

test('broker with an expired card: kitchen, stock and texting still ran', () => {
  const r = brokerWithFailure('payment');
  assert.deepEqual(r.failed, ['payment']);
  assert.deepEqual(r.done, ['kitchen', 'stock', 'texting']);
});

test('models are deterministic', () => {
  assert.deepEqual(runBroker(CORE_PARTS, ['stock']), runBroker(CORE_PARTS, ['stock']));
  assert.deepEqual(backlogSeries(120, 3), backlogSeries(120, 3));
  assert.deepEqual(runMediator('payment'), runMediator('payment'));
});
