// Ladder check for the Go series: no post may lean on a concept a later post teaches.
// LADDER lists the 13 posts in reading order with the terms each one owns. ladderHits counts, in the prose of a post
// (inside <En>/<Vi>, fenced code and <TerminalOutput> removed, inline code kept), every term owned by a later post.
// The spec allows one plain gloss per post, so the CLI fails only when a term is used more than once.
// Spec: docs/superpowers/specs/2026-12-14-go-series-ladder-rewrite-design.md
// usage: node scripts/go/ladder.ts <slug>...   (exit 1 when a later term appears twice or EN/VI sections differ)
import fs from 'node:fs';

export interface LadderPost { slug: string; terms: RegExp[] }
export interface LadderHit { term: string; owner: string; count: number }

const t = (...words: string[]): RegExp[] => words.map((w) => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${w})(?![\\p{L}\\p{N}_])`, 'giu'));

export const LADDER: LadderPost[] = [
  { slug: 'go-first-program-modules-packages', terms: t('pointers?', 'con trỏ', 'panics?') },
  { slug: 'go-slices-maps-strings', terms: t('slices?', 'maps?', 'runes?') },
  { slug: 'go-structs-methods-interfaces', terms: t('interfaces?', 'methods?', 'receivers?', 'embedding', 'generics?') },
  { slug: 'go-errors-defer-panic', terms: t('defer', 'recover', 'errors\\.Is', 'errors\\.As') },
  { slug: 'go-goroutines-channels-select', terms: t('goroutines?', 'channels?', '`select`', 'select statements?', 'deadlocks?') },
  { slug: 'go-context-timeouts-mutexes', terms: t('context\\.\\w+', '`context`', 'mutex(es)?', 'data races?', 'WaitGroup', 'atomic') },
  { slug: 'go-concurrency-patterns-worker-pools-pipelines', terms: t('worker pools?', 'pipelines?', 'errgroup', 'backpressure') },
  { slug: 'go-testing-table-tests', terms: t('table tests?', 'subtests?', 't\\.Parallel') },
  { slug: 'go-http-service-net-http-json-middleware', terms: t('middleware', 'handlers?', 'http\\.Server') },
  {
    slug: 'go-runtime-scheduler-memory-gc',
    terms: t('heap', 'escape analysis', 'garbage collect(or|ion)', 'GC', 'scheduler', 'GOMAXPROCS', 'bộ gom rác'),
  },
  { slug: 'go-benchmarking-and-profiling', terms: t('benchmarks?', 'pprof', 'flame graphs?', 'profil(e|es|ing)') },
  { slug: 'go-optimization-when-and-how', terms: t('sync\\.Pool') },
  { slug: 'go-interview-questions-output-live-coding', terms: [] },
];

const body = (mdx: string): string => mdx.replace(/^---[\s\S]*?\n---\n/, '').replace(/^import .*$/gm, '');
const half = (mdx: string, tag: 'En' | 'Vi'): string =>
  [...body(mdx).matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).join('\n');
const prose = (s: string): string =>
  s.replace(/```[\s\S]*?```/g, ' ').replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ');

export function ladderHits(slug: string, mdx: string): LadderHit[] {
  const at = LADDER.findIndex((p) => p.slug === slug);
  if (at < 0) throw new Error(`unknown Go post: ${slug}`);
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
  if (!slugs.length) { console.error('usage: node scripts/go/ladder.ts <slug>...'); process.exit(2); }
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
