// Pure types, validation and merge for quiz progress sync. Shared by the Pages Function and the browser.
// An answer is { chosen, at }; clearing an answer is an entry with chosen [] and a newer `at`, so resets propagate.

export type Entry = { chosen: string[]; at: number };
export type PostProgress = Record<string, Entry>;

export const MAX_QUESTIONS = 200;
export const MAX_CHOSEN = 20;
export const ID_PATTERN = /^[\w.-]{1,64}$/;

/** later `at` wins per question; on a tie the entry from `a` stays */
export function mergeProgress(a: PostProgress, b: PostProgress): PostProgress {
  const out: PostProgress = { ...a };
  for (const [id, e] of Object.entries(b)) {
    const cur = out[id];
    if (!cur || e.at > cur.at) out[id] = e;
  }
  return out;
}

/** entries of `a` that are missing from `b` or newer than the copy in `b` */
export function winners(a: PostProgress, b: PostProgress): PostProgress {
  const out: PostProgress = {};
  for (const [id, e] of Object.entries(a)) {
    const other = b[id];
    if (!other || e.at > other.at) out[id] = e;
  }
  return out;
}

/** a clean copy of a valid PostProgress, or null for any bad shape (extra fields are dropped) */
export function sanitizePostProgress(x: unknown): PostProgress | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const entries = Object.entries(x);
  if (entries.length > MAX_QUESTIONS) return null;
  const out: PostProgress = {};
  for (const [id, e] of entries) {
    if (!ID_PATTERN.test(id)) return null;
    if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
    const { chosen, at } = e as { chosen?: unknown; at?: unknown };
    if (!Array.isArray(chosen) || chosen.length > MAX_CHOSEN) return null;
    if (!chosen.every((c) => typeof c === 'string' && c.length > 0 && c.length <= 64)) return null;
    if (typeof at !== 'number' || !Number.isFinite(at)) return null;
    out[id] = { chosen: [...chosen], at };
  }
  return out;
}

/** how many questions are answered (cleared entries do not count) */
export function doneCount(p: PostProgress): number {
  return Object.values(p).filter((e) => e.chosen.length > 0).length;
}

/**
 * the localStorage shapes (`quiz:<slug>` answers, `quiz-at:<slug>` times) as one PostProgress.
 * No time means 0. A question with a time but no answer was cleared here, so it is a `chosen: []` entry:
 * without it a reset made offline would be undone by the older answer still on the server.
 */
export function fromLegacy(answers: Record<string, string[]>, times: Record<string, number>): PostProgress {
  const out: PostProgress = {};
  for (const [id, chosen] of Object.entries(answers)) out[id] = { chosen, at: times[id] ?? 0 };
  for (const [id, at] of Object.entries(times)) if (!(id in out)) out[id] = { chosen: [], at };
  return out;
}

/** back to the `quiz:<slug>` shape: answered questions only */
export function toLegacy(p: PostProgress): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [id, e] of Object.entries(p)) if (e.chosen.length > 0) out[id] = e.chosen;
  return out;
}
