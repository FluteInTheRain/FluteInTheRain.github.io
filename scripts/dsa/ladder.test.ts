import test from 'node:test';
import assert from 'node:assert/strict';
import { LADDER, ladderHits, sectionsMatch } from './ladder.ts';

const wrap = (en: string, vi = ''): string => `---\ntitle: "x"\n---\nimport X from './x.astro';\n\n<En>\n\n${en}\n\n</En>\n\n<Vi>\n\n${vi}\n\n</Vi>\n`;

test('counts a later-owned term in prose and reports its owner', () => {
  const hits = ladderHits('dsa-arrays-sets-binary-search', wrap('A hash table. Another hash table.'));
  assert.deepEqual(hits, [{ term: 'hash table', owner: 'dsa-hash-tables', count: 2 }]);
});

test('ignores fenced code and terminal output', () => {
  const mdx = wrap('Run it.\n\n```python\nstack = []\n```\n\n<TerminalOutput command="x">\n```text\nqueue empty\n```\n</TerminalOutput>');
  assert.deepEqual(ladderHits('dsa-arrays-sets-binary-search', mdx), []);
});

test('Big O with parentheses is matched as a term', () => {
  const hits = ladderHits('dsa-arrays-sets-binary-search', wrap('It is O(log N). Still O(log N).'));
  assert.ok(hits.some((h) => h.owner === 'dsa-big-o' && h.count === 2));
});

test('the verb "tries" is not the data structure', () => {
  assert.deepEqual(ladderHits('dsa-arrays-sets-binary-search', wrap('The search tries each item.')), []);
});

test('terms owned by the post or earlier posts are free', () => {
  assert.deepEqual(ladderHits('dsa-heaps', wrap('A heap is a binary tree; a linked list and a hash table are older.')), []);
});

test('unknown slug throws', () => {
  assert.throws(() => ladderHits('dsa-nope', wrap('x')));
});

test('LADDER has 15 posts in spec order, all with dsa- slugs', () => {
  assert.equal(LADDER.length, 15);
  assert.equal(LADDER[0].slug, 'dsa-arrays-sets-binary-search');
  assert.equal(LADDER[13].slug, 'dsa-space-and-optimization');
  assert.equal(LADDER[14].slug, 'dsa-interview-arrays-strings');
  assert.ok(LADDER.every((p) => p.slug.startsWith('dsa-')));
});

test('sectionsMatch compares numbered headings across halves and ignores the end block', () => {
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## Remember this', '## 1. A\n\n## Cần nhớ')), true);
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## 2. B', '## 1. A')), false);
});

test('interview patterns belong to the interview post', () => {
  assert.deepEqual(ladderHits('dsa-hash-tables', wrap('Use a sliding window.')), [{ term: 'sliding window', owner: 'dsa-interview-arrays-strings', count: 1 }]);
});
