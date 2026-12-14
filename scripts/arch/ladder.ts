// Ladder checker for the Software Architecture series: lists uses of a concept before the post that teaches it, and
// checks that the <En> and <Vi> halves of a post match.
// usage: node scripts/arch/ladder.ts <slug> | --all [--strict]   (exit 1 only with --strict and a parity problem)
import fs from 'node:fs';

/** Slugs without the `arch-` prefix; index 0 = post 1. */
export const ORDER: string[] = [
  'big-picture',
  'thinking-like-an-architect',
  'modularity-cohesion-coupling-connascence',
  'characteristics-defining-and-finding',
  'quantum-scope',
  'component-based-thinking',
  'fitness-functions-governance',
  'monolith-or-distributed',
  'layered-and-modular-monolith',
  'pipeline-and-microkernel',
  'service-based',
  'event-driven-broker-mediator',
  'space-based-load-spikes',
  'soa-and-microservices',
  'choosing-a-style-and-patterns',
  'decisions-and-adrs',
  'risk-matrix-and-risk-storming',
  'diagramming-c4',
  'teams-negotiation-leadership',
  'intersections-and-laws',
  'summary',
];

export interface LedgerEntry { term: string; pattern: RegExp; owner: number }

const e = (term: string, pattern: RegExp, owner: number): LedgerEntry => ({ term, pattern, owner });

/** owner = number of the post that teaches the concept (new numbering). */
export const LEDGER: LedgerEntry[] = [
  e('connascence', /\bconnascen\w*/gi, 3),
  e('cohesion', /\bcohesi\w*/gi, 3),
  e('coupling', /\bcoupl(?:ing|ed)\b/gi, 3),
  e('scalability', /\bscalab\w*/gi, 4),
  e('availability', /\bavailabilit\w*/gi, 4),
  e('elasticity', /\belasticit\w*/gi, 4),
  e('quantum', /\bquant(?:um|a)\b/gi, 5),
  e('component', /\bcomponents?\b/gi, 6),
  e('fitness function', /\bfitness[- ]functions?\b/gi, 7),
  e('technical partitioning', /\btechnical(?:ly)?[- ]partition\w*/gi, 8),
  e('domain partitioning', /\bdomain[- ]partition\w*/gi, 8),
  e('mediator', /\bmediators?\b/gi, 9),
  e('broker', /\bbrokers?\b/gi, 12),
  e('choreography', /\bchoreograph\w*/gi, 12),
  e('orchestration', /\borchestrat\w*/gi, 12),
  e('bounded context', /\bbounded[- ]contexts?\b/gi, 14),
  e('sidecar', /\bsidecars?\b/gi, 14),
  e('saga', /\bsagas?\b/gi, 14),
  e('ADR', /\bADRs?\b/g, 16),
  e('risk storming', /\brisk[- ]storming\b/gi, 17),
  e('C4', /\bC4\b/g, 18),
];

const half = (mdx: string, tag: 'En' | 'Vi'): { text: string; startLine: number } | undefined => {
  const m = new RegExp(`<${tag}>\\n`).exec(mdx);
  if (!m) return undefined;
  const start = m.index + m[0].length;
  const end = mdx.indexOf(`</${tag}>`, start);
  if (end < 0) return undefined;
  return { text: mdx.slice(start, end), startLine: mdx.slice(0, start).split('\n').length };
};

/** Uses (EN half, before "## Remember this", outside code fences) of terms that a later post teaches. */
export function earlyUses(mdx: string, postNumber: number, ledger: LedgerEntry[] = LEDGER): { term: string; line: number; text: string }[] {
  const en = half(mdx, 'En');
  if (!en) return [];
  const lines = en.text.split('\n');
  const out: { term: string; line: number; text: string }[] = [];
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^## Remember this/.test(l)) break;
    if (/^\s*```/.test(l)) { fenced = !fenced; continue; }
    if (fenced) continue;
    for (const { term, pattern, owner } of ledger) {
      if (owner <= postNumber) continue;
      if ([...l.matchAll(new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g'))].length)
        out.push({ term, line: en.startLine + i, text: l.trim() });
    }
  }
  return out;
}

const headings = (t: string) => t.split('\n').filter((l) => /^## /.test(l)).map((l) => l.trim());
const numbering = (hs: string[]) => hs.map((h) => /^## (\d+)\./.exec(h)?.[1] ?? '-').join(',');

/** Problems between the EN and VI halves (empty = ok). */
export function parity(mdx: string): string[] {
  const en = half(mdx, 'En'), vi = half(mdx, 'Vi');
  if (!en || !vi) return ['missing <En> or <Vi> half'];
  const problems: string[] = [];
  const he = headings(en.text), hv = headings(vi.text);
  if (he.length !== hv.length) problems.push(`heading count differs: EN ${he.length}, VI ${hv.length}`);
  else if (numbering(he) !== numbering(hv)) problems.push(`heading numbering differs: EN ${numbering(he)}, VI ${numbering(hv)}`);
  const ie = (en.text.match(/^> \*\*Say it in an interview:\*\*/gm) ?? []).length;
  const iv = (vi.text.match(/^> \*\*Điểm cần nhớ khi phỏng vấn:\*\*/gm) ?? []).length;
  if (ie !== iv) problems.push(`interview lines differ: EN ${ie}, VI ${iv}`);
  for (const [name, h] of [['EN', en], ['VI', vi]] as const) {
    const q = (h.text.match(/<InterviewQ\b/g) ?? []).length;
    if (q !== 5) problems.push(`${name} has ${q} <InterviewQ>, expected 5`);
  }
  return problems;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const target = args.find((a) => !a.startsWith('--'));
  const slugs = args.includes('--all') ? ORDER : target ? [target.replace(/^arch-/, '')] : [];
  if (!slugs.length) { console.error('usage: node scripts/arch/ladder.ts <slug> | --all [--strict]'); process.exit(2); }
  let bad = false;
  for (const slug of slugs) {
    const n = ORDER.indexOf(slug) + 1;
    if (!n) { console.error(`unknown slug ${slug}`); process.exit(2); }
    const mdx = fs.readFileSync(`src/content/blog/arch-${slug}.mdx`, 'utf8');
    console.log(`\n== ${n} ${slug}`);
    const uses = earlyUses(mdx, n);
    for (const u of uses) console.log(`  early [${u.term}] line ${u.line}: ${u.text.slice(0, 110)}`);
    const ps = parity(mdx);
    for (const p of ps) console.log(`  parity: ${p}`);
    if (!uses.length && !ps.length) console.log('  clean');
    if (ps.length) bad = true;
  }
  process.exit(strict && bad ? 1 : 0);
}
