// Models behind the demos in arch-diagramming-c4: a small typed model of the Silicon Sandwiches ordering
// site (people, outside systems, containers, components, arrows), the checks a stranger applies to a
// diagram, the zoom levels, and the greyscale test. Plain TypeScript: no DOM, no randomness, so node:test
// can import it. The post's prose quotes these results (five faults to zero, 6 / 8 / 12 boxes, one arrow
// per zoom level), so a change here must be a deliberate one. Own names and own drawings.

// ---------- the Silicon Sandwiches model ----------

export type ElementKind = 'person' | 'external' | 'system' | 'container' | 'database' | 'component';
export type ZoomLevel = 'context' | 'container' | 'component';

export interface ModelElement {
  readonly id: string;
  readonly kind: ElementKind;
  /** the container a component lives in, or the system a container lives in */
  readonly parent?: string;
}

export interface ModelEdge {
  readonly from: string;
  readonly to: string;
  readonly label: string;
  /** label to use when this arrow is rolled up to a higher level (when it differs) */
  readonly up?: string;
  /** a fire-and-forget arrow (drawn dotted) */
  readonly async?: boolean;
}

export const SYSTEM_ID = 'ordering-site';
export const BIG_CONTAINER_ID = 'order-api';

export const ELEMENTS: readonly ModelElement[] = [
  { id: 'customer', kind: 'person' },
  { id: 'shop-staff', kind: 'person' },
  { id: 'promo-manager', kind: 'person' },
  { id: 'payment-provider', kind: 'external' },
  { id: 'map-service', kind: 'external' },
  { id: 'text-service', kind: 'external' },
  { id: SYSTEM_ID, kind: 'system' },
  { id: 'web-app', kind: 'container', parent: SYSTEM_ID },
  { id: BIG_CONTAINER_ID, kind: 'container', parent: SYSTEM_ID },
  { id: 'database', kind: 'database', parent: SYSTEM_ID },
  { id: 'place-order', kind: 'component', parent: BIG_CONTAINER_ID },
  { id: 'payment', kind: 'component', parent: BIG_CONTAINER_ID },
  { id: 'kitchen', kind: 'component', parent: BIG_CONTAINER_ID },
  { id: 'delivery', kind: 'component', parent: BIG_CONTAINER_ID },
  { id: 'menu', kind: 'component', parent: BIG_CONTAINER_ID },
];

/** Every arrow at the finest level it exists. Rolling up merges them for the higher levels. */
export const EDGES: readonly ModelEdge[] = [
  { from: 'customer', to: 'web-app', label: 'Orders sandwiches' },
  { from: 'shop-staff', to: 'web-app', label: 'Sees tickets and jobs' },
  { from: 'promo-manager', to: 'web-app', label: 'Sets promotions' },
  { from: 'web-app', to: 'place-order', label: 'Sends orders' },
  { from: 'place-order', to: 'payment', label: 'Asks to charge' },
  { from: 'place-order', to: 'kitchen', label: 'Sends the ticket' },
  { from: 'place-order', to: 'menu', label: 'Asks for prices' },
  { from: 'kitchen', to: 'delivery', label: 'Hands over a ready order' },
  { from: 'payment', to: 'payment-provider', label: 'Charges the card' },
  { from: 'delivery', to: 'map-service', label: 'Asks for route and time' },
  { from: 'kitchen', to: 'text-service', label: 'Sends a ready text', async: true },
  { from: 'place-order', to: 'database', label: 'Saves the order', up: 'Reads and writes data' },
  { from: 'menu', to: 'database', label: 'Reads the menu', up: 'Reads and writes data' },
];

function byId(id: string): ModelElement {
  const e = ELEMENTS.find((x) => x.id === id);
  if (!e) throw new Error(`unknown element "${id}"`);
  return e;
}

function assertLevel(level: string): asserts level is ZoomLevel {
  if (level === 'code') throw new Error('code level is not drawn');
  if (level !== 'context' && level !== 'container' && level !== 'component') throw new Error(`unknown zoom level "${level}"`);
}

/** The element that stands for `id` when the diagram is drawn at `level`. */
function represent(id: string, level: ZoomLevel): string {
  const e = byId(id);
  if (level === 'component') return id;
  if (e.kind === 'component') return level === 'container' ? (e.parent as string) : SYSTEM_ID;
  if (e.kind === 'container' || e.kind === 'database') return level === 'context' ? SYSTEM_ID : id;
  return id;
}

