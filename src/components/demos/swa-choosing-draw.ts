// Small drawing helpers shared by the Swa choosing figures (arch-choosing-a-style-and-patterns).
/** Arrowhead polygon points at (x2, y2) for a line that comes from (x1, y1). */
export function head(x1: number, y1: number, x2: number, y2: number, s = 10): string {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (t: number) => `${(x2 - s * Math.cos(a + t)).toFixed(1)},${(y2 - s * Math.sin(a + t)).toFixed(1)}`;
  return `${x2.toFixed(1)},${y2.toFixed(1)} ${p(0.45)} ${p(-0.45)}`;
}
/** A unique id for one render: the post draws every figure twice (EN and VI). Underscores only. */
export function uid(prefix: string): string {
  const g = globalThis as Record<string, number | undefined>;
  const key = `__swach_${prefix}`;
  g[key] = (g[key] ?? 0) + 1;
  return `swach_${prefix}_${g[key]}`;
}
