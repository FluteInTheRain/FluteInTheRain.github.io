// The sync key: 32 random bytes written as 64 lowercase hex characters, made in the browser and kept in this
// device's localStorage. It is sent as a Bearer token and can travel between devices as `#sync=<key>` in a link.
// Every storage function swallows errors (private mode, blocked storage): the quiz must keep working without it.
// (The storage name `quiz-sync-secret` is kept so a device that already holds a key keeps it.)

import type { Store } from './quiz.ts';

const STORE_KEY = 'quiz-sync-secret';
const KEY_PATTERN = /^[0-9a-f]{64}$/;
const FRAGMENT = /^#sync=([^&]*)$/;

export const isValidKey = (s: string): boolean => KEY_PATTERN.test(s);

/** a fresh random key; `random` is injectable for tests */
export function generateKey(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  return [...random(32)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** the key carried by a `#sync=<key>` fragment, or null for anything else */
export function keyFromFragment(hash: string): string | null {
  const m = FRAGMENT.exec(hash);
  return m && isValidKey(m[1]) ? m[1] : null;
}

/** this page's address with `#sync=<key>`; any fragment already on the page is replaced */
export function shareLink(pageUrl: string, key: string): string {
  const i = pageUrl.indexOf('#');
  return `${i === -1 ? pageUrl : pageUrl.slice(0, i)}#sync=${key}`;
}

export function loadSecret(store: Store | null): string | null {
  try {
    const v = store?.getItem(STORE_KEY)?.trim();
    return v && isValidKey(v) ? v : null;
  } catch {
    return null;
  }
}

/** trims the value; false when it is not a valid key or the store cannot be written */
export function saveSecret(store: Store | null, secret: string): boolean {
  const v = secret.trim();
  if (!store || !isValidKey(v)) return false;
  try {
    store.setItem(STORE_KEY, v);
    return true;
  } catch {
    return false;
  }
}

export function forgetSecret(store: Store | null): void {
  try {
    store?.setItem(STORE_KEY, '');
  } catch {
    // nothing to forget if storage is blocked
  }
}