export interface ViewEdge {
  readonly from: string;
  readonly to: string;
  readonly label: string;
  readonly async: boolean;
  /** how many finer arrows were merged into this one */
  readonly count: number;
}

/**
 * Roll the arrows up to the level shown: an arrow inside one box disappears, arrows that now join the same
 * two boxes merge into one, and a merged arrow reads its higher-level label.
 */
export function rollUpEdges(edges: readonly ModelEdge[], level: ZoomLevel): ViewEdge[] {
  assertLevel(level);
  const out: ViewEdge[] = [];
  for (const e of edges) {
    const from = represent(e.from, level);
    const to = represent(e.to, level);
    if (from === to) continue;
    const moved = from !== e.from || to !== e.to;
    const label = moved ? (e.up ?? e.label) : e.label;
    const hit = out.findIndex((x) => x.from === from && x.to === to);
    if (hit === -1) {
      out.push({ from, to, label, async: e.async === true, count: 1 });
    } else {
      const prev = out[hit];
      out[hit] = { ...prev, async: prev.async && e.async === true, count: prev.count + 1 };
    }
  }
  return out;
}

export interface ZoomResult {
  readonly level: ZoomLevel;
  readonly elements: readonly string[];
  readonly edges: readonly ViewEdge[];
}

/**
 * The boxes and arrows drawn at one zoom level. People and outside systems appear at context and container
 * level; the component level shows only what touches the container being opened (its components, the other
 * container, the data store and the outside systems it talks to).
 */
export function zoomView(level: ZoomLevel): ZoomResult {
  assertLevel(level);
  const ids = ELEMENTS.filter((e) => {
    if (e.kind === 'external') return true;
    if (e.kind === 'person') return level !== 'component';
    if (level === 'context') return e.kind === 'system';
    if (level === 'container') return e.kind === 'container' || e.kind === 'database';
    return e.kind === 'component' || ((e.kind === 'container' || e.kind === 'database') && e.id !== BIG_CONTAINER_ID);
  }).map((e) => e.id);
  const edges = rollUpEdges(EDGES, level).filter((e) => ids.includes(e.from) && ids.includes(e.to));
  return { level, elements: ids, edges };
}

/** How many of the finest arrows run inside one box at this level, and so are not drawn. */
export function insideOneBox(level: ZoomLevel): number {
  assertLevel(level);
  return EDGES.filter((e) => represent(e.from, level) === represent(e.to, level)).length;
}

/** Where the reader is: the chain of enclosing names, whole system first. */
export function breadcrumb(level: ZoomLevel): string[] {
  assertLevel(level);
  const chain = ['Silicon Sandwiches', 'Ordering site', 'Order API'];
  return chain.slice(0, level === 'context' ? 1 : level === 'container' ? 2 : 3);
}

// ---------- the doctor: what makes a diagram readable by a stranger ----------

export type IssueCode = 'no-title' | 'no-key' | 'unlabelled-edge' | 'vague-label' | 'missing-technology' | 'colour-only';
export const ISSUE_ORDER: readonly IssueCode[] = ['no-title', 'no-key', 'unlabelled-edge', 'vague-label', 'missing-technology', 'colour-only'];

export type DiagramElementKind = 'person' | 'system' | 'container' | 'component' | 'database' | 'external';
export type Cue = 'colour' | 'shape' | 'both';

export interface DiagramElement {
  readonly name: string;
  readonly type: DiagramElementKind;
  readonly description: string;
  readonly technology: string;
  /** what tells this box apart from the others */
  readonly cue: Cue;
}
export interface DiagramEdge { readonly from: string; readonly to: string; readonly label: string }
export interface Diagram {
  readonly title: string;
  readonly hasKey: boolean;
  readonly elements: readonly DiagramElement[];
  readonly edges: readonly DiagramEdge[];
}

const NEEDS_TECHNOLOGY: readonly DiagramElementKind[] = ['container', 'component', 'database'];
const VAGUE = /^(uses?|calls?|talks to|connects to|links to|interacts with)$/i;

