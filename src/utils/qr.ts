// QR code as an inline SVG string. The `uqr` library is loaded on demand (only when the "Add another device" panel opens),
// so the quiz page does not carry it. Modules use currentColor so the code follows the theme.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** rejects only when the library cannot be loaded (for example offline) */
export async function renderQrSvg(text: string, label: string): Promise<string> {
  const { encode } = await import('uqr');
  const { data, size } = encode(text, { ecc: 'M', border: 0 });
  const quiet = 2;
  const total = size + quiet * 2;
  let path = '';
  for (let y = 0; y < size; y++) {
    let x = 0;
    while (x < size) {
      if (!data[y][x]) { x++; continue; }
      const start = x;
      while (x < size && data[y][x]) x++;
      path += `M${start + quiet} ${y + quiet}h${x - start}v1h-${x - start}z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="${esc(label)}" shape-rendering="crispEdges"><path fill="currentColor" d="${path}"/></svg>`;
}
