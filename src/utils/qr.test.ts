import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderQrSvg } from './qr.ts';

const LINK = `https://fluteintherain.github.io/blog/go-errors-defer-panic/quiz/#sync=${'ab'.repeat(32)}`;

test('renderQrSvg returns an svg with a viewBox, currentColor modules and an accessible label', async () => {
  const svg = await renderQrSvg(LINK, 'QR code of the link');
  assert.ok(svg.startsWith('<svg'));
  assert.match(svg, /viewBox="0 0 \d+ \d+"/);
  assert.match(svg, /fill="currentColor"/);
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="QR code of the link"/);
});
test('the svg has many dark modules', async () => {
  const svg = await renderQrSvg(LINK, 'x');
  assert.ok((svg.match(/h\d+v1h-\d+z/g) ?? []).length >= 100);
});
test('different texts give different svg', async () => {
  assert.notEqual(await renderQrSvg(LINK, 'x'), await renderQrSvg(LINK + 'z', 'x'));
});
test('the label is escaped', async () => {
  assert.ok(!(await renderQrSvg(LINK, 'a"><script>')).includes('<script>'));
});
