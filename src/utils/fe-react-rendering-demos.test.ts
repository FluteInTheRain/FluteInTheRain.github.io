import test from 'node:test';
import assert from 'node:assert/strict';
import { handUpdate, insertTop, isInStep } from './fe-react-rendering-demos.ts';

test('adding keeps the hand-updated screen in step, the other actions let it drift', () => {
  const start = { header: 0, panel: 0, pay: 0 };
  const one = handUpdate(start, 0, 'add');
  assert.equal(isInStep(one.screen, one.data), true);
  const removed = handUpdate(one.screen, one.data, 'remove');
  assert.deepEqual(removed.screen, { header: 0, panel: 0, pay: 1 });
  assert.equal(isInStep(removed.screen, removed.data), false);
  const emptied = handUpdate(one.screen, one.data, 'empty');
  assert.deepEqual(emptied.screen, { header: 1, panel: 0, pay: 0 });
});

test('the count never goes below zero', () => {
  assert.equal(handUpdate({ header: 0, panel: 0, pay: 0 }, 0, 'remove').data, 0);
});

test('insertTop adds a new id in front and leaves the old array alone', () => {
  const items = [{ id: 1, name: 'Mug' }, { id: 2, name: 'Pen' }, { id: 3, name: 'Cap' }];
  const next = insertTop(items);
  assert.equal(items.length, 3);
  assert.deepEqual(next.map((i) => i.id), [4, 1, 2, 3]);
  assert.deepEqual(insertTop(next).map((i) => i.id), [5, 4, 1, 2, 3]);
});
