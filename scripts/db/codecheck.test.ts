import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { missingCode, missingInRound } from './codecheck.ts';

const demo = fs.mkdtempSync(path.join(os.tmpdir(), 'db-codecheck-'));
fs.writeFileSync(path.join(demo, 'p01.sql'), 'SELECT id\nFROM account\nORDER BY id;\n');
fs.writeFileSync(path.join(demo, 'p01.txt'), ' id   \n----\n  1 \n(1 row)\n');
fs.writeFileSync(path.join(demo, 'main.go'), 'package main\n\nfunc main() {}\n');
const post = (lang: string, code: string): string => `<En>\n\n\`\`\`${lang}\n${code}\n\`\`\`\n\n</En>\n`;

test('a sql excerpt that is a contiguous slice of a demo file passes', () => {
  assert.deepEqual(missingCode(post('sql', 'SELECT id\nFROM account'), demo), []);
});

test('a sql block differing by a trailing space is reported by its first line', () => {
  assert.deepEqual(missingCode(post('sql', 'SELECT id \nFROM account'), demo), ['SELECT id ']);
});

test('go blocks are matched against go files', () => {
  assert.deepEqual(missingCode(post('go', 'func main() {}'), demo), []);
  assert.deepEqual(missingCode(post('go', 'func main() { }'), demo), ['func main() { }']);
});

test('a sql block is not satisfied by a go file and vice versa', () => {
  assert.deepEqual(missingCode(post('sql', 'func main() {}'), demo), ['func main() {}']);
  assert.deepEqual(missingCode(post('go', 'SELECT id'), demo), ['SELECT id']);
});

test('blocks inside TerminalOutput and bash/text fences are ignored', () => {
  const mdx = '<TerminalOutput command="x">\n```sql\nnot checked\n```\n</TerminalOutput>\n\n```bash\npsql -f x.sql\n```\n\n```text\nanything\n```\n';
  assert.deepEqual(missingCode(mdx, demo), []);
});

test('an interview round has its code and output checked; trailing spaces of psql output are ignored', () => {
  const round = (code: string, output: string) => ({ turns: [{ ask: {}, sample: { code: { lang: 'sql', code }, output } }] });
  assert.deepEqual(missingInRound(round('SELECT id\nFROM account', ' id\n----\n  1\n(1 row)'), demo), []);
  assert.deepEqual(missingInRound(round('SELECT nope', ' id\n----\n  2'), demo), ['SELECT nope', ' id']);
});
