// Plain models behind the two demos and some figures of arch-monolith-or-distributed, kept out of the
// .tsx files so `node --test` can import them (src/utils/swa-distributed-model.test.ts).
// The Silicon Sandwiches kata is the book's (Richards & Ford, ch. 9); the boxes, teams and the four change
// requests below are our own simplification, not the book's figure. All latency numbers are assumptions
// stated in the post, not measurements.

// ---- demo 1: where does a change land? ----

export type CutId = 'domain' | 'technical';
export type ChangeId = 'discount' | 'payment' | 'database' | 'delivery-fee';
export type Box = { id: string; en: string; vi: string; team: string };
export type Team = { id: string; en: string; vi: string };

export const CUTS: Record<CutId, { boxes: Box[]; teams: Team[] }> = {
  // top level follows the business: one box per business area, each with its own tables inside
  domain: {
    boxes: [
      { id: 'purchase', en: 'Purchase', vi: 'Mua hàng', team: 'purchase' },
      { id: 'promotion', en: 'Promotion', vi: 'Khuyến mãi', team: 'promotion' },
      { id: 'make-order', en: 'MakeOrder', vi: 'Làm món', team: 'make-order' },
      { id: 'recipes', en: 'Recipes', vi: 'Công thức', team: 'recipes' },
      { id: 'delivery', en: 'Delivery', vi: 'Giao hàng', team: 'delivery' },
    ],
    teams: [
      { id: 'purchase', en: 'Purchase team', vi: 'Team Mua hàng' },
      { id: 'promotion', en: 'Promotion team', vi: 'Team Khuyến mãi' },
      { id: 'make-order', en: 'MakeOrder team', vi: 'Team Làm món' },
      { id: 'recipes', en: 'Recipes team', vi: 'Team Công thức' },
      { id: 'delivery', en: 'Delivery team', vi: 'Team Giao hàng' },
    ],
  },
  // top level follows the technology: customisation split out, workflows on top, one shared database
  technical: {
    boxes: [
      { id: 'common', en: 'Common', vi: 'Common', team: 'custom' },
      { id: 'local', en: 'Local', vi: 'Local', team: 'custom' },
      { id: 'purchase-flow', en: 'Purchase flow', vi: 'Luồng mua hàng', team: 'workflow' },
      { id: 'delivery-flow', en: 'Delivery flow', vi: 'Luồng giao hàng', team: 'workflow' },
      { id: 'shared-db', en: 'Shared database', vi: 'Database dùng chung', team: 'data' },
    ],
    teams: [
      { id: 'custom', en: 'Customisation team', vi: 'Team tùy biến' },
      { id: 'workflow', en: 'Workflow team', vi: 'Team luồng nghiệp vụ' },
      { id: 'data', en: 'Data team', vi: 'Team dữ liệu' },
    ],
  },
};

export const CHANGES: { id: ChangeId; en: string; vi: string }[] = [
  { id: 'discount', en: 'Franchise 12 gets a new lunch discount', vi: 'Cửa hàng số 12 có khuyến mãi bữa trưa mới' },
  { id: 'payment', en: 'Add gift cards as a payment type', vi: 'Thêm thẻ quà tặng làm cách thanh toán' },
  { id: 'database', en: 'Move to a different database product', vi: 'Chuyển sang một sản phẩm database khác' },
  { id: 'delivery-fee', en: 'Change the delivery fee rules', vi: 'Đổi quy tắc phí giao hàng' },
];

const TOUCHED: Record<CutId, Record<ChangeId, string[]>> = {
  domain: {
    discount: ['promotion', 'purchase'],
    payment: ['purchase'],
    database: ['purchase', 'promotion', 'make-order', 'recipes', 'delivery'],
    'delivery-fee': ['delivery'],
  },
  technical: {
    discount: ['common', 'local', 'purchase-flow'],
    payment: ['common', 'purchase-flow', 'shared-db'],
    database: ['shared-db'],
    'delivery-fee': ['common', 'local', 'delivery-flow'],
  },
};

export type Ripple = { boxes: string[]; teams: string[] };

