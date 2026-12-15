import test from 'node:test';
import assert from 'node:assert/strict';
import { LADDER, ladderHits, sectionsMatch, structureIssues } from './ladder.ts';

const wrap = (en: string, vi = ''): string =>
  `---\ntitle: "x"\n---\nimport InterviewQ from '../../components/mdx/InterviewQ.astro';\n\n<En>\n\n${en}\n\n</En>\n\n<Vi>\n\n${vi}\n\n</Vi>\n`;

test('LADDER order follows the spec (10 posts, statements 5, ratios 6, dividends 7)', () => {
  const slugs = LADDER.map((p) => p.slug);
  assert.equal(slugs.length, 10);
  assert.equal(slugs[0], 'what-is-a-stock-ownership-dividends');
  assert.equal(slugs[4], 'reading-financial-statements-investors-5-minutes');
  assert.equal(slugs[5], 'pe-pb-roe-valuation-ratios-in-context');
  assert.equal(slugs[6], 'shareholder-rights-dividends-corporate-actions');
  assert.equal(slugs[9], 'portfolio-dca-first-investment-plan');
});

test('ladderHits catches later-owned terms in earlier posts', () => {
  const hits1 = ladderHits('what-is-a-stock-ownership-dividends', wrap('EPS is 5,000 VND. VSDC holds shares.'));
  assert.equal(hits1.some((h) => h.term === 'eps' && h.owner === 'pe-pb-roe-valuation-ratios-in-context'), true);
  assert.equal(hits1.some((h) => h.term === 'vsdc' && h.owner === 'vietnam-stock-market-venues-open-account'), true);

  const hits2 = ladderHits(
    'vietnam-stock-market-venues-open-account',
    wrap('Place an ATO order and watch margin.'),
  );
  assert.equal(hits2.some((h) => h.term === 'ato' && h.owner === 'vietnam-order-types-order-book-ato-atc'), true);
  assert.equal(hits2.some((h) => h.term === 'margin' && h.owner === 'margin-trading-risks-beginner-psychology'), true);
});

test('ladderHits excludes accounting margins from trading margin', () => {
  const mdx = wrap(
    'Gross margin is 32%, net margin is 12%, operating margin is 15%, profit margin is healthy.',
    'Biên lợi nhuận gộp đạt 32%, biên lợi nhuận ròng ổn định.',
  );
  assert.deepEqual(ladderHits('reading-financial-statements-investors-5-minutes', mdx), []);
  assert.deepEqual(ladderHits('pe-pb-roe-valuation-ratios-in-context', mdx), []);
});

test('ladderHits ignores fenced code blocks and owned/earlier terms', () => {
  const mdx = wrap('VSDC holds shares.\n```text\nATO ATC margin\n```', 'VSDC lưu ký.');
  assert.deepEqual(ladderHits('vietnam-stock-market-venues-open-account', mdx), []);
});

test('sectionsMatch checks identical numbered H2 headings in EN and VI', () => {
  assert.equal(
    sectionsMatch(wrap('## 1. A\n\n## 2. B\n\n## Remember this', '## 1. A\n\n## 2. B\n\n## Cần nhớ')),
    true,
  );
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## 2. B', '## 2. B\n\n## 1. A')), false);
  assert.equal(sectionsMatch(wrap('## 1. A\n\n## 2. B', '## 1. A')), false);
});

test('structureIssues checks rule of thumb and end blocks with 5 InterviewQ', () => {
  const q5 = Array.from({ length: 5 }, (_, i) => `<InterviewQ q="Q${i + 1}" label="Check">\n- a\n</InterviewQ>`).join('\n');
  const good = wrap(
    `## 1. A\n\nText.\n\n> **Rule of thumb:** Do A.\n\n## Remember this\n\n1. One\n\n## Check yourself\n\n${q5}`,
    `## 1. A\n\nChữ.\n\n> **Quy tắc bỏ túi:** Làm A.\n\n## Cần nhớ\n\n1. Một\n\n## Tự kiểm tra\n\n${q5}`,
  );
  assert.deepEqual(structureIssues(good), []);

  const bad = wrap('## 1. A\n\nMissing rule.\n\n## Remember this', '## 1. A\n\nThiếu quy tắc.');
  const issues = structureIssues(bad);
  assert.equal(issues.length >= 4, true);
});
