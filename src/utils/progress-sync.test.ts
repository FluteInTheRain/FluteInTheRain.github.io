import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  mergeProgress, winners, sanitizePostProgress, doneCount, fromLegacy, toLegacy,
  ID_PATTERN, MAX_QUESTIONS, MAX_CHOSEN, type PostProgress,
} from './progress-sync.ts';

const QUIZ_DIR = path.resolve(import.meta.dirname, '../data/quiz');

test('merge keeps the later at per question', () => {
  const out = mergeProgress({ q1: { chosen: ['a'], at: 1 } }, { q1: { chosen: ['b'], at: 2 }, q2: { chosen: ['c'], at: 1 } });
  assert.deepEqual(out, { q1: { chosen: ['b'], at: 2 }, q2: { chosen: ['c'], at: 1 } });
});

test('merge tie keeps the first argument', () => {
  const out = mergeProgress({ q1: { chosen: ['a'], at: 1 } }, { q1: { chosen: ['b'], at: 1 } });
  assert.deepEqual(out.q1.chosen, ['a']);
});

test('a cleared entry beats an older answer', () => {
  const out = mergeProgress({ q1: { chosen: ['a'], at: 3 } }, { q1: { chosen: [], at: 5 } });
  assert.deepEqual(out.q1.chosen, []);
  assert.equal(doneCount(out), 0);
});

test('winners returns only what a adds or updates', () => {
  const a: PostProgress = { q1: { chosen: ['a'], at: 5 }, q2: { chosen: ['b'], at: 1 }, q3: { chosen: ['c'], at: 2 } };
  const b: PostProgress = { q1: { chosen: ['x'], at: 4 }, q2: { chosen: ['y'], at: 1 } };
  assert.deepEqual(winners(a, b), { q1: { chosen: ['a'], at: 5 }, q3: { chosen: ['c'], at: 2 } });
});

test('sanitize accepts a valid object', () => {
  const ok = { q1: { chosen: ['a', 'b'], at: 10 }, q2: { chosen: [], at: 0 } };
  assert.deepEqual(sanitizePostProgress(ok), ok);
});

test('sanitize rejects bad shapes', () => {
  const entry = { chosen: ['a'], at: 1 };
  const many = Object.fromEntries(Array.from({ length: MAX_QUESTIONS + 1 }, (_, i) => [`q${i}`, entry]));
  const bad: unknown[] = [
    null, [], 'x', 3,
    { q1: { chosen: 'a', at: 1 } },
    { q1: { chosen: [1], at: 1 } },
    { q1: { chosen: ['a'], at: NaN } },
    { q1: { chosen: ['a'], at: Infinity } },
    { q1: { chosen: ['a'], at: '1' } },
    { q1: { chosen: Array.from({ length: MAX_CHOSEN + 1 }, () => 'a'), at: 1 } },
    { 'bad id!': entry },
    { '': entry },
    { q1: null },
    many,
  ];
  for (const b of bad) assert.equal(sanitizePostProgress(b), null, JSON.stringify(b)?.slice(0, 60));
});

test('sanitize strips extra fields', () => {
  const out = sanitizePostProgress({ q1: { chosen: ['a'], at: 1, evil: true } });
  assert.deepEqual(out, { q1: { chosen: ['a'], at: 1 } });
});

test('fromLegacy gives at 0 without a sidecar, and toLegacy drops cleared entries', () => {
  const p = fromLegacy({ q1: ['a'], q2: ['b'] }, { q2: 7 });
  assert.deepEqual(p, { q1: { chosen: ['a'], at: 0 }, q2: { chosen: ['b'], at: 7 } });
  assert.deepEqual(toLegacy({ q1: { chosen: ['a'], at: 1 }, q2: { chosen: [], at: 2 } }), { q1: ['a'] });
});

test('every real question id matches ID_PATTERN', () => {
  let n = 0;
  for (const dir of fs.readdirSync(QUIZ_DIR, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(QUIZ_DIR, dir.name))) {
      if (!/^set-\d+\.json$/.test(f)) continue;
      const set = JSON.parse(fs.readFileSync(path.join(QUIZ_DIR, dir.name, f), 'utf8'));
      for (const q of set.questions) { n++; assert.match(q.id, ID_PATTERN, `${dir.name}/${f} ${q.id}`); }
    }
  }
  assert.ok(n > 0);
});

test('a clear that the server never saw stays cleared: no incoming, the clear is outgoing', () => {
  // local: q1 was answered at 1000 (server has it), then reset at 2000 while offline
  const server: PostProgress = { q1: { chosen: ['a'], at: 1000 } };
  const local = fromLegacy({}, { q1: 2000 });
  assert.deepEqual(local, { q1: { chosen: [], at: 2000 } });
  assert.deepEqual(winners(server, local), {});
  assert.deepEqual(winners(local, server), { q1: { chosen: [], at: 2000 } });
});

test('a server clear matching the local clear is neither incoming nor outgoing', () => {
  const server: PostProgress = { q1: { chosen: [], at: 2000 } };
  const local = fromLegacy({}, { q1: 2000 });
  assert.deepEqual(winners(server, local), {});
  assert.deepEqual(winners(local, server), {});
});
