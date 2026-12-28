// Byte-identity check for the Data Structures and Algorithms series: every ```python block in a post (outside <TerminalOutput>)
// must be a byte-for-byte contiguous excerpt of some *.py file under demo-dsa/, so the post never shows code that was not run.
// usage: node scripts/dsa/codecheck.ts <post.mdx | script.json>   (exit 1, printing the first line of each missing block)
import fs from 'node:fs';
import path from 'node:path';

const pyFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pyFiles(path.join(dir, e.name)) : e.name.endsWith('.py') ? [path.join(dir, e.name)] : [],
  );

export function missingCode(mdx: string, demoDir: string): string[] {
  const text = mdx.replace(/<TerminalOutput[\s\S]*?<\/TerminalOutput>/g, ' ');
  const blocks = [...text.matchAll(/^```python[^\n]*\n([\s\S]*?)\n```/gm)].map((m) => m[1]);
  return notIn(blocks, demoDir);
}

const notIn = (blocks: string[], demoDir: string): string[] => {
  const sources = pyFiles(demoDir).map((f) => fs.readFileSync(f, 'utf8'));
  return blocks.filter((b) => !sources.some((s) => s.includes(b))).map((b) => b.split('\n')[0]);
};

/** The same check for an interview script (src/data/interviews): every { lang: "python", code } at any depth. */
export function missingJsonCode(json: unknown, demoDir: string): string[] {
  const blocks: string[] = [];
  const walk = (x: unknown): void => {
    if (typeof x !== 'object' || x === null) return;
    const o = x as Record<string, unknown>;
    if (o.lang === 'python' && typeof o.code === 'string') blocks.push(o.code);
    Object.values(o).forEach(walk);
  };
  walk(json);
  return notIn(blocks, demoDir);
}

if (import.meta.main) {
  const post = process.argv[2];
  if (!post) { console.error('usage: node scripts/dsa/codecheck.ts <post.mdx | script.json>'); process.exit(2); }
  const text = fs.readFileSync(post, 'utf8');
  const missing = post.endsWith('.json') ? missingJsonCode(JSON.parse(text), 'demo-dsa') : missingCode(text, 'demo-dsa');
  for (const line of missing) console.log(`not in demo-dsa: ${line}`);
  if (!missing.length) console.log(`${post}: every python block matches demo-dsa`);
  process.exit(missing.length ? 1 : 0);
}
