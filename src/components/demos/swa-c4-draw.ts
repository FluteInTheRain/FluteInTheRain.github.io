// Small drawing helpers shared by the Swa C4 figures (arch-diagramming-c4). Pure functions, no DOM.

/** Arrowhead polygon points at (x2, y2) for a line that comes from (x1, y1). Plain polygons: no marker ids. */
export function head(x1: number, y1: number, x2: number, y2: number, s = 10): string {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (t: number) => `${(x2 - s * Math.cos(a + t)).toFixed(1)},${(y2 - s * Math.sin(a + t)).toFixed(1)}`;
  return `${x2.toFixed(1)},${y2.toFixed(1)} ${p(0.45)} ${p(-0.45)}`;
}

/** A unique id for one render: the post draws every figure twice (EN and VI). Underscores only. */
export function uid(prefix: string): string {
  const g = globalThis as Record<string, number | undefined>;
  const key = `__swac4_${prefix}`;
  g[key] = (g[key] ?? 0) + 1;
  return `swac4_${prefix}_${g[key]}`;
}

/** Greedy word wrap by characters (about 6.6 px a character at 13 to 14 px). */
export function wrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line !== '' && (line + ' ' + word).length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line === '' ? word : `${line} ${word}`;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** Path of a cylinder (a data store) whose bounding box is x, y, w, h. */
export function cylinder(x: number, y: number, w: number, h: number, cap = 9): { body: string; lid: string } {
  const r = w / 2;
  const body = `M${x},${y + cap} A${r},${cap} 0 0 1 ${x + w},${y + cap} L${x + w},${y + h - cap} A${r},${cap} 0 0 1 ${x},${y + h - cap} Z`;
  const lid = `M${x},${y + cap} A${r},${cap} 0 0 0 ${x + w},${y + cap}`;
  return { body, lid };
}
