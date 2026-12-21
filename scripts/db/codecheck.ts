// Byte-identity check for the Database series: every ```sql or ```go block in a post (outside <TerminalOutput>)
// must be a byte-for-byte contiguous excerpt of some *.sql / *.go file under demo-db/, so the post never shows code that was not run.
// usage: node scripts/db/codecheck.ts <post.mdx>   (exit 1, printing the first line of each missing block)
import fs from 'node:fs';
import path from 'node:path';

const filesWith = (dir: string, ext: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? filesWith(path.join(dir, e.name), ext) : e.name.endsWith(ext) ? [path.join(dir, e.name)] : [],
  );

export function missingCode(mdx: string, demoDir: string): string[] {
  const text = mdx.replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ');
  const blocks = [...text.matchAll(/^```(sql|go)[^\n]*\n([\s\S]*?)\n```/gm)].map((m) => ({ lang: m[1], code: m[2] }));
  const sources: Record<string, string[]> = {
    sql: filesWith(demoDir, '.sql').map((f) => fs.readFileSync(f, 'utf8')),
    go: filesWith(demoDir, '.go').map((f) => fs.readFileSync(f, 'utf8')),
  };
  return blocks.filter((b) => !sources[b.lang].some((s) => s.includes(b.code))).map((b) => b.code.split('\n')[0]);
}

if (import.meta.main) {
  const post = process.argv[2];
  if (!post) { console.error('usage: node scripts/db/codecheck.ts <post.mdx>'); process.exit(2); }
  const missing = missingCode(fs.readFileSync(post, 'utf8'), 'demo-db');
  for (const line of missing) console.log(`not in demo-db: ${line}`);
  if (!missing.length) console.log(`${post}: every sql/go block matches demo-db`);
  process.exit(missing.length ? 1 : 0);
}
