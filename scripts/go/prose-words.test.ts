import test from 'node:test';
import assert from 'node:assert/strict';
import { proseWords } from './prose-words.ts';

test('counts EN and VI prose, ignoring frontmatter, imports, code, terminal output and tags', () => {
  const mdx = `---
title: "x y z"
---
import Foo from './foo.astro';

<En>

One two three.

\`\`\`go
fmt.Println("ignored words here")
\`\`\`

<TerminalOutput command="go run">
\`\`\`text
ignored too
\`\`\`
</TerminalOutput>

Four five \`inline code\` six.

</En>

<Vi>

Một hai ba bốn.

<Foo />

</Vi>
`;
  assert.deepEqual(proseWords(mdx), { en: 6, vi: 4, total: 10 });
});
