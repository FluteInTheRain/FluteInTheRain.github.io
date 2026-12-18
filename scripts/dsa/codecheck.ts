// Byte-identity check for the Data Structures and Algorithms series: every ```python block in a post (outside <TerminalOutput>)
// must be a byte-for-byte contiguous excerpt of some *.py file under demo-dsa/, so the post never shows code that was not run.
// usage: node scripts/dsa/codecheck.ts <post.mdx>   (exit 1, printing the first line of each missing block)
import fs from 'node:fs';
import path from 'node:path';

const pyFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pyFiles(path.join(dir, e.name)) : e.name.endsWith('.py') ? [path.join(dir, e.name)] : [],
  );

export function missingCode(mdx: string, demoDir: string): string[] {
  const text = mdx.replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ');
  const blocks = [...text.matchAll(/^```python[^\n]*\n([\s\S]*?)\n```/gm)].map((m) => m[1]);
  const sources = pyFiles(demoDir).map((f) => fs.readFileSync(f, 'utf8'));
  return blocks.filter((b) => !sources.some((s) => s.includes(b))).map((b) => b.split('\n')[0]);
}

if (import.meta.main) {
  const post = process.argv[2];
  if (!post) { console.error('usage: node scripts/dsa/codecheck.ts <post.mdx>'); process.exit(2); }
  const missing = missingCode(fs.readFileSync(post, 'utf8'), 'demo-dsa');
  for (const line of missing) console.log(`not in demo-dsa: ${line}`);
  if (!missing.length) console.log(`${post}: every python block matches demo-dsa`);
  process.exit(missing.length ? 1 : 0);
}
