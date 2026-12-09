// Fails when a quiz code block repeats a code block of the post: 4 or more consecutive lines with the same shape
// (identifiers, numbers and strings replaced by placeholders), so renaming variables does not hide a copy.
// Used for the Go series rule: situation questions must not reuse the post's own examples.
// usage: node scripts/go/quiz-overlap.ts <slug>   (exit 1 when an overlap is found)
import fs from 'node:fs';
import path from 'node:path';

const KEYWORDS = new Set('break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var'.split(' '));
const MIN_RUN = 4;

/** the shape of one line of Go: names, numbers and strings become placeholders; brace-only lines drop out */
export function shapeLines(code: string): string[] {
  return code
    .split('\n')
    .map((l) => l
      .replace(/\/\/.*$/, '')
      .replace(/"(?:[^"\\]|\\.)*"|`[^`]*`/g, 'S')
      .replace(/\b\d+(?:\.\d+)?\b/g, 'N')
      .replace(/\b[A-Za-z_]\w*\b/g, (w) => (KEYWORDS.has(w) || w === 'S' || w === 'N' ? w : 'I'))
      .replace(/\s+/g, ''))
    // boilerplate every Go snippet shares (package, import block, func main) is not a copy
    .filter((l) => l && !/^[{}()]+$/.test(l) && !/^(packageI|importS?\(?|S|funcI\(\)\{)$/.test(l));
}

export function codeBlocks(mdx: string): string[] {
  return [...mdx.matchAll(/```go\n([\s\S]*?)```/g)].map((m) => m[1]);
}

/** the first run of MIN_RUN shaped lines that both snippets share, or null */
export function sharedRun(a: string, b: string): string[] | null {
  const sa = shapeLines(a), sb = shapeLines(b);
  const seen = new Set<string>();
  for (let i = 0; i + MIN_RUN <= sa.length; i++) seen.add(sa.slice(i, i + MIN_RUN).join('\n'));
  for (let i = 0; i + MIN_RUN <= sb.length; i++) {
    const run = sb.slice(i, i + MIN_RUN).join('\n');
    if (seen.has(run)) return run.split('\n');
  }
  return null;
}

if (import.meta.main) {
  const slug = process.argv[2];
  if (!slug) { console.error('usage: node scripts/go/quiz-overlap.ts <slug>'); process.exit(2); }
  const root = path.resolve(import.meta.dirname, '../..');
  const post = codeBlocks(fs.readFileSync(path.join(root, 'src/content/blog', `${slug}.mdx`), 'utf8'));
  const dir = path.join(root, 'src/data/quiz', slug);
  let found = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /^set-\d\d\.json$/.test(x)).sort()) {
    const set = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const q of set.questions) {
      const media = Array.isArray(q.media) ? q.media : q.media ? [q.media] : [];
      for (const m of media.filter((x: any) => x.kind === 'code')) {
        for (const p of post) {
          const run = sharedRun(m.code, p);
          if (run) { found++; console.log(`${f} ${q.id}: shares ${MIN_RUN} lines of shape with a code block of the post: ${run[0]} ...`); break; }
        }
      }
    }
  }
  console.log(found ? `${slug}: ${found} overlap(s)` : `${slug}: no quiz code block copies the post`);
  process.exit(found ? 1 : 0);
}
