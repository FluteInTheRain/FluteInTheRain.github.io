// Counts the prose words of a blog post: the text inside <En> and <Vi> blocks, without fenced code, <TerminalOutput>
// blocks, JSX tags, imports and frontmatter. Used for the Go series word target (4,000 to 5,000 EN + VI together).
// usage: node scripts/go/prose-words.ts <post.mdx> [--min N] [--max N]   (exit 1 when the total is outside min..max)
import fs from 'node:fs';

export interface ProseWords { en: number; vi: number; total: number }

const stripNonProse = (s: string): string =>
  s
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ')
    .replace(/<[A-Za-z][^>]*>/g, ' ')
    .replace(/<\/[A-Za-z][^>]*>/g, ' ')
    .replace(/`[^`]*`/g, ' ');

const countWords = (s: string): number => (stripNonProse(s).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;

const block = (body: string, tag: 'En' | 'Vi'): string[] => [...body.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]);

export function proseWords(mdx: string): ProseWords {
  const body = mdx.replace(/^---[\s\S]*?\n---\n/, '').replace(/^import .*$/gm, '');
  const en = block(body, 'En').reduce((n, b) => n + countWords(b), 0);
  const vi = block(body, 'Vi').reduce((n, b) => n + countWords(b), 0);
  return { en, vi, total: en + vi };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const opt = (name: string): number | undefined => { const i = args.indexOf(name); return i >= 0 ? Number(args[i + 1]) : undefined; };
  const file = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
  if (!file) { console.error('usage: node scripts/go/prose-words.ts <post.mdx> [--min N] [--max N]'); process.exit(2); }
  const r = proseWords(fs.readFileSync(file, 'utf8'));
  const min = opt('--min'), max = opt('--max');
  const ok = (min === undefined || r.total >= min) && (max === undefined || r.total <= max);
  console.log(`${file}: EN ${r.en} + VI ${r.vi} = ${r.total} prose words${ok ? '' : ` (outside ${min ?? 0}..${max ?? '∞'})`}`);
  process.exit(ok ? 0 : 1);
}
