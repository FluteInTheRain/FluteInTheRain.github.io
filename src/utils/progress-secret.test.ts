import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSecret, saveSecret, forgetSecret } from './progress-secret.ts';

const memStore = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
};
const throwing = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };

test('saveSecret trims a pasted newline and loadSecret returns it', () => {
  const s = memStore();
  assert.equal(saveSecret(s, '  abc123\n'), true);
  assert.equal(loadSecret(s), 'abc123');
});
test('saveSecret rejects a whitespace-only value', () => {
  const s = memStore();
  assert.equal(saveSecret(s, ' \n '), false);
  assert.equal(loadSecret(s), null);
});
test('forgetSecret then loadSecret is null', () => {
  const s = memStore();
  saveSecret(s, 'abc');
  forgetSecret(s);
  assert.equal(loadSecret(s), null);
});
test('a store that throws never throws out of the helpers', () => {
  assert.equal(loadSecret(throwing), null);
  assert.equal(saveSecret(throwing, 'abc'), false);
  assert.doesNotThrow(() => forgetSecret(throwing));
});
test('a null store gives null and saveSecret false', () => {
  assert.equal(loadSecret(null), null);
  assert.equal(saveSecret(null, 'abc'), false);
  assert.doesNotThrow(() => forgetSecret(null));
});
