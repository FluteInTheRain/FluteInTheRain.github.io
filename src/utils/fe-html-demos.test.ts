import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTROLS, submittedLines } from './fe-html-demos.ts';

test('controls: role changes only what is announced, tabindex adds only focus', () => {
  const { div, role, tabindex, button } = CONTROLS;
  assert.deepEqual([div.announced, div.inTabOrder, div.keysWork], [false, false, false]);
  assert.deepEqual([role.announced, role.inTabOrder, role.keysWork], [true, false, false]);
  assert.deepEqual([tabindex.announced, tabindex.inTabOrder, tabindex.keysWork], [true, true, false]);
  assert.deepEqual([button.announced, button.inTabOrder, button.keysWork], [true, true, true]);
});

test('form: fields arrive as name=value in order', () => {
  const f = new FormData();
  f.append('email', 'an@mail.example');
  f.append('password', 'x y');
  assert.deepEqual(submittedLines(f.entries()), ['email=an@mail.example', 'password=x y']);
});

test('form: an empty name is dropped', () => {
  assert.deepEqual(submittedLines([['', 'lost'], ['a', '1']]), ['a=1']);
});
