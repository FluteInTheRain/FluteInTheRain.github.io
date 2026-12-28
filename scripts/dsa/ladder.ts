// Ladder check for the Data Structures and Algorithms series (dsa-*): no post may lean on a concept a later post teaches.
// LADDER lists the posts in reading order with the terms each one owns (spec: docs/superpowers/specs/2026-12-18-dsa-series-design.md).
// ladderHits counts, in the prose of a post
// (inside <En>/<Vi>, fenced code and <TerminalOutput> removed, inline code kept), every term owned by a later post.
// One plain gloss per half is allowed, so the CLI fails only when a later term is used more than once in a half.
// usage: node scripts/dsa/ladder.ts <slug>...   (exit 1 when a later term appears twice or EN/VI sections differ)
import fs from 'node:fs';

export interface LadderPost { slug: string; terms: RegExp[] }
export interface LadderHit { term: string; owner: string; count: number }

const t = (...words: string[]): RegExp[] => words.map((w) => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${w})(?![\\p{L}\\p{N}_])`, 'giu'));

export const LADDER: LadderPost[] = [
  { slug: 'dsa-arrays-sets-binary-search', terms: t('binary search', 'linear search', 'ordered arrays?') },
  { slug: 'dsa-big-o', terms: t('Big O', 'O\\(log N\\)', 'O\\(N²\\)', 'O\\(N\\^2\\)', 'time complexity') },
  { slug: 'dsa-simple-sorts', terms: t('bubble sort', 'selection sort', 'insertion sort', 'worst case', 'average case', 'best case') },
  { slug: 'dsa-hash-tables', terms: t('hash tables?', 'hash functions?', 'collisions?', 'load factor') },
  { slug: 'dsa-stacks-queues', terms: t('stacks?', 'queues?', 'LIFO', 'FIFO', 'abstract data types?') },
  { slug: 'dsa-recursion', terms: t('recursion', 'recursive(?:ly)?', 'base case', 'call stack') },
  { slug: 'dsa-dynamic-programming', terms: t('dynamic programming', 'memoi[sz]ation', 'memoi[sz]e', 'bottom-up') },
  { slug: 'dsa-quicksort-quickselect', terms: t('quicksort', 'quickselect', 'partition(?:ing|s)?', 'pivots?', 'O\\(N log N\\)') },
  { slug: 'dsa-linked-lists', terms: t('linked lists?', 'nodes?', 'doubly linked') },
  { slug: 'dsa-binary-search-trees', terms: t('binary search trees?', 'BSTs?', 'binary trees?', 'in-order traversal') },
  { slug: 'dsa-heaps', terms: t('heaps?', 'priority queues?', 'heapify') },
  { slug: 'dsa-tries', terms: t('trie', 'autocomplete', 'prefix trees?') },
  { slug: 'dsa-graphs', terms: t('graphs?', 'vertex', 'vertices', 'edges?', 'BFS', 'DFS', 'breadth-first', 'depth-first', 'Dijkstra') },
  { slug: 'dsa-space-and-optimization', terms: t('space complexity', 'auxiliary space') },
  { slug: 'dsa-interview-arrays-hashing', terms: [] },
  { slug: 'dsa-interview-strings', terms: [] },
  { slug: 'dsa-interview-sorting-heaps', terms: [] },
  { slug: 'dsa-interview-trees-graphs', terms: [] },
  { slug: 'dsa-interview-dynamic-programming', terms: [] },
  { slug: 'dsa-mock-interview', terms: [] },
];

const body = (mdx: string): string => mdx.replace(/^---[\s\S]*?\n---\n/, '').replace(/^import .*$/gm, '');
const half = (mdx: string, tag: 'En' | 'Vi'): string =>
  [...body(mdx).matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).join('\n');
const prose = (s: string): string =>
  s.replace(/```[\s\S]*?```/g, ' ').replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ');

export function ladderHits(slug: string, mdx: string): LadderHit[] {
  const at = LADDER.findIndex((p) => p.slug === slug);
  if (at < 0) throw new Error(`unknown dsa post: ${slug}`);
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
  if (!slugs.length) { console.error('usage: node scripts/dsa/ladder.ts <slug>...'); process.exit(2); }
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
