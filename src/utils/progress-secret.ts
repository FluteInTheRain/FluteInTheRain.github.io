// The shared sync secret, kept in this device's localStorage. An empty stored string means "no secret".
// Every function swallows storage errors (private mode, blocked storage): the quiz must keep working without it.

import type { Store } from './quiz.ts';

const KEY = 'quiz-sync-secret';

export function loadSecret(store: Store | null): string | null {
  try {
    const v = store?.getItem(KEY)?.trim();
    return v ? v : null;
  } catch {
    return null;
  }
}

/** trims the pasted value; false when it is empty or the store cannot be written */
export function saveSecret(store: Store | null, secret: string): boolean {
  const v = secret.trim();
  if (!store || !v) return false;
  try {
    store.setItem(KEY, v);
    return true;
  } catch {
    return false;
  }
}

export function forgetSecret(store: Store | null): void {
  try {
    store?.setItem(KEY, '');
  } catch {
    // nothing to forget if storage is blocked
  }
}
