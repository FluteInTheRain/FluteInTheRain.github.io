import test from 'node:test';
import assert from 'node:assert/strict';
import { ladderHits, sectionsMatch } from './ladder.ts';

const wrap = (en: string, vi = ''): string => `---\ntitle: "x"\n---\n\n<En>\n\n${en}\n\n</En>\n\n<Vi>\n\n${vi}\n\n</Vi>\n`;

test('counts a later-owned term and reports its owner', () => {
  assert.deepEqual(ladderHits('fe-html', wrap('A closure helps. Another closure.')), [{ term: 'closure', owner: 'fe-javascript-language', count: 2 }]);
});

test('terms owned by the post or earlier posts are free, and code blocks are ignored', () => {
  assert.deepEqual(ladderHits('fe-html', wrap('ARIA and CORS.\n\n```css\na { z-index: 1 }\n```')), []);
});

test('unknown slug throws', () => {
  assert.throws(() => ladderHits('fe-nope', ''), /unknown fe post: fe-nope/);
});

test('sectionsMatch needs the same section numbers in both halves', () => {
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## Remember this', '## 1. B\n\n## Cần nhớ')), true);
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## 2. C', '## 1. B')), false);
});
