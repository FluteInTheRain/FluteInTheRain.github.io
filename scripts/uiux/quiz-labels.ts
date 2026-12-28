// Keeps each quiz question's "read again" label, topic and ref equal to the post heading its anchor points to.
// usage: node scripts/uiux/quiz-labels.ts <slug> [--fix]
import fs from 'node:fs';
import GithubSlugger from 'github-slugger';

const args = process.argv.slice(2);
const fix = args.includes('--fix');
const slug = args.find((a) => !a.startsWith('--'));
if (!slug) { console.error('usage: node scripts/uiux/quiz-labels.ts <slug> [--fix]'); process.exit(2); }

const mdx = fs.readFileSync(`src/content/blog/${slug}.mdx`, 'utf8');
const headings = (tag: 'En' | 'Vi') =>
  mdx.slice(mdx.indexOf(`<${tag}>\n`), mdx.indexOf(`</${tag}>`)).split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim());
const en = headings('En'), vi = headings('Vi');
const bare = (h: string) => h.replace(/^\d+\.\s*/, '');
const slugger = new GithubSlugger();
const byAnchor = new Map(en.map((h, i) => [slugger.slug(h), { en: bare(h), vi: bare(vi[i] ?? '') }]));

let bad = 0;
const dir = `src/data/quiz/${slug}`;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
  const set = JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'));
  let changed = false;
  for (const q of set.questions) {
    const r = q.explanation.reread;
    const h = byAnchor.get(r.anchor);
    if (!h) { console.log(`${f} ${q.id}: no heading for anchor "${r.anchor}"`); bad++; continue; }
    if (r.label.en === h.en && r.label.vi === h.vi && q.topic === h.en && q.ref === h.en) continue;
    if (fix) { r.label = { ...h }; q.topic = h.en; q.ref = h.en; changed = true; }
    else { console.log(`${f} ${q.id}: "${r.label.en}" / "${r.label.vi}" should be "${h.en}" / "${h.vi}"`); bad++; }
  }
  if (changed) fs.writeFileSync(`${dir}/${f}`, JSON.stringify(set, null, 2) + '\n');
}
console.log(bad ? `${bad} problem(s)` : 'labels match headings');
process.exit(bad ? 1 : 0);