/** The faults a stranger would hit, each code once, in a fixed order. An empty list means it reads alone. */
export function diagramIssues(diagram: Diagram): IssueCode[] {
  const found = new Set<IssueCode>();
  if (diagram.title.trim() === '') found.add('no-title');
  if (!diagram.hasKey) found.add('no-key');
  for (const e of diagram.edges) {
    const label = e.label.trim();
    if (label === '') found.add('unlabelled-edge');
    else if (VAGUE.test(label)) found.add('vague-label');
  }
  for (const el of diagram.elements) {
    if (NEEDS_TECHNOLOGY.includes(el.type) && el.technology.trim() === '') found.add('missing-technology');
    if (el.cue === 'colour') found.add('colour-only');
  }
  return ISSUE_ORDER.filter((c) => found.has(c));
}

export type FixId = 'title' | 'key' | 'labels' | 'cue' | 'technology';
export const FIX_ORDER: readonly FixId[] = ['title', 'key', 'labels', 'cue', 'technology'];
/** The fix that removes each issue code. */
export const FIX_FOR_ISSUE: Readonly<Record<IssueCode, FixId>> = {
  'no-title': 'title',
  'no-key': 'key',
  'unlabelled-edge': 'labels',
  'vague-label': 'labels',
  'missing-technology': 'technology',
  'colour-only': 'cue',
};

/** The whiteboard photo: six boxes, arrows with no words, one red box, a cylinder nobody explains. */
export const UNREADABLE: Diagram = {
  title: '',
  hasKey: false,
  elements: [
    { name: 'Customer', type: 'person', description: '', technology: '', cue: 'shape' },
    { name: 'Site', type: 'container', description: '', technology: '', cue: 'shape' },
    { name: 'Orders', type: 'container', description: '', technology: '', cue: 'shape' },
    { name: 'Cook', type: 'person', description: '', technology: '', cue: 'shape' },
    { name: 'DB', type: 'database', description: '', technology: '', cue: 'shape' },
    { name: 'Pay Co', type: 'external', description: '', technology: '', cue: 'colour' },
  ],
  edges: [
    { from: 'Customer', to: 'Site', label: '' },
    { from: 'Site', to: 'Orders', label: '' },
    { from: 'Orders', to: 'DB', label: '' },
    { from: 'Orders', to: 'Cook', label: '' },
    { from: 'Orders', to: 'Pay Co', label: '' },
  ],
};

const GOOD_LABELS = ['Orders sandwiches', 'Sends orders, JSON/HTTPS', 'Reads and writes orders, SQL', 'Sends the ticket to', 'Charges the card, HTTPS'];
const TECHNOLOGY: Record<string, string> = { Site: 'React', Orders: 'Node.js', DB: 'PostgreSQL' };

/** Apply one fix to a diagram; the result is a new diagram. */
export function applyFix(diagram: Diagram, fix: FixId): Diagram {
  switch (fix) {
    case 'title':
      return { ...diagram, title: 'Container diagram: Silicon Sandwiches ordering site' };
    case 'key':
      return { ...diagram, hasKey: true };
    case 'labels':
      return { ...diagram, edges: diagram.edges.map((e, i) => ({ ...e, label: GOOD_LABELS[i] ?? 'Sends data to' })) };
    case 'cue':
      return { ...diagram, elements: diagram.elements.map((el) => (el.cue === 'colour' ? { ...el, cue: 'both' as const } : el)) };
    case 'technology':
      return { ...diagram, elements: diagram.elements.map((el) => (NEEDS_TECHNOLOGY.includes(el.type) ? { ...el, technology: TECHNOLOGY[el.name] ?? el.technology } : el)) };
  }
}

export function applyFixes(diagram: Diagram, fixes: readonly FixId[]): Diagram {
  return FIX_ORDER.filter((f) => fixes.includes(f)).reduce(applyFix, diagram);
}

// ---------- the greyscale test ----------

export type ColourMode = 'colour' | 'greyscale';
export interface LookElement { readonly name: string; readonly hue: string; readonly shape: string; readonly icon?: string }

/** How many boxes can still be told apart. In greyscale the hue is gone; only shape and icon are left. */
export function greyscaleSurvivors(elements: readonly LookElement[], mode: ColourMode): number {
  if (mode !== 'colour' && mode !== 'greyscale') throw new Error(`unknown mode "${mode}"`);
  const keys = elements.map((e) => (mode === 'colour' ? `${e.hue}|${e.shape}|${e.icon ?? ''}` : `${e.shape}|${e.icon ?? ''}`));
  return new Set(keys).size;
}
