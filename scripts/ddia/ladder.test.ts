import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ORDER, earlyUses, parity } from './ladder.ts';

const wrap = (en: string, vi = '') => `---\ntitle: x\n---\n<En>\n${en}\n</En>\n<Vi>\n${vi}\n</Vi>\n`;

test('ORDER has 14 slugs and every src/content/blog/<slug>.mdx exists', () => {
  assert.equal(ORDER.length, 14);
  assert.equal(new Set(ORDER).size, 14);
  for (const s of ORDER) assert.ok(fs.existsSync(`src/content/blog/${s}.mdx`), s);
});

test('earlyUses finds "quorum" in post 2 text and nothing for the same text at post 6', () => {
  const mdx = wrap('## 1. A\n\nWe need a quorum here.');
  const hits = earlyUses(mdx, 2);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].term, 'quorum');
  assert.equal(hits[0].line, 7);
  assert.deepEqual(earlyUses(mdx, 6), []);
});

test('earlyUses concatenates many <En> blocks and keeps real line numbers', () => {
  const mdx = '---\n---\n<En>\nPlain.\n</En>\n\n<Vi>\nx\n</Vi>\n\n<En>\nA quorum.\n</En>\n';
  const hits = earlyUses(mdx, 2);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].line, 12);
});

test('earlyUses ignores text after "## Remember this" and the <Vi> half', () => {
  const mdx = wrap('## 1. A\n\nPlain.\n\n## Remember this\n\n1. quorum', 'Vi: quorum, Raft');
  assert.deepEqual(earlyUses(mdx, 2), []);
});

const half = (n: number) => Array.from({ length: n }, (_, i) => `## ${i + 1}. T\n\ntext\n\n> **Say it in an interview:** x`).join('\n\n');
test('parity reports a Vi half with one heading fewer', () => {
  const mdx = wrap(half(3), half(2).replaceAll('Say it in an interview', 'Điểm cần nhớ khi phỏng vấn'));
  const p = parity(mdx);
  assert.ok(p.some((x) => /heading/i.test(x)), p.join('|'));
});
