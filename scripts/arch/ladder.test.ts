import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ORDER, earlyUses, parity } from './ladder.ts';

const post = (slug: string) => fs.readFileSync(`src/content/blog/arch-${slug}.mdx`, 'utf8');
const wrap = (en: string, vi = '') => `---\ntitle: x\n---\n<En>\n${en}\n</En>\n<Vi>\n${vi}\n</Vi>\n`;

test('ORDER has 21 slugs and every src/content/blog/arch-<slug>.mdx exists', () => {
  assert.equal(ORDER.length, 21);
  assert.equal(new Set(ORDER).size, 21);
  for (const s of ORDER) assert.ok(fs.existsSync(`src/content/blog/arch-${s}.mdx`), s);
});

test('earlyUses finds "fitness function" in post 3 text', () => {
  const hits = earlyUses(wrap('## 1. A\n\nWe add a fitness function here.'), 3);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].term, 'fitness function');
  assert.equal(hits[0].line, 7);
});

test('earlyUses finds nothing for the same text at post 7', () => {
  assert.deepEqual(earlyUses(wrap('## 1. A\n\nWe add a fitness function here.'), 7), []);
});

test('earlyUses ignores text after "## Remember this" and the <Vi> half', () => {
  const mdx = wrap('## 1. A\n\nPlain.\n\n## Remember this\n\n1. fitness function', 'Vi: fitness function, ADR');
  assert.deepEqual(earlyUses(mdx, 3), []);
});

const half = (n: number) => Array.from({ length: n }, (_, i) => `## ${i + 1}. T\n\ntext\n\n> **Say it in an interview:** x`).join('\n\n');
test('parity reports a Vi half with one heading fewer', () => {
  const mdx = wrap(half(3), half(2).replaceAll('Say it in an interview', 'Điểm cần nhớ khi phỏng vấn'));
  const p = parity(mdx);
  assert.ok(p.some((x) => /heading/i.test(x)), p.join('|'));
});

test('parity is empty for arch-big-picture', () => {
  assert.deepEqual(parity(post('big-picture')), []);
});
