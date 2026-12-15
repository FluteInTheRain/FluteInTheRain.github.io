// Byte-identity check for the "Backend with Go and Gin" series: every ```go block in a post (outside <TerminalOutput>)
// must be a byte-for-byte contiguous excerpt of some *.go file under demo-go/, so the post never shows code that was not run.
// usage: node scripts/backend/codecheck.ts <post.mdx>   (exit 1, printing the first line of each missing block)
import fs from 'node:fs';
import path from 'node:path';

const goFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? goFiles(path.join(dir, e.name)) : e.name.endsWith('.go') ? [path.join(dir, e.name)] : [],
  );

export function missingCode(mdx: string, demoDir: string): string[] {
  const text = mdx.replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ');
  const blocks = [...text.matchAll(/^```go[^\n]*\n([\s\S]*?)\n```/gm)].map((m) => m[1]);
  const sources = goFiles(demoDir).map((f) => fs.readFileSync(f, 'utf8'));
  return blocks.filter((b) => !sources.some((s) => s.includes(b))).map((b) => b.split('\n')[0]);
}

if (import.meta.main) {
  const post = process.argv[2];
  if (!post) { console.error('usage: node scripts/backend/codecheck.ts <post.mdx>'); process.exit(2); }
  const missing = missingCode(fs.readFileSync(post, 'utf8'), 'demo-go');
  for (const line of missing) console.log(`not in demo-go: ${line}`);
  if (!missing.length) console.log(`${post}: every go block matches demo-go`);
  process.exit(missing.length ? 1 : 0);
}
