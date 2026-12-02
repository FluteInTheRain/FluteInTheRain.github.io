// Plain models behind the two demos in arch-service-based, kept out of the .tsx files so `node --test`
// can import them (src/utils/swa-servicebased-model.test.ts). No DOM, no randomness, no clock.
// Feature, service and table names are our own for the Silicon Sandwiches ordering site; the ideas
// (coarse domain services, ACID rollback vs compensating update, per-area entity libraries, the
// "about 12 services" rule of thumb) are Richards and Ford's, chapter 14.

// ---------- Demo 1: slice the shop ----------

export type Grain = 'one' | 'three' | 'six';
export type FeatureId = 'menu' | 'order' | 'pay' | 'kitchen' | 'delivery' | 'loyalty' | 'promo' | 'report';
export type ChangeId = 'cardRule' | 'orderTotal' | 'ticket' | 'points' | 'lunchDeal';
export type FailureId = 'payFails' | 'kitchenRefuses' | 'menuDown';

export type L10n = { en: string; vi: string };

export const FEATURES: ({ id: FeatureId } & L10n)[] = [
  { id: 'menu', en: 'Browse the menu', vi: 'Xem thực đơn' },
  { id: 'order', en: 'Place an order', vi: 'Đặt đơn' },
  { id: 'pay', en: 'Take payment', vi: 'Thanh toán' },
  { id: 'kitchen', en: 'Kitchen tickets', vi: 'Phiếu bếp' },
  { id: 'delivery', en: 'Track delivery', vi: 'Theo dõi giao hàng' },
  { id: 'loyalty', en: 'Loyalty points', vi: 'Điểm tích lũy' },
  { id: 'promo', en: 'Promotions', vi: 'Khuyến mãi' },
  { id: 'report', en: 'Sales reports', vi: 'Báo cáo doanh thu' },
];

export type Service = { id: string; features: FeatureId[] };

export const GRAINS: { id: Grain; en: string; vi: string; services: Service[] }[] = [
  {
    id: 'one',
    en: 'one program',
    vi: 'một chương trình',
    services: [{ id: 'Shop', features: ['menu', 'order', 'pay', 'kitchen', 'delivery', 'loyalty', 'promo', 'report'] }],
  },
  {
    id: 'three',
    en: 'three services',
    vi: 'ba service',
    services: [
      { id: 'Ordering', features: ['menu', 'order', 'pay', 'promo'] },
      { id: 'Fulfilment', features: ['kitchen', 'delivery'] },
      { id: 'Insights', features: ['loyalty', 'report'] },
    ],
  },
  {
    id: 'six',
    en: 'six services',
    vi: 'sáu service',
    services: [
      { id: 'Menu', features: ['menu', 'promo'] },
      { id: 'Order', features: ['order'] },
      { id: 'Payment', features: ['pay'] },
      { id: 'Kitchen', features: ['kitchen'] },
      { id: 'Delivery', features: ['delivery'] },
      { id: 'Insights', features: ['loyalty', 'report'] },
    ],
  },
];

export const CHANGES: ({ id: ChangeId; features: FeatureId[] } & L10n)[] = [
  { id: 'orderTotal', en: 'Change how an order total is worked out', vi: 'Đổi cách tính tổng tiền của một đơn', features: ['order'] },
  { id: 'cardRule', en: 'Accept a new kind of card', vi: 'Nhận thêm một loại thẻ mới', features: ['pay'] },
  { id: 'ticket', en: 'New kitchen ticket layout', vi: 'Đổi bố cục phiếu bếp', features: ['kitchen'] },
  { id: 'points', en: 'Loyalty points on every order', vi: 'Điểm tích lũy cho mọi đơn', features: ['order', 'loyalty'] },
  { id: 'lunchDeal', en: 'Lunch discount at checkout', vi: 'Giảm giá bữa trưa khi thanh toán', features: ['promo', 'order', 'pay'] },
];

/** `steps` are the features that write data, in order; the last one is the step that fails. */
export const FAILURES: ({ id: FailureId; steps: FeatureId[] } & L10n)[] = [
  { id: 'payFails', en: 'The card is declined after the order is saved', vi: 'Thẻ bị từ chối sau khi đơn đã được lưu', steps: ['order', 'pay'] },
  { id: 'kitchenRefuses', en: 'The kitchen refuses a ticket after the card was charged', vi: 'Bếp từ chối phiếu sau khi thẻ đã bị trừ tiền', steps: ['order', 'pay', 'kitchen'] },
  { id: 'menuDown', en: 'The menu page cannot load', vi: 'Trang thực đơn không tải được', steps: ['menu'] },
];

export function grainById(id: Grain) {
  const g = GRAINS.find((x) => x.id === id);
  if (!g) throw new Error(`unknown grain: ${id}`);
  return g;
}

export function changeById(id: ChangeId) {
  const c = CHANGES.find((x) => x.id === id);
  if (!c) throw new Error(`unknown change: ${id}`);
  return c;
}

export function failureById(id: FailureId) {
  const f = FAILURES.find((x) => x.id === id);
  if (!f) throw new Error(`unknown failure: ${id}`);
  return f;
}

