import assert from 'node:assert/strict';
import { test } from 'node:test';
import { announceCell, CONTROLS, submittedLines, toTree, type DomLike } from './fe-html-demos.ts';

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

const text = (t: string): DomLike => ({ nodeType: 3, nodeName: '#text', textContent: t, childNodes: [] });
const el = (name: string, ...childNodes: DomLike[]): DomLike => ({ nodeType: 1, nodeName: name.toUpperCase(), textContent: null, childNodes });

test('tree: keeps elements and text, drops whitespace and comments', () => {
  const comment: DomLike = { nodeType: 8, nodeName: '#comment', textContent: 'x', childNodes: [] };
  assert.deepEqual(toTree(el('body', text('\n  '), el('p', text(' Hi ')), comment)), [
    { label: 'p', text: false, children: [{ label: '"Hi"', text: true, children: [] }] },
  ]);
});

test('table: a cell is announced with its headers only when they are real header cells', () => {
  assert.equal(announceCell('120,000', 'Price', 'Blue mug', true), 'Blue mug, Price, 120,000');
  assert.equal(announceCell('120,000', 'Price', 'Blue mug', false), '120,000');
});
