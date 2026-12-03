import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidKey, storeId } from './auth.ts';

const GOOD = '0123456789abcdef'.repeat(4);

test('isValidKey accepts 64 lowercase hex characters', () => {
  assert.equal(isValidKey(GOOD), true);
});
test('isValidKey rejects the wrong length', () => {
  assert.equal(isValidKey(GOOD.slice(1)), false);
  assert.equal(isValidKey(GOOD + 'a'), false);
});
test('isValidKey rejects uppercase and non-hex characters', () => {
  assert.equal(isValidKey(GOOD.toUpperCase()), false);
  assert.equal(isValidKey('g' + GOOD.slice(1)), false);
});
test('isValidKey rejects empty, null and undefined', () => {
  assert.equal(isValidKey(''), false);
  assert.equal(isValidKey(null), false);
  assert.equal(isValidKey(undefined), false);
});
test('storeId is the SHA-256 hex of the key', async () => {
  assert.equal(await storeId('0'.repeat(64)), '60e05bd1b195af2f94112fa7197a5c88289058840ce7c6df9693756bc6250f55');
});
test('storeId differs for different keys and is 64 hex characters', async () => {
  const a = await storeId('a'.repeat(64));
  const b = await storeId('b'.repeat(64));
  assert.notEqual(a, b);
  assert.match(a, /^[0-9a-f]{64}$/);
});
