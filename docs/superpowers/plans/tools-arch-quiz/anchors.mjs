// usage (from the worktree): node <tools>/anchors.mjs <slug>  — every [text](#id) link in the post must match a heading id
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/package.json');
const Slugger = (await import(require.resolve('github-slugger'))).default;
const slug = process.argv[2];
const src = fs.readFileSync(`src/content/blog/${slug}.mdx`, 'utf8');
const s = new Slugger(); const ids = new Set();
for (const m of src.matchAll(/^#{2,4} (.+)$/gm)) ids.add(s.slug(m[1].replace(/[*_`]/g, '').trim()));
let bad = 0;
for (const m of src.matchAll(/\]\(#([^)]+)\)/g)) if (!ids.has(m[1])) { bad++; console.log(`broken anchor: #${m[1]}`); }
console.log(bad ? `${bad} broken` : 'anchors ok'); if (bad) process.exitCode = 1;
