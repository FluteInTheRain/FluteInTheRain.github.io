// Plain models behind the two demos in arch-quantum-scope, kept out of the .tsx files so
// `node --test` can import them (src/utils/swa-quantum-model.test.ts).
// Going Green is the book's kata (Richards & Ford, ch. 7); the parts, links and needs below are
// our own simplification of it, not the book's figure.

export type PartId = 'quote' | 'status' | 'receiving' | 'assessment' | 'accounting' | 'reporting';
export type Need = 'scale' | 'deploy' | 'audit';
export type Part = {
  id: PartId;
  en: string;
  vi: string;
  /** 'crowd' = must scale with Saturday crowds; 'steady' = a few staff users */
  load: 'crowd' | 'steady';
  needs: Need[];
};

export const PARTS: Part[] = [
  { id: 'quote', en: 'Quote', vi: 'Báo giá', load: 'crowd', needs: ['scale'] },
  { id: 'status', en: 'Item status', vi: 'Tra cứu tình trạng', load: 'crowd', needs: ['scale'] },
  { id: 'receiving', en: 'Receiving', vi: 'Nhận máy', load: 'steady', needs: ['audit'] },
  { id: 'assessment', en: 'Assessment', vi: 'Thẩm định', load: 'steady', needs: ['deploy'] },
  { id: 'accounting', en: 'Accounting', vi: 'Kế toán', load: 'steady', needs: ['audit'] },
  { id: 'reporting', en: 'Reporting', vi: 'Báo cáo', load: 'steady', needs: ['audit'] },
];

export type LinkKind = 'db' | 'lib' | 'sync' | 'queue';
export type LinkId =
  | 'quote-status-db'
  | 'status-recv-db'
  | 'recv-acct-db'
  | 'acct-report-db'
  | 'assess-recv-db'
  | 'status-acct-lib'
  | 'quote-assess-sync'
  | 'assess-acct-queue';
export type Link = { id: LinkId; a: PartId; b: PartId; kind: LinkKind; en: string; vi: string };

export const LINKS: Link[] = [
  { id: 'quote-status-db', a: 'quote', b: 'status', kind: 'db', en: 'Quote and Item status share the customer database', vi: 'Báo giá và Tra cứu dùng chung database khách hàng' },
  { id: 'status-recv-db', a: 'status', b: 'receiving', kind: 'db', en: 'Item status reads the warehouse tables directly', vi: 'Tra cứu đọc thẳng các bảng của kho' },
  { id: 'recv-acct-db', a: 'receiving', b: 'accounting', kind: 'db', en: 'Receiving and Accounting share the internal database', vi: 'Nhận máy và Kế toán dùng chung database nội bộ' },
  { id: 'acct-report-db', a: 'accounting', b: 'reporting', kind: 'db', en: 'Reporting reads the accounting tables', vi: 'Báo cáo đọc thẳng các bảng kế toán' },
  { id: 'assess-recv-db', a: 'assessment', b: 'receiving', kind: 'db', en: 'Assessment keeps its rules in the internal database', vi: 'Thẩm định để quy tắc trong database nội bộ' },
  { id: 'status-acct-lib', a: 'status', b: 'accounting', kind: 'lib', en: 'Item status and Accounting use one address library', vi: 'Tra cứu và Kế toán dùng chung một thư viện địa chỉ' },
  { id: 'quote-assess-sync', a: 'quote', b: 'assessment', kind: 'sync', en: 'Quote calls Assessment and waits for the price', vi: 'Báo giá gọi Thẩm định và chờ giá trả về' },
  { id: 'assess-acct-queue', a: 'assessment', b: 'accounting', kind: 'queue', en: 'Assessment puts "pay this customer" on a queue', vi: 'Thẩm định đẩy lệnh "trả tiền khách" vào hàng đợi' },
];

const STATIC: LinkKind[] = ['db', 'lib'];

export const PRESETS: Record<'oneDb' | 'threeClusters' | 'internalShared', LinkId[]> = {
  oneDb: ['quote-status-db', 'status-recv-db', 'recv-acct-db', 'acct-report-db', 'assess-recv-db', 'quote-assess-sync', 'assess-acct-queue'],
  threeClusters: ['quote-status-db', 'recv-acct-db', 'acct-report-db', 'assess-acct-queue'],
  internalShared: ['quote-status-db', 'recv-acct-db', 'acct-report-db', 'assess-recv-db', 'assess-acct-queue'],
};

/** Group parts into quanta: a union over static links (shared database, shared library) that are on.
 *  Sync calls and queues are dynamic coupling and do not merge. Groups keep PARTS order, and are
 *  ordered by their first part. */
export function quanta(onLinks: Set<LinkId>): PartId[][] {
  const parent = new Map<PartId, PartId>(PARTS.map((p) => [p.id, p.id]));
  const find = (x: PartId): PartId => {
    while (parent.get(x) !== x) x = parent.get(x)!;
    return x;
  };
  for (const l of LINKS) {
    if (!onLinks.has(l.id) || !STATIC.includes(l.kind)) continue;
    const ra = find(l.a);
    const rb = find(l.b);
    if (ra !== rb) parent.set(rb, ra);
  }
  const groups = new Map<PartId, PartId[]>();
  for (const p of PARTS) {
    const r = find(p.id);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r)!.push(p.id);
  }
  return [...groups.values()];
}

export type Conflict = 'deploy-vs-audit' | 'scale-mismatch';

/** Needs that pull against each other inside one quantum (the book's two examples, ch. 7):
 *  fast deploys next to auditability, and crowd-level scale next to parts that do not need it. */
export function conflictsIn(group: PartId[]): Conflict[] {
  const parts = PARTS.filter((p) => group.includes(p.id));
  const needs = new Set(parts.flatMap((p) => p.needs));
  const loads = new Set(parts.map((p) => p.load));
  const out: Conflict[] = [];
  if (needs.has('deploy') && needs.has('audit')) out.push('deploy-vs-audit');
  if (loads.size > 1) out.push('scale-mismatch');
  return out;
}

/** Sync calls that are on and cross from one quantum into another: they tie the caller's
 *  operational characteristics (uptime, speed) to the callee's. */
export function crossingSyncLinks(onLinks: Set<LinkId>): Link[] {
  const groups = quanta(onLinks);
  const groupOf = (p: PartId) => groups.findIndex((g) => g.includes(p));
  return LINKS.filter((l) => l.kind === 'sync' && onLinks.has(l.id) && groupOf(l.a) !== groupOf(l.b));
}

export type Call = { uptime: number; mode: 'wait' | 'cached' };

/** Uptime of a screen that needs every waiting call to answer, assuming failures are independent.
 *  Cached or queued calls drop out of the product. */
export function chainUptime(calls: Call[]): number {
  return calls.reduce((u, c) => (c.mode === 'wait' ? u * c.uptime : u), 1);
}

export const MONTH_MINUTES = 30 * 24 * 60;

export function downtimeMinutesPerMonth(uptime: number): number {
  return (1 - uptime) * MONTH_MINUTES;
}

/** Which sentence the sync-chain demo may say: with one waiting call the screen is exactly as
 *  available as that call, so downtimes only "add up" from two waiting calls on. */
export function chainVerdictKind(waiting: number): 'none' | 'single' | 'sum' {
  return waiting === 0 ? 'none' : waiting === 1 ? 'single' : 'sum';
}
