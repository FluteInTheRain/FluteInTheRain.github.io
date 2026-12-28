import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { missingCode, missingJsonCode } from './codecheck.ts';

const demo = fs.mkdtempSync(path.join(os.tmpdir(), 'dsa-codecheck-'));
fs.writeFileSync(path.join(demo, 'p01.py'), 'def main():\n    print("hi")\n\n\nmain()\n');
const post = (code: string): string => `<En>\n\n\`\`\`python\n${code}\n\`\`\`\n\n</En>\n`;

test('an excerpt that is a contiguous slice of a demo file passes', () => {
  assert.deepEqual(missingCode(post('def main():\n    print("hi")'), demo), []);
});

test('a block that differs by one character is reported by its first line', () => {
  assert.deepEqual(missingCode(post('def main():\n    print("ha")'), demo), ['def main():']);
});

test('blocks inside TerminalOutput and non-python fences are ignored', () => {
  const mdx = '<TerminalOutput command="x">\n```python\nnot checked\n```\n</TerminalOutput>\n\n```bash\npython3 x.py\n```\n';
  assert.deepEqual(missingCode(mdx, demo), []);
});

test('python code at any depth of a JSON script is checked, other languages are not', () => {
  const script = (code: string) => ({ turns: [{ ask: { code: { lang: 'text', code: 'not checked' } }, sample: { code: { lang: 'python', code } } }] });
  assert.deepEqual(missingJsonCode(script('    print("hi")'), demo), []);
  assert.deepEqual(missingJsonCode(script('def main():\n    print("ha")'), demo), ['def main():']);
});
