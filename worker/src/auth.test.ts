import { test } from 'node:test';
import assert from 'node:assert/strict';
import { secretMatches } from './auth.ts';

test('secretMatches accepts the exact secret', async () => {
  assert.equal(await secretMatches('abc', 'abc'), true);
});
test('secretMatches rejects a wrong value', async () => {
  assert.equal(await secretMatches('abd', 'abc'), false);
});
test('secretMatches rejects a different length', async () => {
  assert.equal(await secretMatches('abcd', 'abc'), false);
});
test('secretMatches rejects null', async () => {
  assert.equal(await secretMatches(null, 'abc'), false);
});
test('secretMatches rejects empty against empty', async () => {
  assert.equal(await secretMatches('', ''), false);
});
test('secretMatches rejects anything when no secret is configured', async () => {
  assert.equal(await secretMatches('abc', undefined), false);
  assert.equal(await secretMatches('', undefined), false);
});
