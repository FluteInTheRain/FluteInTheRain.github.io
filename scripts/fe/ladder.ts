// Ladder check for the Frontend series (fe-*): no post may lean on a concept a later post teaches.
// LADDER lists the 8 posts in reading order with the terms each one owns (spec: docs/superpowers/specs/2026-12-28-frontend-foundations-react-design.md).
// ladderHits counts, in the prose of a post
// (inside <En>/<Vi>, fenced code and <TerminalOutput> removed, inline code kept), every term owned by a later post.
// One plain gloss per half is allowed, so the CLI fails only when a later term is used more than once in a half.
// usage: node scripts/fe/ladder.ts <slug>...   (exit 1 when a later term appears twice or EN/VI sections differ)
import fs from 'node:fs';

export interface LadderPost { slug: string; terms: RegExp[] }
export interface LadderHit { term: string; owner: string; count: number }

const t = (...words: string[]): RegExp[] => words.map((w) => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${w})(?![\\p{L}\\p{N}_])`, 'giu'));

export const LADDER: LadderPost[] = [
  { slug: 'fe-how-the-web-works', terms: t('same-origin policy', 'CORS', 'XSS', 'CSRF', 'render tree', 'CSSOM') },
  { slug: 'fe-html', terms: t('semantic', 'ARIA', 'tabindex', 'srcset') },
  { slug: 'fe-css', terms: t('specificity', 'box model', 'margin collaps\\w*', 'stacking contexts?', 'flexbox', 'media quer(?:y|ies)', 'z-index') },
  { slug: 'fe-javascript-language', terms: t('closures?', 'hoisting', 'TDZ', 'prototypes?', 'arrow functions?', 'shallow cop(?:y|ies)') },
  { slug: 'fe-javascript-browser', terms: t('event loop', 'microtasks?', 'promises?', 'async/await', 'debounc\\w*', 'throttl\\w*', 'bubbling', 'event delegation') },
  { slug: 'fe-react-rendering', terms: t('JSX', 'virtual DOM', 're-?renders?', 'batching', 'controlled inputs?') },
  { slug: 'fe-react-hooks', terms: t('hooks?', 'useEffect', 'useRef', 'stale closures?', 'StrictMode', 'React Strict Mode') },
  { slug: 'fe-react-state-performance', terms: t('useReducer', 'useMemo', 'useCallback', 'React\\.memo', 'Suspense', 'error boundar(?:y|ies)') },
];

const body = (mdx: string): string => mdx.replace(/^---[\s\S]*?\n---\n/, '').replace(/^import .*$/gm, '');
const half = (mdx: string, tag: 'En' | 'Vi'): string =>
  [...body(mdx).matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).join('\n');
const prose = (s: string): string =>
  s.replace(/```[\s\S]*?```/g, ' ').replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ');

export function ladderHits(slug: string, mdx: string): LadderHit[] {
  const at = LADDER.findIndex((p) => p.slug === slug);
  if (at < 0) throw new Error(`unknown fe post: ${slug}`);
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
  if (!slugs.length) { console.error('usage: node scripts/fe/ladder.ts <slug>...'); process.exit(2); }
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
