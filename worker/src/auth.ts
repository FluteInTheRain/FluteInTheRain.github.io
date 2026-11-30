// The sync key is 32 random bytes made in the browser, written as 64 lowercase hex characters.
// It is the Bearer token. The server never stores it: the storage prefix is the SHA-256 of the key.

const KEY_PATTERN = /^[0-9a-f]{64}$/;

export function isValidKey(s: string | null | undefined): s is string {
  return typeof s === 'string' && KEY_PATTERN.test(s);
}

/** lowercase hex SHA-256 of the key: the id of that key's private store */
export async function storeId(key: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)));
  return [...digest].map((b) => b.toString(16).padStart(2, '0')).join('');
}
