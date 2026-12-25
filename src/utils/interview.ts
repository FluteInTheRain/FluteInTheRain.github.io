// Pure logic of a role-played interview round: validation, the path through the turns, the summary, saved state.
// The DOM side is src/scripts/interview.ts.

import type { Block, Interview, L10n, RatingLevel, Turn } from '../data/interviews/types';

export const LEVELS: RatingLevel[] = ['good', 'partial', 'missed'];
export type Picks = Record<string, RatingLevel>;
/** `spent` is seconds per turn, filled only in timed rounds */
export interface Saved { picks: Picks; shown: string[]; spent: Record<string, number> }
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** The part of a turn the path needs; the page keeps it in data attributes. */
export interface Step { id: string; next: Record<RatingLevel, string> }

export const steps = (iv: Interview): Step[] =>
  iv.turns.map((t) => ({ id: t.id, next: Object.fromEntries(t.ratings.map((r) => [r.level, r.next])) as Step['next'] }));

/** Turns the reader has reached, in order, following their picks from the first turn. `done` once a pick leads to "end". */
export function pathOf(all: Step[], picks: Picks): { visited: string[]; done: boolean } {
  const byId = new Map(all.map((s) => [s.id, s]));
  const visited: string[] = [];
  let id: string = all[0]?.id ?? 'end';
  while (id !== 'end') {
    const step = byId.get(id);
    if (!step || visited.includes(id)) return { visited, done: false };
    visited.push(id);
    const pick = picks[id];
    if (!pick) return { visited, done: false };
    id = step.next[pick];
  }
  return { visited, done: true };
}

/** Seconds spent on the given turns. */
export const spentOn = (ids: string[], spent: Record<string, number>): number => ids.reduce((n, id) => n + (spent[id] ?? 0), 0);

/** Seconds as m:ss; the minutes keep growing past the hour, like the plan they are compared with. */
export const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** The turns a reader meets when every answer is good. */
export const mainLine = (iv: Interview): string[] =>
  pathOf(steps(iv), Object.fromEntries(iv.turns.map((t) => [t.id, 'good' as const]))).visited;

export function countLevels(ids: string[], picks: Picks): Record<RatingLevel, number> {
  const out: Record<RatingLevel, number> = { good: 0, partial: 0, missed: 0 };
  for (const id of ids) if (picks[id]) out[picks[id]]++;
  return out;
}

/** Problems of a round, empty when it is sound. `anchorsOf` returns the English heading ids of a post, or null if there is none. */
export function validateInterview(iv: Interview, anchorsOf: (post: string) => Set<string> | null): string[] {
  const out: string[] = [];
  const text = (where: string, s: L10n | undefined) => {
    if (!s?.en?.trim()) out.push(`${where}: missing en`);
    if (!s?.vi?.trim()) out.push(`${where}: missing vi`);
  };
  const block = (where: string, b: Block) => {
    text(where, b?.text);
    if (b?.figure) text(`${where} figure alt`, b.figure.alt);
  };
  const dup = (ids: string[], what: string) => {
    for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) out.push(`duplicate ${what} id: ${id}`);
  };
  dup(iv.topics.map((t) => t.id), 'topic');
  dup(iv.turns.map((t) => t.id), 'turn');
  if (!iv.turns.length) return [...out, 'no turns'];

  for (const t of iv.topics) {
    text(`topic ${t.id}`, t.title);
    if (iv.timed && !((t.minutes ?? 0) > 0)) out.push(`topic ${t.id}: a timed round needs minutes`);
    if (t.id === 'end') out.push('topic id "end" is reserved');
    if (!iv.turns.some((x) => x.topic === t.id)) out.push(`topic ${t.id}: no turns`);
  }
  const order = iv.turns.map((t) => iv.topics.findIndex((x) => x.id === t.topic));
  const at = new Map(iv.turns.map((t, i) => [t.id, i]));
  const reached = new Set([iv.turns[0].id]);
  iv.turns.forEach((t: Turn, i) => {
    if (order[i] < 0) out.push(`${t.id}: unknown topic ${t.topic}`);
    else if (i && order[i] < order[i - 1]) out.push(`${t.id}: topic ${t.topic} is out of order`);
    block(`${t.id} ask`, t.ask);
    block(`${t.id} sample`, t.sample);
    if (t.hint) text(`${t.id} hint`, t.hint);
    if (t.tip) text(`${t.id} tip`, t.tip);
    if ([...t.ratings.map((r) => r.level)].sort().join() !== [...LEVELS].sort().join()) out.push(`${t.id}: needs one rating per level`);
    for (const r of t.ratings) {
      text(`${t.id} ${r.level} label`, r.label);
      text(`${t.id} ${r.level} reply`, r.reply);
      if (r.next === 'end') continue;
      const to = at.get(r.next);
      if (to === undefined) out.push(`${t.id} ${r.level}: unknown next ${r.next}`);
      else if (to <= i) out.push(`${t.id} ${r.level}: next ${r.next} is not further down`);
      // turns are in order, so a turn is reachable only through one already seen
      else if (reached.has(t.id)) reached.add(r.next);
    }
    text(`${t.id} reread`, t.reread?.label);
    const anchors = t.reread ? anchorsOf(t.reread.post) : null;
    if (!anchors) out.push(`${t.id} reread: no post ${t.reread?.post}`);
    else if (t.reread.anchor && !anchors.has(t.reread.anchor)) out.push(`${t.id} reread: no heading ${t.reread.anchor} in ${t.reread.post}`);
  });
  for (const t of iv.turns) if (!reached.has(t.id)) out.push(`${t.id}: never reached`);
  return out;
}

export const empty = (): Saved => ({ picks: {}, shown: [], spent: {} });
const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** Saved state of a round; anything missing, damaged or left over from an older script is dropped. */
export function loadSaved(store: Store | null, key: string, ids: string[]): Saved {
  let raw: unknown;
  try { raw = JSON.parse(store?.getItem(key) ?? 'null'); } catch { return empty(); }
  if (!isRecord(raw)) return empty();
  const known = new Set(ids);
  const pick = <T,>(o: unknown, ok: (v: unknown) => v is T): Record<string, T> =>
    Object.fromEntries(Object.entries(isRecord(o) ? o : {}).filter((e): e is [string, T] => known.has(e[0]) && ok(e[1])));
  return {
    picks: pick(raw.picks, (v): v is RatingLevel => LEVELS.includes(v as RatingLevel)),
    spent: pick(raw.spent, (v): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0),
    shown: Array.isArray(raw.shown) ? raw.shown.filter((x): x is string => known.has(x as string)) : [],
  };
}

/** Returns false when the browser refuses to store it (blocked or full); the round still works. */
export function save(store: Store | null, key: string, s: Saved): boolean {
  try { store?.setItem(key, JSON.stringify(s)); return store !== null; } catch { return false; }
}

/** The planned length of a round, in minutes. */
export function interviewMinutes(iv: Interview): number {
  return iv.topics.reduce((n, t) => n + (t.minutes ?? 0), 0);
}
