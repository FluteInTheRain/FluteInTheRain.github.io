// Shared-secret check for the progress Worker. Both sides are hashed first so the byte comparison
// has a fixed length and takes the same time whatever the guess looks like.

const sha256 = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

export async function secretMatches(given: string | null, expected: string | undefined): Promise<boolean> {
  if (!expected || !given) return false;
  const [a, b] = await Promise.all([sha256(given), sha256(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
