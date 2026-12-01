// Plain models behind the figures and demos in arch-modularity-cohesion-coupling-connascence,
// kept out of the .tsx files so `node --test` can import them (src/utils/swa-modularity-model.test.ts).
// Coupling metrics follow Robert C. Martin as given in Richards & Ford, ch. 3 (Eq. 3-3 to 3-5).
// We count arrows between modules (module level), not between classes, to keep the kata small.

export type ModuleId = 'orders' | 'promotions' | 'payment' | 'delivery' | 'menu';

export type KataModule = {
  id: ModuleId;
  en: string;
  vi: string;
  /** concrete classes in the module (our assumption for the kata) */
  concrete: number;
  /** interfaces or abstract classes in the module, before any optional interface is added */
  abstract: number;
};

export const MODULES: KataModule[] = [
  { id: 'orders', en: 'Orders', vi: 'Orders', concrete: 6, abstract: 0 },
  { id: 'promotions', en: 'Promotions', vi: 'Promotions', concrete: 3, abstract: 0 },
  { id: 'payment', en: 'Payment', vi: 'Payment', concrete: 4, abstract: 1 },
  { id: 'delivery', en: 'Delivery', vi: 'Delivery', concrete: 4, abstract: 0 },
  { id: 'menu', en: 'Menu', vi: 'Menu', concrete: 2, abstract: 0 },
];

export type Arrow = { id: string; from: ModuleId; to: ModuleId; en: string; vi: string };

/** every arrow the demo lets the reader switch; "from" calls "to" */
export const ARROWS: Arrow[] = [
  { id: 'orders-menu', from: 'orders', to: 'menu', en: 'reads prices', vi: 'đọc giá món' },
  { id: 'orders-promotions', from: 'orders', to: 'promotions', en: 'asks for discounts', vi: 'hỏi giảm giá' },
  { id: 'promotions-orders', from: 'promotions', to: 'orders', en: 'reads the cart', vi: 'đọc giỏ hàng' },
  { id: 'promotions-menu', from: 'promotions', to: 'menu', en: 'checks which items a deal covers', vi: 'xem deal áp cho món nào' },
  { id: 'orders-payment', from: 'orders', to: 'payment', en: 'charges the order', vi: 'thu tiền đơn' },
  { id: 'delivery-payment', from: 'delivery', to: 'payment', en: 'adds the tip', vi: 'cộng tiền tip' },
  { id: 'delivery-orders', from: 'delivery', to: 'orders', en: 'reads the address', vi: 'đọc địa chỉ' },
];

export const DEFAULT_ON: string[] = ['orders-menu', 'orders-promotions', 'promotions-menu', 'orders-payment', 'delivery-payment', 'delivery-orders'];

export type Counts = { ca: number; ce: number };

/** Ca = arrows coming in from other modules, Ce = arrows going out to other modules */
export function couplingCounts(arrows: Arrow[]): Record<ModuleId, Counts> {
  const out = Object.fromEntries(MODULES.map((m) => [m.id, { ca: 0, ce: 0 }])) as Record<ModuleId, Counts>;
  for (const a of arrows) {
    out[a.from].ce += 1;
    out[a.to].ca += 1;
  }
  return out;
}

/** I = Ce / (Ce + Ca); undefined (null) when the module has no arrows at all */
export function instability(ca: number, ce: number): number | null {
  return ca + ce === 0 ? null : ce / (ce + ca);
}

/** A = abstract / (abstract + concrete) */
export function abstractness(abstract: number, concrete: number): number {
  return abstract + concrete === 0 ? 0 : abstract / (abstract + concrete);
}

/** D = |A + I - 1| */
export function distance(a: number, i: number): number {
  return Math.abs(a + i - 1);
}

export type Zone = 'pain' | 'useless' | 'balanced';

/** how far from the line counts as "in a zone": our cut-off, not a number from the book */
export const ZONE_CUTOFF = 0.5;

export function zoneOf(a: number, i: number): Zone {
  if (distance(a, i) <= ZONE_CUTOFF + 1e-9) return 'balanced';
  return a + i < 1 ? 'pain' : 'useless';
}

export type MetricsRow = {
  module: ModuleId;
  ca: number;
  ce: number;
  i: number | null;
  a: number;
  d: number | null;
  zone: Zone | null;
};

/** withDiscountPolicy adds one interface (DiscountPolicy) to Promotions */
export function moduleMetrics(arrows: Arrow[], withDiscountPolicy: boolean): MetricsRow[] {
  const counts = couplingCounts(arrows);
  return MODULES.map((m) => {
    const abs = m.abstract + (withDiscountPolicy && m.id === 'promotions' ? 1 : 0);
    const a = abstractness(abs, m.concrete);
    const { ca, ce } = counts[m.id];
    const i = instability(ca, ce);
    return { module: m.id, ca, ce, i, a, d: i === null ? null : distance(a, i), zone: i === null ? null : zoneOf(a, i) };
  });
}

/** module pairs that call each other in both directions */
export function twoWayPairs(arrows: Arrow[]): [ModuleId, ModuleId][] {
  const order = MODULES.map((m) => m.id);
  const has = new Set(arrows.map((a) => `${a.from}>${a.to}`));
  const pairs: [ModuleId, ModuleId][] = [];
  for (let x = 0; x < order.length; x++) {
    for (let y = x + 1; y < order.length; y++) {
      if (has.has(`${order[x]}>${order[y]}`) && has.has(`${order[y]}>${order[x]}`)) pairs.push([order[x], order[y]]);
    }
  }
  return pairs;
}

// ---- connascence ----

/** weakest to strongest, in the order Richards & Ford list them (ch. 3); the first five are static */
export const STRENGTH = ['name', 'type', 'meaning', 'position', 'algorithm', 'execution', 'timing', 'values', 'identity'] as const;
export type Form = (typeof STRENGTH)[number];
export type Locality = 'same' | 'across';
export type Verdict = 'fine' | 'watch' | 'fix-first';

export function strengthRank(f: Form): number {
  return STRENGTH.indexOf(f);
}

export function isDynamic(f: Form): boolean {
  return strengthRank(f) >= strengthRank('execution');
}

/** Weirich's two rules as a rough triage: Name and Type are fine anywhere; stronger static forms are
 *  fine inside one module; dynamic forms need watching even there; anything stronger than Type that
 *  crosses a module boundary is the first thing to fix. */
export function connascenceVerdict(f: Form, loc: Locality): Verdict {
  if (strengthRank(f) <= strengthRank('type')) return 'fine';
  if (loc === 'across') return 'fix-first';
  return isDynamic(f) ? 'watch' : 'fine';
}
