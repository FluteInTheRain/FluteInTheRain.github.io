// Export figure components as PNG files for the README (GitHub cannot run Astro components).
//
//   node scripts/figures/readme-figs.mjs <port> <out-dir> <Component> [Component ...]
//
// Run from the repo root while `npx astro dev --port <port>` is running there. Each component of
// src/components/mdx/ is rendered on a temporary page (removed afterwards, even on failure), 900 px wide
// like in a post, in English, and photographed twice at 2x: light and dark. Output files are
// <out-dir>/<kebab-name>-light.png and <out-dir>/<kebab-name>-dark.png, cropped to the drawing itself
// (the figcaption is left out; the README writes its own text). Read the PNGs: never judge overflow
// by counting characters (see scripts/figures/README.md).
//
// Needs Google Chrome (set CHROME to use another binary) and Node 22+ (built-in WebSocket).

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [port, outDir, ...names] = process.argv.slice(2);
if (!port || !outDir || names.length === 0) {
  console.error('usage: node scripts/figures/readme-figs.mjs <port> <out-dir> <Component> [Component ...]');
  process.exit(2);
}
const root = process.cwd();
if (!fs.existsSync(path.join(root, 'astro.config.mjs'))) { console.error('run from the repo root'); process.exit(2); }
for (const n of names) {
  if (!fs.existsSync(path.join(root, 'src/components/mdx', `${n}.astro`))) { console.error(`no such component: src/components/mdx/${n}.astro`); process.exit(2); }
}

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TAG = process.env.FIGSHOT_TAG ?? 'tmp-readme-figs';
const pageDir = path.join(root, 'src/pages', TAG);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-figs-'));
const debugPort = 9300 + Math.floor(Math.random() * 600);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

let chrome;
const cleanup = () => {
  try { chrome?.kill(); } catch {}
  fs.rmSync(pageDir, { recursive: true, force: true });
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
};
process.on('SIGINT', () => { cleanup(); process.exit(130); });

try {
  fs.mkdirSync(pageDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });
  const imports = names.map((n) => `import ${n} from '../../components/mdx/${n}.astro';`).join('\n');
  const body = names.map((n) => `<section data-fig="${n}" style="padding:14px 0"><${n} lang="en" /></section>`).join('\n');
  fs.writeFileSync(path.join(pageDir, 'index.astro'),
    `---\nimport Layout from '../../layouts/Layout.astro';\n${imports}\n---\n<Layout title="readme figs" description="readme figs"><main style="width:900px;margin:0 auto;padding:0">\n${body}\n</main></Layout>\n`);

  const url = `http://localhost:${port}/${TAG}/`;
  let code = '';
  for (let i = 0; i < 60; i++) {
    try { code = String((await fetch(url)).status); } catch { code = 'down'; }
    if (code === '200') break;
    await sleep(500);
  }
  if (code !== '200') throw new Error(`temporary page did not load (${code}); is astro dev running on port ${port} in this folder?`);

  chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--window-size=1000,1400', 'about:blank'], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 60; i++) {
    try { target = await (await fetch(`http://localhost:${debugPort}/json/new?about:blank`, { method: 'PUT' })).json(); break; } catch { await sleep(250); }
  }
  if (!target) throw new Error('could not start Chrome');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;

  await send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 1400, deviceScaleFactor: 2, mobile: false });
  await send('Page.navigate', { url });
  for (let i = 0; i < 40 && (await evaluate('document.readyState')) !== 'complete'; i++) await sleep(250);
  await sleep(1500);
  // the Astro dev toolbar floats over the page and would end up inside the screenshots
  await evaluate(`(() => { const st = document.createElement('style'); st.textContent = 'astro-dev-toolbar { display: none !important }'; document.head.append(st); })()`);

  for (const theme of ['light', 'dark']) {
    // English copy; the figure's own data-lang-en / data-lang-vi CSS shows the right text
    await evaluate(`(() => { const r = document.documentElement; r.setAttribute('data-theme', '${theme}'); r.setAttribute('data-lang', 'en'); r.lang = 'en'; })()`);
    await sleep(500);
    for (const n of names) {
      const box = JSON.parse(await evaluate(`(() => {
        const s = document.querySelector('[data-fig="${n}"] svg'); if (!s) return 'null';
        s.scrollIntoView({ block: 'center' });
        const r = s.getBoundingClientRect();
        return JSON.stringify({ x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height });
      })()`) ?? 'null');
      if (!box) throw new Error(`${n}: no <svg> found`);
      const pad = 14;
      const shot = await send('Page.captureScreenshot', {
        format: 'png', captureBeyondViewport: true,
        clip: { x: box.x - pad, y: box.y - pad, width: box.w + pad * 2, height: box.h + pad * 2, scale: 1 },
      });
      const file = path.join(outDir, `${kebab(n)}-${theme}.png`);
      fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
      console.log(file);
    }
  }
  ws.close();
} finally {
  cleanup();
}
process.exit(0);
