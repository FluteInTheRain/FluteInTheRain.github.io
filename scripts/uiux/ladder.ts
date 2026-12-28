// Ladder checker for the UI/UX (Refactoring UI) series: lists uses of a concept before the post that teaches it,
// and checks that the <En> and <Vi> halves of a post match.
// usage: node scripts/uiux/ladder.ts <slug> | --all [--strict]
import fs from 'node:fs';

/** Full slugs in series order; index 0 = post 1. */
export const ORDER: string[] = [
  'design-before-you-prompt',
  'visual-hierarchy-rank-before-you-style',
  'spacing-is-a-system',
  'typography-is-a-scale-not-a-slider',
  'color-is-a-palette-not-a-picker',
  'depth-is-light-not-drop-shadow',
  'images-need-containers-not-hope',
  'finishing-touches-that-make-ui-feel-real',
  'leveling-up-your-design-eye',
];

export interface LedgerEntry { term: string; pattern: RegExp; owner: number }

const e = (term: string, pattern: RegExp, owner: number): LedgerEntry => ({ term, pattern, owner });

/** owner = number of the post that teaches the concept (1-based). */
export const LEDGER: LedgerEntry[] = [
  e('visual hierarchy', /\bvisual hierarchy\b/gi, 2),
  e('de-emphasize', /\bde-?emphasi[sz](?:e|es|ed|ing)\b/gi, 2),
  e('spacing scale', /\bspacing scales?\b/gi, 3),
  e('white space', /\bwhite ?space\b/gi, 3),
  e('max-width', /\bmax-width\b/gi, 3),
  e('type scale', /\btype scales?\b/gi, 4),
  e('line-height', /\bline[- ]height\b/gi, 4),
  e('letter-spacing', /\bletter[- ]spacing\b/gi, 4),
  e('line length', /\bline lengths?\b/gi, 4),
  e('HSL', /\bHSL\b/g, 5),
  e('palette', /\bpalettes?\b/gi, 5),
  e('shades', /\bshades\b/gi, 5),
  e('contrast ratio', /\bcontrast ratios?\b/gi, 5),
  e('WCAG', /\bWCAG\b/g, 5),
  e('elevation', /\belevation\b/gi, 6),
  e('box-shadow', /\bbox-shadow\b/gi, 6),
  e('drop shadow', /\bdrop[- ]shadows?\b/gi, 6),
  e('aspect ratio', /\baspect[- ]ratios?\b/gi, 7),
  e('object-fit', /\bobject-fit\b/gi, 7),
  e('overlay', /\boverlays?\b/gi, 7),
  e('empty state', /\bempty states?\b/gi, 8),
  e('accent border', /\baccent borders?\b/gi, 8),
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
      if (new RegExp(pattern.source, pattern.flags).test(l))
        out.push({ term, line: en.startLine + i, text: l.trim() });
    }
  }
  return out;
}

const headings = (t: string) => t.split('\n').filter((l) => /^## /.test(l)).map((l) => l.trim());
const numbering = (hs: string[]) => hs.map((h) => /^## (\d+)\./.exec(h)?.[1] ?? '-').join(',');

/** Problems between the EN and VI halves or end-block format (empty = ok). */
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
  if (/^## Check yourself/m.test(en.text) || /^## Tự ôn/m.test(vi.text)) {
    problems.push('end block must use 2 sections only (remove Check yourself / Tự ôn)');
  }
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
  const slugs = args.includes('--all') ? ORDER : target ? [target] : [];
  if (!slugs.length) { console.error('usage: node scripts/uiux/ladder.ts <slug> | --all [--strict]'); process.exit(2); }
  let bad = false;
  for (const slug of slugs) {
    const n = ORDER.indexOf(slug) + 1;
    if (!n) { console.error(`unknown slug ${slug}`); process.exit(2); }
    const path = `src/content/blog/${slug}.mdx`;
    if (!fs.existsSync(path)) {
      if (args.includes('--all')) continue;
      console.error(`missing file ${path}`);
      process.exit(2);
    }
    const mdx = fs.readFileSync(path, 'utf8');
    const p = parity(mdx);
    const hits = earlyUses(mdx, n);
    console.log(`\n${n}. ${slug} (${hits.length} early, ${p.length} parity)`);
    for (const x of p) console.log(`  PARITY: ${x}`);
    for (const h of hits) console.log(`  L${h.line} [${h.term}]: ${h.text.slice(0, 110)}`);
    if (strict && (p.length || hits.length)) bad = true;
  }
  process.exit(bad ? 1 : 0);
}
