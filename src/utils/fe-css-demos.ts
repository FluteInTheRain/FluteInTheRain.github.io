// Logic behind the demos of the CSS post (fe-css).

export interface Decl { id: string; spec: [number, number, number]; order: number; important: boolean; layer: number | null }
export type Reason = 'only' | 'important' | 'layer' | 'specificity' | 'order';

// Unlayered styles act as the last layer; !important turns the whole layer order around.
const layerRank = (d: Decl): number => {
  const rank = d.layer ?? Number.MAX_SAFE_INTEGER;
  return d.important ? -rank : rank;
};

const steps: [Reason, (a: Decl, b: Decl) => number][] = [
  ['important', (a, b) => Number(a.important) - Number(b.important)],
  ['layer', (a, b) => layerRank(a) - layerRank(b)],
  ['specificity', (a, b) => a.spec[0] - b.spec[0] || a.spec[1] - b.spec[1] || a.spec[2] - b.spec[2]],
  ['order', (a, b) => a.order - b.order],
];

const compare = (a: Decl, b: Decl): number => {
  for (const [, step] of steps) { const n = step(a, b); if (n) return n; }
  return 0;
};

/** The winning declaration and the step that separated it from the runner-up. */
export function cascadeWinner(decls: Decl[]): { id: string; reason: Reason } | null {
  const [first, second] = [...decls].sort((a, b) => compare(b, a));
  if (!first) return null;
  const reason = second ? steps.find(([, step]) => step(first, second))?.[0] ?? 'order' : 'only';
  return { id: first.id, reason };
}

export type BoxSizing = 'content-box' | 'border-box';

/** Content width and border-box width for a given `width`, padding and border (each per side). */
export function boxParts(sizing: BoxSizing, width: number, padding: number, border: number) {
  const around = 2 * (padding + border);
  const content = sizing === 'content-box' ? width : Math.max(0, width - around);
  return { content, total: content + around };
}

/** How many tracks of at least `min` fit in `width`, as repeat(auto-fill, ...) counts them. */
export const gridTracks = (width: number, min: number, gap: number): number =>
  Math.max(1, Math.floor((width + gap) / (min + gap)));

export type Animated = 'margin-left' | 'background' | 'transform';
export type Step = 'layout' | 'paint' | 'composite';

export const renderSteps = (property: Animated): Step[] =>
  ({ 'margin-left': ['layout', 'paint', 'composite'], background: ['paint', 'composite'], transform: ['composite'] } as const)[property].slice();
