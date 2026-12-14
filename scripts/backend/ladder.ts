// Ladder check for the "Backend with Go and Gin" series: no post may lean on a concept a later post teaches.
// LADDER lists the 12 posts in reading order with the terms each one owns (spec: docs/superpowers/specs/2026-12-14-backend-go-ladder-design.md,
// ledger in docs/superpowers/plans/2026-12-14-backend-go-ladder.md). ladderHits counts, in the prose of a post
// (inside <En>/<Vi>, fenced code and <TerminalOutput> removed, inline code kept), every term owned by a later post.
// One plain gloss per half is allowed, so the CLI fails only when a later term is used more than once in a half.
// usage: node scripts/backend/ladder.ts <slug>...   (exit 1 when a later term appears twice or EN/VI sections differ)
import fs from 'node:fs';

export interface LadderPost { slug: string; terms: RegExp[] }
export interface LadderHit { term: string; owner: string; count: number }

const t = (...words: string[]): RegExp[] => words.map((w) => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${w})(?![\\p{L}\\p{N}_])`, 'giu'));

export const LADDER: LadderPost[] = [
  { slug: 'backend-go-http-request-lifecycle', terms: t('route trees?', 'gin\\.Context', 'gin\\.Engine', 'middleware chains?', 'c\\.Next', 'c\\.Abort') },
  { slug: 'backend-go-rest-api-design', terms: t('idempoten(?:cy|t)', 'pagination', 'API versioning', 'route groups?') },
  { slug: 'backend-go-validation-schemas', terms: t('binding', 'ShouldBind\\w*', 'validators?', 'problem details') },
  { slug: 'backend-go-layered-architecture', terms: t('repositor(?:y|ies)', 'service layers?', 'dependency injection', 'seams?') },
  { slug: 'backend-go-testing-strategy', terms: t('fakes?', 'mocks?', 'test pyramid', 'contract tests?') },
  {
    slug: 'backend-go-database-access-layer',
    terms: t('connection pools?', 'transactions? per request', 'migrations?', 'N\\+1', 'pgx', 'GORM'),
  },
  { slug: 'backend-go-concurrency-in-a-service', terms: t('request cancellation', 'backpressure', 'background jobs?') },
  { slug: 'backend-go-auth-oauth2-jwt', terms: t('JWTs?', 'OAuth2', 'bcrypt', 'argon2(?:id)?', 'scopes?', 'BOLA') },
  { slug: 'backend-go-caching-queues', terms: t('cache-aside', 'stampedes?', 'Redis', 'queues?', 'at-least-once') },
  { slug: 'backend-go-observability', terms: t('request IDs?', 'metrics?', 'traces?', 'spans?', 'Prometheus', 'OpenTelemetry') },
  { slug: 'backend-go-performance-p99', terms: t('p99', 'percentiles?', 'load tests?', 'flame graphs?') },
  { slug: 'backend-go-production-deploy', terms: t('12-factor', 'multi-stage builds?', 'readiness probes?', 'rolling updates?') },
];

const body = (mdx: string): string => mdx.replace(/^---[\s\S]*?\n---\n/, '').replace(/^import .*$/gm, '');
const half = (mdx: string, tag: 'En' | 'Vi'): string =>
  [...body(mdx).matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).join('\n');
const prose = (s: string): string =>
  s.replace(/```[\s\S]*?```/g, ' ').replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ');

export function ladderHits(slug: string, mdx: string): LadderHit[] {
  const at = LADDER.findIndex((p) => p.slug === slug);
  if (at < 0) throw new Error(`unknown backend-go post: ${slug}`);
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
  if (!slugs.length) { console.error('usage: node scripts/backend/ladder.ts <slug>...'); process.exit(2); }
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
