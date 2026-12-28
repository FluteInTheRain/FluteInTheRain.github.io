import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { arraySteps, callGreet, CARDS, copyAndChange, lookup, makeInLoop, runScope, scopeSteps, show } from './fe-js-language-demos.ts';

test('cards: the printed code gives the same result as run(), and it is one of the options', () => {
  for (const c of CARDS) {
    assert.equal(show(c.run()), show(runInNewContext(c.code)), c.code);
    assert.ok(c.options.includes(show(c.run())), c.code);
  }
});

test('copies: assignment shares everything, spread shares the nested array, structuredClone shares nothing', () => {
  const a = copyAndChange('assign', true, true);
  assert.deepEqual([a.original.name, a.original.tags.length], ['Binh', 2]);
  const s = copyAndChange('spread', true, true);
  assert.deepEqual([s.original.name, s.original.tags.length, s.sameObject, s.sameTags], ['An', 2, false, true]);
  const c = copyAndChange('clone', true, true);
  assert.deepEqual([c.original.name, c.original.tags.length, c.sameTags], ['An', 1, false]);
});

test('scope: var prints undefined first, let throws before printing, none reads outward', () => {
  assert.deepEqual(runScope('var'), ['undefined', '"local"']);
  assert.deepEqual(runScope('let'), ['ReferenceError']);
  assert.deepEqual(runScope('none'), ['"global"', '"global"']);
  assert.equal(scopeSteps('let').length, 2);
});

test('loop: var gives one shared variable, let one per turn', () => {
  assert.deepEqual(makeInLoop('var').map((f) => f()), [3, 3, 3]);
  assert.deepEqual(makeInLoop('let').map((f) => f()), [0, 1, 2]);
});

test('this: a regular function follows the call, an arrow keeps its own', () => {
  const forms = ['method', 'detached', 'borrowed', 'call', 'bind'] as const;
  assert.deepEqual(forms.map((f) => callGreet(f, 'regular').result), ['"An"', 'TypeError', '"Binh"', '"Chi"', '"An"']);
  assert.deepEqual(forms.map((f) => callGreet(f, 'arrow').result), Array(5).fill('"An"'));
});

test('prototype: the search stops at the first object that has the property', () => {
  const at = (p: string) => lookup(p).find((l) => l.found)?.label;
  assert.deepEqual(['name', 'bark', 'eat', 'toString', 'fly'].map(at), ['rex', 'Dog.prototype', 'Animal.prototype', 'Object.prototype', undefined]);
  assert.deepEqual(lookup('bark').map((l) => l.visited), [true, true, false, false]);
  assert.ok(lookup('fly').every((l) => l.visited));
});

test('arrays: each step list ends at the real result', () => {
  assert.equal(arraySteps('map').result, '["mug", "pen", "bag"]');
  assert.equal(arraySteps('filter').result, '["mug", "bag"]');
  assert.deepEqual(arraySteps('reduce').steps.map((s) => s.soFar), ['240', '240', '540']);
});
