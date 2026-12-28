import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareOrigins, cookieSent, csrf, exchange, visit, xss } from './fe-web-demos.ts';

const BASE = 'https://shop.example';
const differs = (url: string) => compareOrigins(BASE, url)?.filter((p) => !p.same).map((p) => p.part);

test('cookie: the browser sends it only after login, and the server knows the user only then', () => {
  assert.equal(exchange('open', false).loggedIn, false);
  const login = exchange('login', false);
  assert.ok(login.response.some((l) => l.startsWith('Set-Cookie:')));
  const next = exchange('open', login.hasCookie);
  assert.ok(next.request.includes('Cookie: session=k3f9'));
  assert.equal(next.loggedIn, true);
});

test('cache: the first visit downloads everything under every policy', () => {
  for (const p of ['long', 'ask', 'hash'] as const) assert.deepEqual([visit(p, 1, null).html, visit(p, 1, null).css], ['download', 'download']);
});

test('cache: only a long max-age on a fixed name shows the old file after a release', () => {
  assert.equal(visit('long', 2, 1).seen, 1);
  assert.equal(visit('ask', 2, 1).seen, 2);
  assert.equal(visit('hash', 2, 1).seen, 2);
});

test('cache: with nothing new, hashed files skip the server and no-cache files ask it', () => {
  assert.equal(visit('hash', 1, 1).css, 'cache');
  assert.equal(visit('ask', 1, 1).css, 'not-modified');
});

test('cache: a release changes the hashed name, so HTML and CSS are both downloaded', () => {
  const v = visit('hash', 2, 1);
  assert.deepEqual([v.html, v.css], ['download', 'download']);
  assert.notEqual(v.cssName, visit('hash', 1, 1).cssName);
});

test('origin: path and an explicit default port do not matter; scheme, host and port do', () => {
  assert.deepEqual(differs('https://shop.example/cart'), []);
  assert.deepEqual(differs('https://shop.example:443'), []);
  assert.deepEqual(differs('http://shop.example'), ['scheme']);
  assert.deepEqual(differs('https://api.shop.example'), ['host']);
  assert.deepEqual(differs('https://shop.example:8443'), ['port']);
});

test('origin: text that is not a full http(s) URL is refused', () => {
  for (const bad of ['', 'shop.example', 'javascript:alert(1)']) assert.equal(compareOrigins(BASE, bad), null);
});

test('xss: textContent stops the code; HttpOnly only protects the cookie', () => {
  assert.equal(xss('textContent', false), 'text');
  assert.equal(xss('innerHTML', false), 'cookie-stolen');
  assert.equal(xss('innerHTML', true), 'ran-without-cookie');
});

test('csrf: only a form post with the cookie and no token check changes data', () => {
  assert.equal(csrf({ trigger: 'form', sameSite: 'None', token: false }), 'changed');
  assert.equal(csrf({ trigger: 'form', sameSite: 'None', token: true }), 'no-token');
  assert.equal(csrf({ trigger: 'form', sameSite: 'Lax', token: false }), 'no-cookie');
  assert.equal(csrf({ trigger: 'link', sameSite: 'Lax', token: false }), 'page-opened');
  assert.equal(cookieSent({ trigger: 'link', sameSite: 'Lax', token: false }), true);
});
