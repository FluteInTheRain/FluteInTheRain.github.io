// Ladder check for the Database series (db-*): no post may lean on a concept a later post teaches.
// LADDER lists the 20 posts in reading order with the terms each one owns (spec: docs/superpowers/specs/2026-12-21-db-series-design.md).
// ladderHits counts, in the prose of a post
// (inside <En>/<Vi>, fenced code and <TerminalOutput> removed, inline code kept), every term owned by a later post.
// One plain gloss per half is allowed, so the CLI fails only when a later term is used more than once in a half.
// usage: node scripts/db/ladder.ts <slug>...   (exit 1 when a later term appears twice or EN/VI sections differ)
import fs from 'node:fs';

export interface LadderPost { slug: string; terms: RegExp[] }
export interface LadderHit { term: string; owner: string; count: number }

const t = (...words: string[]): RegExp[] => words.map((w) => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${w})(?![\\p{L}\\p{N}_])`, 'giu'));

export const LADDER: LadderPost[] = [
  { slug: 'db-relational-model', terms: t('relational model', 'primary keys?', 'foreign keys?', 'candidate keys?', 'super ?keys?') },
  { slug: 'db-sql-basics', terms: t('three-valued logic', 'DDL', 'DML') },
  { slug: 'db-joins-aggregates', terms: t('outer joins?', 'left joins?', 'GROUP BY', 'HAVING', 'window functions?', 'correlated subquer(?:y|ies)') },
  { slug: 'db-constraints-views', terms: t('materiali[sz]ed views?', 'CHECK constraints?', 'ON DELETE', 'GRANT') },
  { slug: 'db-sql-from-code', terms: t('prepared statements?', 'SQL injection', 'triggers?', 'stored procedures?') },
  { slug: 'db-er-design', terms: t('E-?R diagrams?', 'E-?R model', 'weak entit(?:y|ies)', 'junction tables?') },
  { slug: 'db-normalization', terms: t('functional dependenc(?:y|ies)', '[123]NF', 'BCNF', 'normal forms?', 'normali[sz]ation', 'denormali[sz]\\w*') },
  { slug: 'db-storage-pages', terms: t('buffer pool', 'heap files?', 'column stores?', 'columnar') },
  { slug: 'db-indexes', terms: t('index(?:es)?', 'B\\+ ?trees?', 'covering index(?:es)?', 'composite index(?:es)?', 'selectivity') },
  { slug: 'db-query-processing', terms: t('query plans?', 'EXPLAIN', 'hash joins?', 'nested-loop joins?', 'merge joins?', 'sequential scans?') },
  { slug: 'db-query-optimization', terms: t('query optimi[sz]er', 'cost-based', 'cardinality estimates?', 'N\\+1') },
  { slug: 'db-transactions', terms: t('transactions?', 'ACID', 'isolation levels?', 'serializab\\w*', 'dirty reads?', 'phantoms?', 'lost updates?') },
  { slug: 'db-concurrency', terms: t('two-phase locking', '2PL', 'deadlocks?', 'MVCC', 'snapshot isolation', 'write skew', 'FOR UPDATE') },
  { slug: 'db-recovery', terms: t('WAL', 'write-ahead log(?:ging)?', 'checkpoints?', 'fsync', 'point-in-time recovery') },
  // Interview posts (docs/superpowers/specs/2026-12-24-db-interview-posts-design.md) own no terms: they may use all of the above.
  { slug: 'db-interview-duplicate-signups', terms: [] },
  { slug: 'db-interview-schema-design', terms: [] },
  { slug: 'db-interview-incidents', terms: [] },
  { slug: 'db-interview-review-sql-design', terms: [] },
  { slug: 'db-interview-review-engine', terms: [] },
  { slug: 'db-mock-interview', terms: [] },
];

const body = (mdx: string): string => mdx.replace(/^---[\s\S]*?\n---\n/, '').replace(/^import .*$/gm, '');
const half = (mdx: string, tag: 'En' | 'Vi'): string =>
  [...body(mdx).matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).join('\n');
const prose = (s: string): string =>
  s.replace(/```[\s\S]*?```/g, ' ').replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ');

export function ladderHits(slug: string, mdx: string): LadderHit[] {
  const at = LADDER.findIndex((p) => p.slug === slug);
  if (at < 0) throw new Error(`unknown db post: ${slug}`);
  // Each half is counted on its own: a one-clause gloss is written once in EN and once in VI.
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

const END_HEADINGS = /^(Remember this|Cần nhớ|Asked in interviews|Câu hỏi phỏng vấn)(\s|$)/;

const numbers = (s: string): (string | null)[] =>
  [...s.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim()).filter((h) => !END_HEADINGS.test(h)).map((h) => h.match(/^(\d+)\.\s/)?.[1] ?? null);

export function sectionsMatch(mdx: string): boolean {
  const en = numbers(half(mdx, 'En'));
  const vi = numbers(half(mdx, 'Vi'));
  return en.length === vi.length && en.every((n, i) => n !== null && n === vi[i]);
}

if (import.meta.main) {
  const slugs = process.argv.slice(2);
  if (!slugs.length) { console.error('usage: node scripts/db/ladder.ts <slug>...'); process.exit(2); }
  let ok = true;
  for (const slug of slugs) {
    const mdx = fs.readFileSync(`src/content/blog/${slug}.mdx`, 'utf8');
    const hits = ladderHits(slug, mdx);
    const sections = sectionsMatch(mdx);
    const bad = hits.filter((h) => h.count > 1);
    if (bad.length || !sections) ok = false;
    console.log(`${slug}: ${hits.length ? '' : 'no later terms'}${sections ? '' : ' [EN/VI numbered sections differ]'}`);
    for (const h of hits) console.log(`  ${h.count > 1 ? 'FAIL' : 'gloss'} ${h.term} ×${h.count} (owned by ${h.owner})`);
  }
  process.exit(ok ? 0 : 1);
}
