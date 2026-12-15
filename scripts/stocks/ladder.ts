// Ladder check for the stocks-basics series: no post may lean on a concept a later post teaches.
// LADDER lists the 10 posts in reading order with the terms each one owns.
// Spec: docs/superpowers/specs/2026-12-14-stocks-basics-ladder-rewrite-design.md
// usage: node scripts/stocks/ladder.ts <slug>... | --all [--strict]
import fs from 'node:fs';

export interface LadderPost { slug: string; terms: RegExp[] }
export interface LadderHit { term: string; owner: string; count: number }

const t = (...words: string[]): RegExp[] =>
  words.map((w) => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${w})(?![\\p{L}\\p{N}_])`, 'giu'));

export const LADDER: LadderPost[] = [
  { slug: 'what-is-a-stock-ownership-dividends', terms: [] },
  {
    slug: 'vietnam-stock-market-venues-open-account',
    terms: t('VSDC', 'HNX', 'UPCoM', 'biên độ', 'daily price limit'),
  },
  {
    slug: 'vietnam-order-types-order-book-ato-atc',
    terms: t('ATO', 'ATC', 'LO', 'MP', 'MTL', 'MAK', 'MOK', 'order book', 'sổ lệnh', 'spread'),
  },
  {
    slug: 'stock-fees-taxes-settlement-t2-vsd',
    terms: t('T\\+2(?:\\.5)?', 'thanh toán bù trừ', 'sell tax', 'thuế bán'),
  },
  {
    slug: 'reading-financial-statements-investors-5-minutes',
    terms: t(
      'BCTC',
      'balance sheet',
      'bảng cân đối',
      'income statement',
      'báo cáo kết quả kinh doanh',
      'cash flow',
      'CFO',
      'lưu chuyển tiền tệ',
    ),
  },
  {
    slug: 'pe-pb-roe-valuation-ratios-in-context',
    terms: t('EPS', 'P\\/E', 'P\\/B', 'ROE', 'DuPont', 'book value', 'giá trị sổ sách'),
  },
  {
    slug: 'shareholder-rights-dividends-corporate-actions',
    terms: t(
      'par value',
      'mệnh giá',
      'ex-date',
      'ex-dividend',
      'GDKHQ',
      'ngày giao dịch không hưởng quyền',
      'record date',
      'ngày ĐKCC',
      'stock dividend',
      'cổ tức (?:bằng )?cổ phiếu',
      'rights issue',
      'quyền mua',
      'ESOP',
      'dilution',
      'pha loãng',
    ),
  },
  {
    slug: 'macro-industry-what-moves-stock-prices',
    terms: t('SBV', 'NHNN', 'Fed', 'lãi suất điều hành', 'exchange rate', 'tỷ giá'),
  },
  {
    slug: 'margin-trading-risks-beginner-psychology',
    terms: [
      // Exclude accounting terms (gross/net/operating/profit margin, biên lợi nhuận)
      new RegExp('(?<![\\p{L}\\p{N}_])(?<!(?:gross|net|operating|profit)\\s+)margin(?![\\p{L}\\p{N}_])', 'giu'),
      ...t('call margin', 'force[- ]?sell', 'FOMO'),
    ],
  },
  {
    slug: 'portfolio-dca-first-investment-plan',
    terms: t('DCA', 'position siz(?:e|ing)', 'tỷ trọng danh mục'),
  },
];

const body = (mdx: string): string => mdx.replace(/^---[\s\S]*?\n---\n/, '').replace(/^import .*$/gm, '');
const half = (mdx: string, tag: 'En' | 'Vi'): string =>
  [...body(mdx).matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).join('\n');
const prose = (s: string): string => s.replace(/```[\s\S]*?```/g, ' ');

export function ladderHits(slug: string, mdx: string): LadderHit[] {
  const at = LADDER.findIndex((p) => p.slug === slug);
  if (at < 0) throw new Error(`unknown stocks-basics post: ${slug}`);
  const halves = [prose(half(mdx, 'En')), prose(half(mdx, 'Vi'))];
  const hits: LadderHit[] = [];
  for (const later of LADDER.slice(at + 1)) {
    for (const re of later.terms) {
      const found = halves.map((h) => h.match(re) ?? []);
      const count = Math.max(...found.map((f) => f.length));
      if (count) hits.push({ term: found.flat()[0].toLowerCase(), owner: later.slug, count });
    }
  }
  return hits;
}

const END_HEADINGS = /^(Remember this|Cần nhớ|Check yourself|Tự kiểm tra)(\s|$)/;

const numbers = (s: string): (string | null)[] =>
  [...s.matchAll(/^## (.+)$/gm)]
    .map((m) => m[1].trim())
    .filter((h) => !END_HEADINGS.test(h))
    .map((h) => h.match(/^(\d+)\.\s/)?.[1] ?? null);

export function sectionsMatch(mdx: string): boolean {
  const en = numbers(half(mdx, 'En'));
  const vi = numbers(half(mdx, 'Vi'));
  return en.length > 0 && en.length === vi.length && en.every((n, i) => n !== null && n === vi[i]);
}

function splitNumberedSections(text: string): { heading: string; body: string }[] {
  const matches = [...text.matchAll(/^## (\d+\.\s.+)$/gm)];
  const out: { heading: string; body: string }[] = [];
  for (let i = 0; i < matches.length; i++) {
    const start = (matches[i].index ?? 0) + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index ?? text.length : text.length;
    // Cut off at end headings if this is the last numbered section
    let secBody = text.slice(start, end);
    const endHeadingMatch = secBody.match(/^## (?:Remember this|Cần nhớ|Check yourself|Tự kiểm tra)\b/m);
    if (endHeadingMatch && endHeadingMatch.index !== undefined) {
      secBody = secBody.slice(0, endHeadingMatch.index);
    }
    out.push({ heading: matches[i][1], body: secBody });
  }
  return out;
}

export function structureIssues(mdx: string): string[] {
  const issues: string[] = [];
  const en = half(mdx, 'En');
  const vi = half(mdx, 'Vi');

  for (const sec of splitNumberedSections(en)) {
    if (!/>\s*\*\*Rule of thumb:\*\*/.test(sec.body)) {
      issues.push(`EN section "${sec.heading}" missing > **Rule of thumb:**`);
    }
  }
  for (const sec of splitNumberedSections(vi)) {
    if (!/>\s*\*\*Quy tắc bỏ túi:\*\*/.test(sec.body)) {
      issues.push(`VI section "${sec.heading}" missing > **Quy tắc bỏ túi:**`);
    }
  }

  if (!/^## Remember this(?:\s|$)/m.test(en)) issues.push('EN missing ## Remember this');
  if (!/^## Check yourself(?:\s|$)/m.test(en)) issues.push('EN missing ## Check yourself');
  if (!/^## Cần nhớ(?:\s|$)/m.test(vi)) issues.push('VI missing ## Cần nhớ');
  if (!/^## Tự kiểm tra(?:\s|$)/m.test(vi)) issues.push('VI missing ## Tự kiểm tra');

  const enCheck = en.split(/^## Check yourself(?:\s|$)/m)[1] ?? '';
  const viCheck = vi.split(/^## Tự kiểm tra(?:\s|$)/m)[1] ?? '';
  const enQ = (enCheck.match(/<InterviewQ\b/g) ?? []).length;
  const viQ = (viCheck.match(/<InterviewQ\b/g) ?? []).length;
  if (enQ !== 5) issues.push(`EN Check yourself has ${enQ} <InterviewQ> (expected 5)`);
  if (viQ !== 5) issues.push(`VI Tự kiểm tra has ${viQ} <InterviewQ> (expected 5)`);

  return issues;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const useAll = args.includes('--all');
  const slugs = useAll ? LADDER.map((p) => p.slug) : args.filter((a) => !a.startsWith('--'));
  if (!slugs.length) {
    console.error('usage: node scripts/stocks/ladder.ts <slug>... | --all [--strict]');
    process.exit(2);
  }
  let ok = true;
  for (const slug of slugs) {
    const mdx = fs.readFileSync(`src/content/blog/${slug}.mdx`, 'utf8');
    const hits = ladderHits(slug, mdx);
    const sections = sectionsMatch(mdx);
    const issues = structureIssues(mdx);
    const bad = hits.filter((h) => h.count > 1);
    if (bad.length || (strict && (!sections || issues.length > 0))) ok = false;
    console.log(
      `${slug}: ${hits.length ? '' : 'no later terms'}${sections ? '' : ' [EN/VI numbered sections differ]'}${issues.length ? ` [${issues.length} structure issues]` : ''}`,
    );
    for (const h of hits) console.log(`  ${h.count > 1 ? 'FAIL' : 'gloss'} ${h.term} ×${h.count} (owned by ${h.owner})`);
    if (strict) {
      for (const iss of issues) console.log(`  FAIL ${iss}`);
    }
  }
  process.exit(ok ? 0 : 1);
}
