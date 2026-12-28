import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createIntervals, createLog, readSlots } from './fe-react-hooks-demos.ts';

test('slots: a skipped call makes the later call read the wrong slot', () => {
  const run = readSlots(true, false, true);
  assert.deepEqual(run.reads.map((r) => [r.name, r.value]), [['name', 'An'], ['qty', 'SALE']]);
  assert.equal(run.error, 'fewer');
});

test('slots: an added call finds no slot for the last one', () => {
  const run = readSlots(false, true, true);
  assert.deepEqual(run.reads.map((r) => r.value), ['An', '2', null]);
  assert.equal(run.error, 'more');
});

test('slots: at the top level every call keeps its slot whatever the condition does', () => {
  const run = readSlots(true, false, false);
  assert.deepEqual(run.reads.map((r) => r.value), ['An', 'SALE', '2']);
  assert.equal(run.error, null);
});

test('log: pushed lines appear only on flush, the oldest drop off', () => {
  const log = createLog(2);
  let told = 0;
  log.subscribe(() => told++);
  log.push('a'); log.push('b'); log.push('c');
  assert.deepEqual([log.read().length, told], [0, 0]);
  log.flush(); log.flush();
  assert.deepEqual([log.read(), told], [['b', 'c'], 1]);
});

test('intervals: only the ones without a stop call stay alive', () => {
  const cleared: unknown[] = [];
  let id = 0;
  const box = createIntervals(() => ++id, (x) => cleared.push(x));
  box.start(10)();
  box.start(10); box.start(10);
  assert.deepEqual([box.running(), cleared], [2, [1]]);
  box.stopAll();
  assert.deepEqual([box.running(), cleared], [0, [1, 2, 3]]);
});
