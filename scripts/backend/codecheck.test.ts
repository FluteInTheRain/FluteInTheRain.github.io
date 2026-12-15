import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { missingCode } from './codecheck.ts';

const demo = fs.mkdtempSync(path.join(os.tmpdir(), 'codecheck-'));
fs.mkdirSync(path.join(demo, 'p01'));
fs.writeFileSync(path.join(demo, 'p01', 'a.go'), 'package main\n\nfunc main() {\n\tprintln("hi")\n}\n');
const post = (code: string): string => `<En>\n\n\`\`\`go\n${code}\n\`\`\`\n\n</En>\n`;

test('an excerpt that is a contiguous slice of a demo file passes', () => {
  assert.deepEqual(missingCode(post('func main() {\n\tprintln("hi")\n}'), demo), []);
});

test('a block that differs by one character is reported by its first line', () => {
  assert.deepEqual(missingCode(post('func main() {\n\tprintln("ha")\n}'), demo), ['func main() {']);
});

test('blocks inside TerminalOutput and non-go fences are ignored', () => {
  const mdx = '<TerminalOutput command="x">\n```go\nnot checked\n```\n</TerminalOutput>\n\n```bash\ncurl x\n```\n';
  assert.deepEqual(missingCode(mdx, demo), []);
});
