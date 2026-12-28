import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boxParts, cascadeWinner, gridTracks, renderSteps, type Decl } from './fe-css-demos.ts';

const d = (id: string, spec: Decl['spec'], order: number, more: Partial<Decl> = {}): Decl => ({ id, spec, order, important: false, layer: null, ...more });

test('specificity is compared column by column, then source order', () => {
  const tag = d('tag', [0, 0, 1], 1);
  const id = d('id', [1, 0, 1], 0);
  assert.deepEqual(cascadeWinner([tag, d('cls', [0, 1, 0], 0)]), { id: 'cls', reason: 'specificity' });
  assert.deepEqual(cascadeWinner([id, d('many', [0, 9, 9], 5)]), { id: 'id', reason: 'specificity' });
  assert.deepEqual(cascadeWinner([d('a', [0, 1, 0], 1), d('b', [0, 1, 0], 2)]), { id: 'b', reason: 'order' });
  assert.deepEqual(cascadeWinner([tag]), { id: 'tag', reason: 'only' });
  assert.equal(cascadeWinner([]), null);
});

test('layer beats specificity, unlayered beats layered, !important reverses both', () => {
  const base = d('base', [0, 0, 1], 0, { layer: 0 });
  const ui = d('ui', [0, 1, 0], 1, { layer: 1 });
  const id = d('id', [1, 0, 1], 2, { layer: 0 });
  assert.deepEqual(cascadeWinner([id, ui]), { id: 'ui', reason: 'layer' });
  assert.equal(cascadeWinner([ui, d('plain', [0, 0, 1], 9)])?.id, 'plain');
  const imp = { important: true };
  assert.deepEqual(cascadeWinner([{ ...base, ...imp }, { ...ui, ...imp }]), { id: 'base', reason: 'layer' });
  assert.equal(cascadeWinner([{ ...ui, ...imp }, d('plain', [1, 0, 0], 9, imp)])?.id, 'ui');
  assert.deepEqual(cascadeWinner([{ ...base, ...imp }, ui]), { id: 'base', reason: 'important' });
});

test('border-box keeps the outer width, content-box grows it', () => {
  assert.deepEqual(boxParts('content-box', 200, 20, 5), { content: 200, total: 250 });
  assert.deepEqual(boxParts('border-box', 200, 20, 5), { content: 150, total: 200 });
  assert.deepEqual(boxParts('border-box', 40, 30, 5), { content: 0, total: 70 });
});

test('a grid holds as many minimum tracks and gaps as fit, at least one', () => {
  assert.equal(gridTracks(632, 150, 8), 4);
  assert.equal(gridTracks(623, 150, 8), 3);
  assert.equal(gridTracks(100, 150, 8), 1);
});

test('each kind of property redoes a different set of steps', () => {
  assert.deepEqual(renderSteps('margin-left'), ['layout', 'paint', 'composite']);
  assert.deepEqual(renderSteps('background'), ['paint', 'composite']);
  assert.deepEqual(renderSteps('transform'), ['composite']);
});
