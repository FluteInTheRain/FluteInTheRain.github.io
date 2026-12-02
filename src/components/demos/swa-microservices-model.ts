// Plain models behind the three demos in arch-soa-and-microservices, kept out of the .tsx files so
// `node --test` can import them (src/utils/swa-microservices-model.test.ts). No DOM, no randomness, no clock.
// Service, entity and step names are our own for the Going, Going, Gone auction; the ideas (shared canonical
// services ripple changes, bounded contexts, granularity tests, sagas with compensating actions) are
// Richards and Ford's chapters 17 and 18.

export type L10n = { en: string; vi: string };

// ---------- Demo 1: how far does a change ripple? ----------

export type Style = 'soa' | 'contexts';
export type ChangeId = 'bidderField' | 'minStep' | 'cardField';

export const SERVICES: ({ id: string } & L10n)[] = [
  { id: 'Engine', en: 'Orchestration engine', vi: 'Orchestration engine' },
  { id: 'Bidding', en: 'Bidding', vi: 'Đấu giá' },
  { id: 'Billing', en: 'Billing', vi: 'Thanh toán' },
  { id: 'SellerPortal', en: 'Seller portal', vi: 'Cổng người bán' },
  { id: 'Notices', en: 'Notices', vi: 'Thông báo' },
  { id: 'Search', en: 'Search', vi: 'Tìm kiếm' },
  { id: 'Reports', en: 'Reports', vi: 'Báo cáo' },
];

export const CHANGES: ({ id: ChangeId; soa: string[]; contexts: string[] } & L10n)[] = [
  {
    id: 'bidderField',
    en: 'Add a "bid limit" field to a bidder',
    vi: 'Thêm trường "mức trần giá" cho bidder',
    // one canonical Bidder: all six consumers read it, and the engine maps it
    soa: ['Engine', 'Bidding', 'Billing', 'SellerPortal', 'Notices', 'Search', 'Reports'],
    contexts: ['Bidding'],
  },
  {
    id: 'minStep',
    en: 'Change the minimum step between bids',
    vi: 'Đổi bước giá tối thiểu giữa các lượt đặt',
    // the rule sits in the shared Bid service, read by three consumers
    soa: ['Engine', 'Bidding', 'SellerPortal', 'Reports'],
    contexts: ['Bidding'],
  },
  {
    id: 'cardField',
    en: 'Store the card expiry date',
    vi: 'Lưu ngày hết hạn của thẻ',
    soa: ['Engine', 'Bidding', 'Billing', 'SellerPortal', 'Notices', 'Search', 'Reports'],
    contexts: ['Billing'],
  },
];

export function changeById(id: ChangeId) {
  return CHANGES.find((c) => c.id === id)!;
}

/** Services that must be rebuilt, retested and redeployed for one change. Unknown change: empty. */
export function rippleSet(change: string, style: Style): string[] {
  const c = CHANGES.find((x) => x.id === change);
  if (!c) return [];
  return [...(style === 'soa' ? c.soa : c.contexts)];
}

// ---------- Demo 2: how big is a service? ----------

export const MIN_SERVICES = 1;
export const MAX_SERVICES = 12;

/** The 12 things the bid path keeps, in an order where related ones sit next to each other. */
export const ENTITIES: ({ id: string } & L10n)[] = [
  { id: 'bid', en: 'bid', vi: 'lượt đặt' },
  { id: 'auction', en: 'auction', vi: 'phiên' },
  { id: 'step', en: 'bid step', vi: 'bước giá' },
  { id: 'limit', en: 'bid limit', vi: 'mức trần' },
  { id: 'payment', en: 'payment', vi: 'khoản thanh toán' },
  { id: 'card', en: 'card', vi: 'thẻ' },
  { id: 'invoice', en: 'invoice', vi: 'hóa đơn' },
  { id: 'shipment', en: 'shipment', vi: 'lô hàng' },
  { id: 'address', en: 'address', vi: 'địa chỉ' },
  { id: 'winner', en: 'winner', vi: 'người thắng' },
  { id: 'payout', en: 'seller payout', vi: 'tiền trả người bán' },
  { id: 'notice', en: 'notice', vi: 'thông báo' },
];

/** Groups of entities that one business step must save together, as indexes into ENTITIES. */
export const TRANSACTIONS: ({ id: string; members: number[] } & L10n)[] = [
  { id: 'placeBid', members: [0, 1, 2, 3], en: 'Place a bid', vi: 'Đặt giá' },
  { id: 'settle', members: [4, 5, 6], en: 'Take payment', vi: 'Thu tiền' },
  { id: 'ship', members: [7, 8], en: 'Book shipping', vi: 'Đặt giao hàng' },
  { id: 'close', members: [9, 10, 11], en: 'Close the auction', vi: 'Đóng phiên' },
];

