import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSecret, saveSecret, forgetSecret, isValidKey, generateKey, keyFromFragment, shareLink } from './progress-secret.ts';

const KEY = '0123456789abcdef'.repeat(4);
const memStore = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
};
const throwing = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };

test('saveSecret trims a pasted newline and loadSecret returns it', () => {
  const s = memStore();
  assert.equal(saveSecret(s, `  ${KEY}\n`), true);
  assert.equal(loadSecret(s), KEY);
});
test('saveSecret rejects a whitespace-only value', () => {
  const s = memStore();
  assert.equal(saveSecret(s, ' \n '), false);
  assert.equal(loadSecret(s), null);
});
test('saveSecret rejects a value that is not a valid key', () => {
  const s = memStore();
  assert.equal(saveSecret(s, 'abc123'), false);
  assert.equal(saveSecret(s, KEY.toUpperCase()), false);
  assert.equal(loadSecret(s), null);
});
test('forgetSecret then loadSecret is null', () => {
  const s = memStore();
  saveSecret(s, KEY);
  forgetSecret(s);
  assert.equal(loadSecret(s), null);
});
test('a stored value that is not a valid key is ignored', () => {
  const s = memStore();
  s.setItem('quiz-sync-secret', 'old-style-password');
  assert.equal(loadSecret(s), null);
});
test('a store that throws never throws out of the helpers', () => {
  assert.equal(loadSecret(throwing), null);
  assert.equal(saveSecret(throwing, KEY), false);
  assert.doesNotThrow(() => forgetSecret(throwing));
});
test('a null store gives null and saveSecret false', () => {
  assert.equal(loadSecret(null), null);
  assert.equal(saveSecret(null, KEY), false);
  assert.doesNotThrow(() => forgetSecret(null));
});
test('isValidKey accepts 64 lowercase hex and nothing else', () => {
  assert.equal(isValidKey(KEY), true);
  assert.equal(isValidKey(KEY.slice(1)), false);
  assert.equal(isValidKey(KEY + '0'), false);
  assert.equal(isValidKey(KEY.toUpperCase()), false);
  assert.equal(isValidKey(''), false);
});
test('generateKey with a fixed random source gives the expected 64 hex characters', () => {
  const fixed = (n: number) => Uint8Array.from({ length: n }, (_, i) => i);
  assert.equal(generateKey(fixed), '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f');
});
test('generateKey output is a valid key and two calls differ', () => {
  const a = generateKey();
  const b = generateKey();
  assert.equal(isValidKey(a), true);
  assert.notEqual(a, b);
});
test('keyFromFragment returns a valid key from #sync=<key>', () => {
  assert.equal(keyFromFragment(`#sync=${KEY}`), KEY);
});
test('keyFromFragment ignores short keys, other fragments, empty and trailing params', () => {
  assert.equal(keyFromFragment('#sync=short'), null);
  assert.equal(keyFromFragment('#other=1'), null);
  assert.equal(keyFromFragment(''), null);
  assert.equal(keyFromFragment(`#sync=${KEY}&x=1`), null);
});
test('shareLink drops an existing hash and keeps path and query', () => {
  assert.equal(shareLink('https://x.test/blog/p/quiz/?a=1#old', KEY), `https://x.test/blog/p/quiz/?a=1#sync=${KEY}`);
  assert.equal(shareLink('https://x.test/blog/p/quiz/', KEY), `https://x.test/blog/p/quiz/#sync=${KEY}`);
});
