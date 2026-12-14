import test from 'node:test';
import assert from 'node:assert/strict';
import { LADDER, ladderHits, sectionsMatch } from './ladder.ts';

const wrap = (en: string, vi = ''): string => `---\ntitle: "x"\n---\nimport X from './x.astro';\n\n<En>\n\n${en}\n\n</En>\n\n<Vi>\n\n${vi}\n\n</Vi>\n`;

test('counts a later-owned term in prose but not in fenced code', () => {
  const mdx = wrap('The heap grows.\n\n```go\nheap := 1\n```');
  assert.deepEqual(ladderHits('go-slices-maps-strings', mdx), [
    { term: 'heap', owner: 'go-runtime-scheduler-memory-gc', count: 1 },
  ]);
});

test('ignores terminal output blocks', () => {
  const mdx = wrap('Run it.\n\n<TerminalOutput command="go run .">\n```text\ngoroutine 1 [running]\n```\n</TerminalOutput>');
  assert.deepEqual(ladderHits('go-first-program-modules-packages', mdx), []);
});

test('keeps inline code', () => {
  const hits = ladderHits('go-first-program-modules-packages', wrap('A `defer` runs later.'));
  assert.equal(hits.length, 1);
  assert.equal(hits[0].owner, 'go-errors-defer-panic');
});

test('counts each half on its own and reports the larger count', () => {
  const one = ladderHits('go-slices-maps-strings', wrap('A goroutine.', 'Một goroutine.'));
  assert.deepEqual(one, [{ term: 'goroutine', owner: 'go-goroutines-channels-select', count: 1 }]);
  const two = ladderHits('go-slices-maps-strings', wrap('A goroutine. Two goroutines.', 'Một goroutine.'));
  assert.equal(two[0].count, 2);
});

test('matches whole words only', () => {
  assert.deepEqual(ladderHits('go-first-program-modules-packages', wrap('Mapping names to slices_x and remapped.')), []);
});

test('ignores terms the post owns or earlier posts own', () => {
  assert.deepEqual(ladderHits('go-context-timeouts-mutexes', wrap('Each goroutine gets a context and a slice.')), []);
});

test('LADDER order follows the spec', () => {
  const slugs = LADDER.map((p) => p.slug);
  assert.equal(slugs.length, 13);
  assert.equal(slugs[0], 'go-first-program-modules-packages');
  assert.equal(slugs[7], 'go-testing-table-tests');
  assert.equal(slugs[8], 'go-http-service-net-http-json-middleware');
  assert.equal(slugs[9], 'go-runtime-scheduler-memory-gc');
  assert.equal(slugs[12], 'go-interview-questions-output-live-coding');
});

test('unknown slug throws', () => {
  assert.throws(() => ladderHits('go-nope', wrap('x')), /unknown/);
});

test('sectionsMatch: same numbered headings in both halves', () => {
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## 2. B\n\n## Remember this', '## 1. A\n\n## 2. B\n\n## Cần nhớ')), true);
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## 2. B', '## 2. B\n\n## 1. A')), false);
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## 2. B', '## 1. A')), false);
  assert.equal(sectionsMatch(wrap('## What is A?', '## A là gì?')), false);
});