// Where the next cut goes, as the index of the first entity of a new service. Natural boundaries first.
const CUT_ORDER = [7, 4, 9, 2, 10, 5, 6, 1, 3, 8, 11];

export function clampServices(n: number): number {
  return Math.min(MAX_SERVICES, Math.max(MIN_SERVICES, Math.round(n)));
}

/** Entity indexes per service for a layout with `serviceCount` services (contiguous slices of ENTITIES). */
export function layout(serviceCount: number): number[][] {
  const k = clampServices(serviceCount);
  const cuts = [0, ...CUT_ORDER.slice(0, k - 1)].sort((a, b) => a - b);
  return cuts.map((start, i) => {
    const end = i + 1 < cuts.length ? cuts[i + 1] : ENTITIES.length;
    return Array.from({ length: end - start }, (_, j) => start + j);
  });
}

/** Say a bid passes through every service one after another: calls = services - 1, wait = calls x per-call time. */
export function bidPathCost(serviceCount: number, perCallMs: number): { calls: number; waitMs: number } {
  const calls = clampServices(serviceCount) - 1;
  return { calls, waitMs: calls * perCallMs };
}

/** Business steps whose entities end up in more than one service. */
export function crossingTransactions(serviceCount: number): string[] {
  const where = new Map<number, number>();
  layout(serviceCount).forEach((svc, i) => svc.forEach((e) => where.set(e, i)));
  return TRANSACTIONS.filter((t) => new Set(t.members.map((m) => where.get(m))).size > 1).map((t) => t.id);
}

export function transactionsAcross(serviceCount: number): number {
  return crossingTransactions(serviceCount).length;
}

export type SizeVerdict = 'too-big' | 'fits' | 'too-small';
/** Four services keep each business step whole; fewer lump unrelated needs, more split a step. */
export function sizeVerdict(serviceCount: number): SizeVerdict {
  const k = clampServices(serviceCount);
  if (k < TRANSACTIONS.length) return 'too-big';
  return k === TRANSACTIONS.length ? 'fits' : 'too-small';
}

// ---------- Demo 3: a saga after a winning bid ----------

export type SagaStatus = 'waiting' | 'done' | 'failed' | 'undone';
export type SagaStep = { id: string; en: string; vi: string; undoEn: string; undoVi: string };

export const SAGA_STEPS: SagaStep[] = [
  { id: 'charge', en: 'Charge the card', vi: 'Trừ tiền thẻ', undoEn: 'Refund the card', undoVi: 'Hoàn tiền thẻ' },
  { id: 'hold', en: 'Hold the item', vi: 'Giữ món hàng', undoEn: 'Release the item', undoVi: 'Nhả món hàng' },
  { id: 'ship', en: 'Book shipping', vi: 'Đặt giao hàng', undoEn: 'Cancel the shipment', undoVi: 'Hủy lô hàng' },
  { id: 'tell', en: 'Tell the seller', vi: 'Báo người bán', undoEn: 'Retract the message', undoVi: 'Thu hồi thông báo' },
];

export type OrderState = 'pending' | 'done' | 'rolledBack';
export type SagaFrame = { label: { en: string; vi: string }; statuses: SagaStatus[]; order: OrderState };
export type SagaRun = { frames: SagaFrame[]; final: OrderState; undoOrder: number[] };

/**
 * Run the steps in order. `failAt` is the 1-based step that fails (null: none fail). On failure the steps
 * that finished are undone in reverse order. The order stays `pending` until the last step succeeds or the
 * last undo finishes.
 */
export function runSaga(steps: SagaStep[], failAt: number | null): SagaRun {
  const statuses: SagaStatus[] = steps.map(() => 'waiting');
  const frames: SagaFrame[] = [];
  const snap = (en: string, vi: string, order: OrderState) =>
    frames.push({ label: { en, vi }, statuses: [...statuses], order });
  const undoOrder: number[] = [];
  snap('The auction closes with a winning bid.', 'Phiên đóng với một lượt thắng.', 'pending');
  for (let i = 0; i < steps.length; i++) {
    if (failAt !== null && failAt === i + 1) {
      statuses[i] = 'failed';
      snap(`${steps[i].en} fails.`, `${steps[i].vi}: thất bại.`, 'pending');
      for (let j = i - 1; j >= 0; j--) {
        statuses[j] = 'undone';
        undoOrder.push(j + 1);
        snap(`${steps[j].undoEn}.`, `${steps[j].undoVi}.`, j === 0 ? 'rolledBack' : 'pending');
      }
      if (i === 0) frames[frames.length - 1].order = 'rolledBack';
      return { frames, final: 'rolledBack', undoOrder };
    }
    statuses[i] = 'done';
    snap(`${steps[i].en}: done.`, `${steps[i].vi}: xong.`, i === steps.length - 1 ? 'done' : 'pending');
  }
  return { frames, final: 'done', undoOrder };
}
