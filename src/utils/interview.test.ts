import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { clock, countLevels, interviewMinutes, loadSaved, mainLine, pathOf, save, steps, validateInterview, spentOn } from './interview.ts';
import { englishAnchors } from './quiz.ts';
import type { Interview, Rating, Turn } from '../data/interviews/types.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const l = (s: string) => ({ en: s, vi: `${s} vi` });
const turn = (id: string, topic: string, good: string, partial = good, missed = partial): Turn => ({
  id, topic, ask: { text: l('q') }, sample: { text: l('a') },
  ratings: ([['good', good], ['partial', partial], ['missed', missed]] as const).map(([level, next]): Rating => ({ level, label: l(level), reply: l('ok'), next })),
  reread: { post: 'p', anchor: 'h', label: l('read') },
});
// t1 -> t3 when good, through the helper turn t2 otherwise; t3 -> t4 -> end
const round = (): Interview => ({
  topics: [{ id: 'a', title: l('A') }, { id: 'b', title: l('B') }],
  turns: [turn('t1', 'a', 't3', 't2'), turn('t2', 'a', 't3'), turn('t3', 'a', 't4'), turn('t4', 'b', 'end')],
});
const anchors = (post: string) => (post === 'p' ? new Set(['h']) : null);
const problems = (edit: (iv: Interview) => void) => { const iv = round(); edit(iv); return validateInterview(iv, anchors); };

test('a sound round has no problems', () => assert.deepEqual(validateInterview(round(), anchors), []));

test('interviewMinutes adds up the planned topics', () => {
  const iv = round();
  assert.equal(interviewMinutes(iv), 0);
  iv.topics[0].minutes = 20;
  assert.equal(interviewMinutes(iv), 20);
  iv.topics[1].minutes = 25;
  assert.equal(interviewMinutes(iv), 45);
});

test('validateInterview names each kind of mistake', () => {
  const cases: [string, (iv: Interview) => void][] = [
    ['t1 ask: missing vi', (iv) => { iv.turns[0].ask.text.vi = ' '; }],
    ['t1 good: unknown next nope', (iv) => { iv.turns[0].ratings[0].next = 'nope'; }],
    ['t3 good: next t1 is not further down', (iv) => { iv.turns[2].ratings[0].next = 't1'; }],
    ['t2: never reached', (iv) => { iv.turns[0].ratings.forEach((r) => { r.next = 't3'; }); }],
    ['t1: needs one rating per level', (iv) => { iv.turns[0].ratings[2].level = 'partial'; }],
    ['t1 reread: no post gone', (iv) => { iv.turns[0].reread.post = 'gone'; }],
    ['t1 reread: no heading x in p', (iv) => { iv.turns[0].reread.anchor = 'x'; }],
    ['duplicate turn id: t3', (iv) => { iv.turns[3].id = 't3'; }],
    ['t4: unknown topic z', (iv) => { iv.turns[3].topic = 'z'; }],
    ['t3: topic a is out of order', (iv) => { iv.turns[1].topic = 'b'; }],
  ];
  for (const [want, edit] of cases) assert.ok(problems(edit).includes(want), `${want} not in ${JSON.stringify(problems(edit))}`);
});

test('pathOf stops at the first unanswered turn and follows the picks', () => {
  const s = steps(round());
  assert.deepEqual(pathOf(s, {}), { visited: ['t1'], done: false });
  assert.deepEqual(pathOf(s, { t1: 'good' }), { visited: ['t1', 't3'], done: false });
  assert.deepEqual(pathOf(s, { t1: 'missed' }), { visited: ['t1', 't2'], done: false });
  assert.deepEqual(pathOf(s, { t1: 'good', t3: 'good', t4: 'partial' }), { visited: ['t1', 't3', 't4'], done: true });
});

test('changing an earlier pick drops the detour but keeps later answers', () => {
  const picks = { t1: 'missed', t2: 'good', t3: 'good' } as const;
  assert.deepEqual(pathOf(steps(round()), picks).visited, ['t1', 't2', 't3', 't4']);
  assert.deepEqual(pathOf(steps(round()), { ...picks, t1: 'good' }).visited, ['t1', 't3', 't4']);
});

test('mainLine skips helper turns; countLevels counts only the given turns', () => {
  assert.deepEqual(mainLine(round()), ['t1', 't3', 't4']);
  assert.deepEqual(countLevels(['t1', 't3'], { t1: 'good', t2: 'missed', t3: 'partial' }), { good: 1, partial: 1, missed: 0 });
});

test('saved state survives a round trip and drops damaged or stale entries', () => {
  const m = new Map<string, string>();
  const store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } };
  const state = { picks: { t1: 'good' as const }, shown: ['t1'], spent: { t1: 90 } };
  assert.equal(save(store, 'k', state), true);
  assert.deepEqual(loadSaved(store, 'k', ['t1']), state);
  const none = { picks: {}, shown: [], spent: {} };
  assert.deepEqual(loadSaved(store, 'k', ['other']), none);
  for (const bad of ['{oops', '[]', '3', '{"picks":{"t1":"great"},"shown":7,"spent":{"t1":-3}}']) {
    m.set('k', bad);
    assert.deepEqual(loadSaved(store, 'k', ['t1']), none);
  }
  assert.deepEqual(loadSaved(null, 'k', ['t1']), none);
  assert.equal(save({ ...store, setItem: () => { throw new Error('full'); } }, 'k', state), false);
});

test('state saved by an older player still loads', () => {
  const store = { getItem: () => '{"picks":{"t1":"good"},"shown":["t1"],"text":{"t1":"typed"}}', setItem: () => {}, removeItem: () => {} };
  assert.deepEqual(loadSaved(store, 'k', ['t1']), { picks: { t1: 'good' }, shown: ['t1'], spent: {} });
});

test('a timed round needs minutes on every topic; a tip needs both languages', () => {
  assert.ok(problems((iv) => { iv.timed = true; iv.topics[0].minutes = undefined; }).includes('topic a: a timed round needs minutes'));
  assert.deepEqual(problems((iv) => { iv.timed = true; for (const t of iv.topics) t.minutes = 5; }), []);
  assert.ok(problems((iv) => { iv.turns[0].tip = { en: 'x', vi: '' }; }).includes('t1 tip: missing vi'));
});

test('clock adds up turns and prints m:ss', () => {
  assert.equal(spentOn(['a', 'b', 'c'], { a: 61, c: 9, z: 100 }), 70);
  assert.deepEqual([0, 9.9, 70, 3725].map(clock), ['0:00', '0:09', '1:10', '62:05']);
});

// ---- the real rounds
const DIR = path.join(ROOT, 'src/data/interviews');
const FIGS = path.join(ROOT, 'src/components/interview/figures');
const anchorsOf = (slug: string) => {
  const f = path.join(ROOT, 'src/content/blog', `${slug}.mdx`);
  return fs.existsSync(f) ? englishAnchors(fs.readFileSync(f, 'utf8')) : null;
};
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
  test(`interview ${f} is sound`, () => {
    const iv = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')) as Interview;
    assert.deepEqual(validateInterview(iv, anchorsOf), []);
    assert.ok(anchorsOf(f.replace('.json', '')), 'the file is named after a post');
    for (const b of iv.turns.flatMap((t) => [t.ask, t.sample])) {
      if (b.figure) assert.ok(fs.existsSync(path.join(FIGS, `${b.figure.component}.astro`)), `figure ${b.figure.component}`);
    }
  });
}