/** The service that holds a feature under one layout. */
export function serviceOf(feature: FeatureId, grain: Grain): string {
  const s = grainById(grain).services.find((x) => x.features.includes(feature));
  if (!s) throw new Error(`feature ${feature} has no service in grain ${grain}`);
  return s.id;
}

/** Service ids that must be rebuilt and redeployed for a change, in layout order. */
export function redeployList(change: ChangeId, grain: Grain): string[] {
  const touched = new Set(changeById(change).features.map((f) => serviceOf(f, grain)));
  return grainById(grain).services.filter((s) => touched.has(s.id)).map((s) => s.id);
}

/** Features that ship again although the change did not touch them (they share a service with one that changed). */
export function collateralFeatures(change: ChangeId, grain: Grain): FeatureId[] {
  const changed = new Set(changeById(change).features);
  const out = new Set(redeployList(change, grain));
  return grainById(grain)
    .services.filter((s) => out.has(s.id))
    .flatMap((s) => s.features)
    .filter((f) => !changed.has(f));
}

export type Outcome =
  | { kind: 'nothing' }
  | { kind: 'rollback' }
  | { kind: 'compensate'; count: number };

/** One step cannot leave anything half done. When every step sits in one service one database transaction
 *  rolls them all back. Otherwise each earlier service other than the failing one holds a committed write
 *  that a hand-written compensating update must undo. */
export function failureOutcome(failure: FailureId, grain: Grain): Outcome {
  const steps = failureById(failure).steps;
  if (steps.length < 2) return { kind: 'nothing' };
  const owners = steps.map((s) => serviceOf(s, grain));
  const failing = owners[owners.length - 1];
  const earlier = new Set(owners.slice(0, -1).filter((o) => o !== failing));
  return earlier.size === 0 ? { kind: 'rollback' } : { kind: 'compensate', count: earlier.size };
}

export type CountVerdict = 'within' | 'too-many';

/** The authors' rule of thumb, not a study: no more than about 12 services when they share one database.
 *  12 is still within; 13 is too many. */
export function serviceCountVerdict(n: number): CountVerdict {
  if (!Number.isInteger(n) || n < 1) throw new Error(`service count must be a whole number of at least 1, got ${n}`);
  return n <= 12 ? 'within' : 'too-many';
}

// ---------- Demo 2: change a table, who is redeployed ----------

export type AreaId = 'common' | 'customer' | 'order' | 'kitchen' | 'billing';
export type LibraryMode = 'one' | 'perArea';

export const AREAS: ({ id: AreaId } & L10n)[] = [
  { id: 'common', en: 'common', vi: 'common' },
  { id: 'customer', en: 'customer', vi: 'customer' },
  { id: 'order', en: 'order', vi: 'order' },
  { id: 'kitchen', en: 'kitchen', vi: 'kitchen' },
  { id: 'billing', en: 'billing', vi: 'billing' },
];

export const SCHEMA_SERVICES: { id: string; areas: AreaId[] }[] = [
  { id: 'PlaceOrder', areas: ['common', 'customer', 'order'] },
  { id: 'Payment', areas: ['common', 'customer', 'billing'] },
  { id: 'Kitchen', areas: ['common', 'order', 'kitchen'] },
  { id: 'Delivery', areas: ['common', 'customer', 'order'] },
  { id: 'Menu', areas: ['common', 'kitchen'] },
  { id: 'Reports', areas: ['common', 'order', 'billing'] },
];

export type TableChangeId = 'invoice' | 'lineItem' | 'prepStep' | 'address' | 'country';

export const TABLE_CHANGES: ({ id: TableChangeId; table: string; area: AreaId } & L10n)[] = [
  { id: 'invoice', table: 'billing.invoice', area: 'billing', en: 'Add a column to the invoice table', vi: 'Thêm một cột vào bảng hóa đơn' },
  { id: 'lineItem', table: 'order.line_item', area: 'order', en: 'Rename a column in the order line table', vi: 'Đổi tên một cột ở bảng dòng đơn hàng' },
  { id: 'prepStep', table: 'kitchen.prep_step', area: 'kitchen', en: 'Add a column to the prep step table', vi: 'Thêm một cột vào bảng bước chuẩn bị' },
  { id: 'address', table: 'customer.address', area: 'customer', en: 'Split the street column of the address table', vi: 'Tách cột đường của bảng địa chỉ' },
  { id: 'country', table: 'common.country_code', area: 'common', en: 'Change the country code table', vi: 'Đổi bảng mã quốc gia' },
];

export function tableChangeById(id: TableChangeId) {
  const c = TABLE_CHANGES.find((x) => x.id === id);
  if (!c) throw new Error(`unknown table change: ${id}`);
  return c;
}

/** Service ids that must be rebuilt and redeployed after a table change in `area`. One shared entity library
 *  holds every table class, so every service uses it. With one library per area, only the services that use
 *  that area. */
export function affectedServices(
  area: AreaId,
  mode: LibraryMode,
  services: { id: string; areas: AreaId[] }[] = SCHEMA_SERVICES,
): string[] {
  if (mode === 'one') return services.map((s) => s.id);
  return services.filter((s) => s.areas.includes(area)).map((s) => s.id);
}

/** The common area is locked in version control: only the database owners change it. */
export function isLockedArea(area: AreaId): boolean {
  return area === 'common';
}
