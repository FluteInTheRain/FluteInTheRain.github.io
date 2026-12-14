import test from 'node:test';
import assert from 'node:assert/strict';
import { LADDER, ladderHits, sectionsMatch } from './ladder.ts';

const wrap = (en: string, vi = ''): string => `---\ntitle: "x"\n---\nimport X from './x.astro';\n\n<En>\n\n${en}\n\n</En>\n\n<Vi>\n\n${vi}\n\n</Vi>\n`;

test('counts a later-owned term in prose and reports its owner', () => {
  const hits = ladderHits('backend-go-http-request-lifecycle', wrap('Use `pgx` here. Then `pgx` again.'));
  assert.deepEqual(hits, [{ term: 'pgx', owner: 'backend-go-database-access-layer', count: 2 }]);
});

test('ignores fenced code and terminal output', () => {
  const mdx = wrap('Run it.\n\n```go\npgx := 1\n```\n\n<TerminalOutput command="x">\n```text\nredis ready\n```\n</TerminalOutput>');
  assert.deepEqual(ladderHits('backend-go-http-request-lifecycle', mdx), []);
});

test('counts each half on its own and reports the larger count', () => {
  const hits = ladderHits('backend-go-rest-api-design', wrap('A JWT.', 'Một JWT. Hai JWT.'));
  assert.equal(hits[0].count, 2);
});

test('matches whole words only', () => {
  assert.deepEqual(ladderHits('backend-go-http-request-lifecycle', wrap('A queueing theory aside and pgxpool_x.')), []);
});

test('terms owned by the post or earlier posts are free', () => {
  assert.deepEqual(ladderHits('backend-go-database-access-layer', wrap('Each repository uses a seam, a fake and a pool.')), []);
});

test('unknown slug throws', () => {
  assert.throws(() => ladderHits('backend-go-nope', wrap('x')));
});

test('LADDER has 12 posts in spec order, all with backend-go- slugs', () => {
  assert.equal(LADDER.length, 12);
  assert.equal(LADDER[0].slug, 'backend-go-http-request-lifecycle');
  assert.equal(LADDER[4].slug, 'backend-go-testing-strategy');
  assert.equal(LADDER[6].slug, 'backend-go-concurrency-in-a-service');
  assert.ok(LADDER.every((p) => p.slug.startsWith('backend-go-')));
});

test('sectionsMatch compares numbered headings across halves and ignores the end block', () => {
  const same = wrap('## 1. A\n\n## 2. B\n\n## Remember this', '## 1. A\n\n## 2. B\n\n## Cần nhớ');
  assert.equal(sectionsMatch(same), true);
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## 2. B', '## 1. A')), false);
});
