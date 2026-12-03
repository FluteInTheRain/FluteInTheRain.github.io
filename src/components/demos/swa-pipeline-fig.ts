// Small helpers shared by the SwaPipeline* figures and the Saq10* quiz figures (arch-pipeline-and-microkernel).
// Plain TypeScript, no ids in the drawings: arrowheads are polygons, so the EN and VI copies of a figure never clash.

/** a label id that is unique per render: the EN and VI copies of a figure sit on one page. No hyphens in the key. */
export function figId(key: string): string {
  const g = globalThis as Record<string, number | undefined>;
  const k = `__${key}`;
  g[k] = (g[k] ?? 0) + 1;
  return `${key}_${g[k]}`;
}

/** polygon points for an arrowhead whose tip is at (x, y) */
export const headRight = (x: number, y: number) => `${x},${y} ${x - 11},${y - 6} ${x - 11},${y + 6}`;
export const headLeft = (x: number, y: number) => `${x},${y} ${x + 11},${y - 6} ${x + 11},${y + 6}`;
export const headDown = (x: number, y: number) => `${x},${y} ${x - 6},${y - 11} ${x + 6},${y - 11}`;
export const headUp = (x: number, y: number) => `${x},${y} ${x - 6},${y + 11} ${x + 6},${y + 11}`;
