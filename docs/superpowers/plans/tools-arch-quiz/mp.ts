// usage: node mp.ts <slug...>  (run from the worktree) — prints context/stem/option strings that point at the post, book or series
import { readFileSync, readdirSync } from 'node:fs';
const { mentionsPost } = await import(process.cwd() + '/src/utils/quiz.ts');
const EXTRA = /\bthe book\b(?! now)|Richards|\bFord\b|the authors|this series|\bpost \d|sách khuyên|cuốn sách|theo sách|trong sách|series này|Going, Going, Gone|Silicon Sandwich|Going Green/i;
let hits = 0;
const check = (where: string, t?: { en?: string; vi?: string }) => {
  for (const lang of ['en', 'vi'] as const) {
    const s = t?.[lang]; if (!s) continue;
    if (mentionsPost(s) || EXTRA.test(s)) { hits++; console.log(`${where} [${lang}]: ${s.replace(/\n/g, ' / ').slice(0, 160)}`); }
  }
};
for (const slug of process.argv.slice(2)) {
  const dir = `src/data/quiz/${slug}`;
  for (const f of readdirSync(dir).filter((x) => /^set-\d+\.json$/.test(x))) {
    const s = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
    check(`${slug}/${s.id} ctx`, s.context?.text);
    for (const q of s.questions) {
      check(`${slug}/${q.id} stem`, q.stem);
      for (const o of q.options ?? []) check(`${slug}/${q.id} opt ${o.id}`, o.text);
    }
  }
}
if (hits) process.exitCode = 1;