/** which boxes a change touches in a cut, and which teams own them */
export function ripple(cut: CutId, change: ChangeId): Ripple {
  const ids = TOUCHED[cut][change];
  const boxes = CUTS[cut].boxes.filter((b) => ids.includes(b.id));
  const teams = [...new Set(boxes.map((b) => b.team))];
  return { boxes: boxes.map((b) => b.id), teams };
}

export type Cheaper = CutId | 'tie';

/** the cut with fewer boxes touched; on equal boxes, the one with fewer teams; otherwise a tie */
export function cheaperCut(change: ChangeId): Cheaper {
  const d = ripple('domain', change);
  const t = ripple('technical', change);
  if (d.boxes.length !== t.boxes.length) return d.boxes.length < t.boxes.length ? 'domain' : 'technical';
  if (d.teams.length !== t.teams.length) return d.teams.length < t.teams.length ? 'domain' : 'technical';
  return 'tie';
}

// ---- demo 2: your order page calls N services ----

export const MAX_CALLS = 8;
export const PAGES = 1000;
export const PAGE_WORK_MS = 30;
export const FAST_MS: [number, number] = [20, 35];
export const SLOW_MS: [number, number] = [150, 450];
export const SLOW_CHANCE = 0.01;
export const TIMEOUTS_MS = [100, 250, 500, 1000];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mix(seed: number, page: number, call: number): number {
  let h = 2166136261;
  for (const n of [seed, page, call]) {
    h ^= n >>> 0;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** one remote call's time in ms: almost always fast, now and then slow. Depends only on (seed, page, call),
 *  so a page with more calls contains exactly the calls of a page with fewer, plus new ones. */
export function callLatency(seed: number, page: number, call: number): number {
  const r = mulberry32(mix(seed, page, call));
  const slow = r() < SLOW_CHANCE;
  const [lo, hi] = slow ? SLOW_MS : FAST_MS;
  return lo + (hi - lo) * r();
}

/** nearest-rank percentile of an ascending array: the smallest value that at least p percent of values do not exceed */
export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) throw new RangeError('percentile of an empty list');
  if (!(p > 0 && p <= 100)) throw new RangeError('p must be in (0, 100]');
  return sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)];
}

export type TailResult = {
  calls: number;
  timeoutMs: number;
  avg: number;
  p50: number;
  p95: number;
  p99: number;
  /** share of page loads where at least one call took longer than the timeout, 0 to 1 */
  timeoutShare: number;
  /** all page times, ascending */
  times: number[];
};

/** simulate page loads. The page calls `calls` services at the same time and waits for the slowest, or for the
 *  timeout, then spends PAGE_WORK_MS of its own. */
export function simulatePages(calls: number, timeoutMs: number, seed = 7, pages = PAGES): TailResult {
  if (!Number.isInteger(calls) || calls < 1 || calls > MAX_CALLS) throw new RangeError(`calls must be a whole number from 1 to ${MAX_CALLS}`);
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new RangeError('timeoutMs must be a positive number');
  if (!Number.isInteger(pages) || pages < 1) throw new RangeError('pages must be a positive whole number');
  const times: number[] = [];
  let timedOut = 0;
  for (let p = 0; p < pages; p++) {
    let slowest = 0;
    for (let c = 0; c < calls; c++) slowest = Math.max(slowest, callLatency(seed, p, c));
    if (slowest > timeoutMs) timedOut++;
    times.push(PAGE_WORK_MS + Math.min(slowest, timeoutMs));
  }
  times.sort((a, b) => a - b);
  const avg = times.reduce((s, t) => s + t, 0) / times.length;
  return { calls, timeoutMs, avg, p50: percentile(times, 50), p95: percentile(times, 95), p99: percentile(times, 99), timeoutShare: timedOut / pages, times };
}

/** times of `count` single calls (call index 0 of pages 0..count-1), ascending, for the one-call histogram */
export function sampleSingleCalls(count: number, seed = 7): number[] {
  return Array.from({ length: count }, (_, p) => callLatency(seed, p, 0)).sort((a, b) => a - b);
}

/** counts per bin of width binMs, from 0; values at or above maxMs go in the last bin */
export function histogram(values: number[], binMs: number, maxMs: number): number[] {
  const n = Math.ceil(maxMs / binMs);
  const out = new Array<number>(n).fill(0);
  for (const v of values) out[Math.min(n - 1, Math.floor(v / binMs))]++;
  return out;
}
