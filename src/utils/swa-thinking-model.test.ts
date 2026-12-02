// Models behind the two demos in arch-thinking-like-an-architect
// (SwaThinkingNotifyDemo, SwaThinkingLeastWorstDemo). The post's prose quotes these results,
// so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EVENTS,
  notifyState,
  OPTIONS_LW,
  CRITERIA,
  DEFAULT_WEIGHTS,
  score,
  rank,
  isClose,
} from '../components/demos/swa-thinking-model.ts';

test('notify: three events, fired in a fixed order', () => {
  assert.deepEqual(EVENTS, ['new-receiver', 'private-field', 'lunch-rush']);
});

test('notify: before any event, three receivers and nothing paid yet', () => {
  for (const o of ['topic', 'queues', 'both'] as const) {
    const s = notifyState(o, 0);
    assert.equal(s.receivers, 3);
    assert.equal(s.orderServiceChanges, 0);
    assert.equal(s.formatChangedFor, 0);
    assert.equal(s.backlogVisible, null);
  }
  assert.equal(notifyState('topic', 0).channels, 1);
  assert.equal(notifyState('queues', 0).channels, 3);
  assert.equal(notifyState('both', 0).channels, 4);
});

test('notify: a new receiver changes the order service only with plain queues', () => {
  assert.equal(notifyState('topic', 1).orderServiceChanges, 0);
  assert.equal(notifyState('queues', 1).orderServiceChanges, 1);
  assert.equal(notifyState('both', 1).orderServiceChanges, 0);
  for (const o of ['topic', 'queues', 'both'] as const) assert.equal(notifyState(o, 1).receivers, 4);
  assert.equal(notifyState('topic', 1).channels, 1);
  assert.equal(notifyState('queues', 1).channels, 4);
  assert.equal(notifyState('both', 1).channels, 5);
});

test('notify: the private address reaches every receiver unless each has its own message', () => {
  assert.equal(notifyState('topic', 2).addressReaders, 4);
  assert.equal(notifyState('both', 2).addressReaders, 4);
  assert.equal(notifyState('queues', 2).addressReaders, 1);
  assert.equal(notifyState('topic', 2).formatChangedFor, 4);
  assert.equal(notifyState('both', 2).formatChangedFor, 4);
  assert.equal(notifyState('queues', 2).formatChangedFor, 1);
  assert.equal(notifyState('queues', 2).orderServiceChanges, 2);
  assert.equal(notifyState('topic', 2).orderServiceChanges, 1);
});

test('notify: only a queue per receiver shows the SMS backlog in the lunch rush', () => {
  assert.equal(notifyState('topic', 3).backlogVisible, false);
  assert.equal(notifyState('queues', 3).backlogVisible, true);
  assert.equal(notifyState('both', 3).backlogVisible, true);
  assert.equal(notifyState('topic', 2).backlogVisible, null);
});

test('notify: every option pays something after all three events', () => {
  for (const o of ['topic', 'queues', 'both'] as const) assert.ok(notifyState(o, 3).costs.length > 0);
  assert.equal(notifyState('topic', 3).costs.length, 3);
  assert.equal(notifyState('queues', 3).costs.length, 2);
  assert.equal(notifyState('both', 3).costs.length, 3);
});

test('notify: n is clamped to 0..3', () => {
  assert.deepEqual(notifyState('topic', 9), notifyState('topic', 3));
  assert.deepEqual(notifyState('topic', -1), notifyState('topic', 0));
});

test('least worst: four criteria, three options, all scores 1..5', () => {
  assert.equal(CRITERIA.length, 4);
  assert.equal(OPTIONS_LW.length, 3);
  for (const o of OPTIONS_LW) {
    assert.equal(o.scores.length, 4);
    for (const s of o.scores) assert.ok(s >= 1 && s <= 5);
  }
});

test('least worst: score is the weighted mean', () => {
  const a = OPTIONS_LW[0];
  assert.equal(score(a, [1, 0, 0, 0]), a.scores[0]);
  assert.equal(score(a, [1, 1, 1, 1]), a.scores.reduce((x, y) => x + y, 0) / 4);
  assert.equal(score(a, [0, 0, 0, 0]), 0);
});

test('least worst: equal weights leave the shared engine and the manual option tied', () => {
  const r = rank(DEFAULT_WEIGHTS);
  assert.deepEqual(DEFAULT_WEIGHTS, [3, 3, 3, 3]);
  assert.equal(r[2].id, 'B');
  assert.ok(isClose(r[0].score, r[1].score));
});

test('least worst: launch speed alone favours the manual option, shop freedom the add-ons, running cost the shared engine', () => {
  assert.equal(rank([5, 0, 0, 0])[0].id, 'C');
  assert.equal(rank([0, 0, 5, 0])[0].id, 'B');
  assert.equal(rank([0, 5, 1, 0])[0].id, 'A');
});

test('least worst: ranking is stable and sorted high to low', () => {
  const r = rank([2, 4, 1, 3]);
  for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].score >= r[i].score);
  assert.deepEqual(rank([0, 0, 0, 0]).map((x) => x.id), ['A', 'B', 'C']);
});

test('least worst: within a quarter point counts as close', () => {
  assert.equal(isClose(3.5, 3.3), true);
  assert.equal(isClose(3.5, 3.2), false);
});

test('least worst: the post\'s claims hold (launch soon at 5 from equal weights puts C clearly on top)', () => {
  const r = rank([5, 3, 3, 3]);
  assert.equal(r[0].id, 'C');
  assert.equal(isClose(r[0].score, r[1].score), false);
  // raising freedom alone from equal weights is not enough for B; only freedom on its own is
  assert.equal(rank([3, 3, 5, 3])[0].id, 'A');
  assert.equal(rank([0, 0, 5, 0])[0].id, 'B');
});
