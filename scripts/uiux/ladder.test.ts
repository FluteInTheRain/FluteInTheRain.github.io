import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORDER, earlyUses, parity } from './ladder.ts';

const wrap = (en: string, vi = '') => `---\ntitle: x\n---\n<En>\n${en}\n</En>\n<Vi>\n${vi}\n</Vi>\n`;

test('ORDER has 9 unique slugs', () => {
  assert.equal(ORDER.length, 9);
  assert.equal(new Set(ORDER).size, 9);
});

test('earlyUses finds "type scale" in post 3 text', () => {
  const hits = earlyUses(wrap('## 1. A\n\nPick sizes from a type scale.'), 3);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].term, 'type scale');
  assert.equal(hits[0].line, 7);
});

test('earlyUses finds nothing for the same text at post 4', () => {
  assert.deepEqual(earlyUses(wrap('## 1. A\n\nPick sizes from a type scale.'), 4), []);
});

test('earlyUses ignores text after "## Remember this", code fences, and <Vi>', () => {
  const mdx = wrap(
    '## 1. A\n\nPlain.\n\n```css\n/* type scale, box-shadow */\n```\n\n## Remember this\n\n1. type scale',
    'Vi: type scale, box-shadow',
  );
  assert.deepEqual(earlyUses(mdx, 1), []);
});

const half = (n: number, vi = false) => {
  const say = vi ? 'Điểm cần nhớ khi phỏng vấn' : 'Say it in an interview';
  const rem = vi ? 'Cần nhớ' : 'Remember this';
  const ask = vi ? 'Câu hỏi phỏng vấn' : 'Asked in interviews';
  const sections = Array.from({ length: n }, (_, i) => `## ${i + 1}. T\n\ntext\n\n> **${say}:** x`).join('\n\n');
  const qs = Array.from({ length: 5 }, (_, i) => `<InterviewQ q="Q${i + 1}">hint</InterviewQ>`).join('\n');
  return `${sections}\n\n## ${rem}\n\n1. One\n\n## ${ask}\n\n${qs}`;
};

test('parity passes for matching 6-section EN and VI halves with 5 InterviewQ', () => {
  assert.deepEqual(parity(wrap(half(6, false), half(6, true))), []);
});

test('parity reports a Vi half with one heading fewer', () => {
  const p = parity(wrap(half(3, false), half(2, true)));
  assert.ok(p.some((x) => /heading/i.test(x)), p.join('|'));
});

test('parity rejects Check yourself / Tự ôn', () => {
  const p = parity(wrap(`${half(2, false)}\n\n## Check yourself\n\n- Q`, half(2, true)));
  assert.ok(p.some((x) => /2 sections/i.test(x)), p.join('|'));
});
