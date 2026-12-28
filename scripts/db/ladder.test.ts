import test from 'node:test';
import assert from 'node:assert/strict';
import { LADDER, ladderHits, sectionsMatch } from './ladder.ts';

const wrap = (en: string, vi = ''): string => `---\ntitle: "x"\n---\nimport X from './x.astro';\n\n<En>\n\n${en}\n\n</En>\n\n<Vi>\n\n${vi}\n\n</Vi>\n`;

test('counts a later-owned term in prose and reports its owner', () => {
  const hits = ladderHits('db-relational-model', wrap('An index helps. Another index.'));
  assert.deepEqual(hits, [{ term: 'index', owner: 'db-indexes', count: 2 }]);
});

test('one gloss per half passes with count 1', () => {
  const hits = ladderHits('db-relational-model', wrap('An index helps.', 'Một index giúp.'));
  assert.equal(hits.length, 1);
  assert.equal(hits[0].count, 1);
});

test('ignores fenced code and terminal output', () => {
  const mdx = wrap('Run it.\n\n```sql\nCREATE INDEX ix ON t(a);\n```\n\n<TerminalOutput command="x">\n```text\nindex scan\n```\n</TerminalOutput>');
  assert.deepEqual(ladderHits('db-relational-model', mdx), []);
});

test('terms owned by the post or earlier posts are free', () => {
  assert.deepEqual(ladderHits('db-recovery', wrap('A transaction and a deadlock.')), []);
});

test('unknown slug throws', () => {
  assert.throws(() => ladderHits('db-nope', ''), /unknown db post: db-nope/);
});

test('LADDER has the 20 slugs in spec order', () => {
  assert.deepEqual(LADDER.map((p) => p.slug), [
    'db-relational-model', 'db-sql-basics', 'db-joins-aggregates', 'db-constraints-views', 'db-sql-from-code',
    'db-er-design', 'db-normalization', 'db-storage-pages', 'db-indexes', 'db-query-processing',
    'db-query-optimization', 'db-transactions', 'db-concurrency', 'db-recovery',
    'db-interview-duplicate-signups', 'db-interview-schema-design', 'db-interview-incidents',
    'db-interview-review-sql-design', 'db-interview-review-engine', 'db-mock-interview',
  ]);
});

test('sectionsMatch compares numbered headings across halves and ignores the end block', () => {
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## Remember this', '## 1. A\n\n## Cần nhớ')), true);
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## 2. B', '## 1. A')), false);
});
