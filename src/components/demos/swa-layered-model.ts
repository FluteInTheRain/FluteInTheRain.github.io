// Plain models behind the two demos in arch-layered-and-modular-monolith, kept out of the .tsx
// files so `node --test` can import them (src/utils/swa-layered-model.test.ts).
// Layer and module names are our own for the Silicon Sandwiches ordering site; the ideas (closed and
// open layers, sinkhole, domain partitioning) are Richards and Ford's, chapters 10 and 11.

// ---------- Demo 1: one change, two ways of slicing ----------

export type LayerId = 'screens' | 'rules' | 'queries' | 'tables';
export type ModuleId = 'placeOrder' | 'payment' | 'kitchen' | 'delivery' | 'menu';
export type Slicing = 'layers' | 'domains';
export type ChangeId = 'loyalty' | 'swapScreens' | 'swapDatabase' | 'deliveryFee';

export const LAYERS: { id: LayerId; en: string; vi: string }[] = [
  { id: 'screens', en: 'screens', vi: 'màn hình' },
  { id: 'rules', en: 'rules', vi: 'quy tắc' },
  { id: 'queries', en: 'queries', vi: 'truy vấn' },
  { id: 'tables', en: 'tables', vi: 'bảng dữ liệu' },
];

export const MODULES: { id: ModuleId; en: string; vi: string }[] = [
  { id: 'placeOrder', en: 'PlaceOrder', vi: 'PlaceOrder' },
  { id: 'payment', en: 'Payment', vi: 'Payment' },
  { id: 'kitchen', en: 'Kitchen', vi: 'Kitchen' },
  { id: 'delivery', en: 'Delivery', vi: 'Delivery' },
  { id: 'menu', en: 'Menu', vi: 'Menu' },
];

export type Change = {
  id: ChangeId;
  en: string;
  vi: string;
  /** kind of change: a business change follows the domain, a technical one follows the layer */
  kind: 'business' | 'technical';
  layers: LayerId[];
  modules: ModuleId[];
};

export const CHANGES: Change[] = [
  {
    id: 'loyalty',
    en: 'Add loyalty points to every order',
    vi: 'Thêm điểm tích lũy cho mọi đơn hàng',
    kind: 'business',
    layers: ['screens', 'rules', 'queries', 'tables'],
    modules: ['placeOrder'],
  },
  {
    id: 'deliveryFee',
    en: 'New delivery fee rule: free above a set order total',
    vi: 'Quy tắc phí giao hàng mới: miễn phí khi đơn đạt mức nhất định',
    kind: 'business',
    layers: ['screens', 'rules'],
    modules: ['delivery'],
  },
  {
    id: 'swapScreens',
    en: 'Swap the screen framework',
    vi: 'Đổi framework dựng màn hình',
    kind: 'technical',
    layers: ['screens'],
    modules: ['placeOrder', 'payment', 'kitchen', 'delivery', 'menu'],
  },
  {
    id: 'swapDatabase',
    en: 'Move to another database vendor',
    vi: 'Chuyển sang database của hãng khác',
    kind: 'technical',
    layers: ['queries', 'tables'],
    modules: ['placeOrder', 'payment', 'kitchen', 'delivery', 'menu'],
  },
];

export function changeById(id: ChangeId): Change {
  const c = CHANGES.find((x) => x.id === id);
  if (!c) throw new Error(`unknown change: ${id}`);
  return c;
}

/** Top-level folders a change touches under one slicing. */
export function touchedFolders(id: ChangeId, slicing: Slicing): string[] {
  const c = changeById(id);
  return slicing === 'layers' ? [...c.layers] : [...c.modules];
}

export function totalFolders(slicing: Slicing): number {
  return slicing === 'layers' ? LAYERS.length : MODULES.length;
}

/** Which slicing needs fewer top-level folders for this change; equal counts are a tie. */
export function cheaperSlicing(id: ChangeId): Slicing | 'tie' {
  const l = touchedFolders(id, 'layers').length;
  const d = touchedFolders(id, 'domains').length;
  return l < d ? 'layers' : d < l ? 'domains' : 'tie';
}

// ---------- Demo 2: the sinkhole count and open layers ----------

export type SinkholeVerdict = 'none' | 'fine' | 'watch' | 'wrong';

/** Share of requests that only pass through; an empty log is 0, not NaN. */
export function sinkholeRatio(passThrough: boolean[]): number {
  return passThrough.length === 0 ? 0 : passThrough.filter(Boolean).length / passThrough.length;
}

/** The authors' rule of thumb (not a study): about 20% pass-through is normal, about 80% says the
 *  style does not fit. Boundaries are inclusive and compared as integers: 6 of 30 and below is
 *  fine, 24 of 30 and above is wrong. */
export function sinkholeVerdict(passThrough: boolean[]): SinkholeVerdict {
  const n = passThrough.length;
  if (n === 0) return 'none';
  const p = passThrough.filter(Boolean).length;
  if (p * 5 <= n) return 'fine';
  if (p * 5 >= n * 4) return 'wrong';
  return 'watch';
}

export type Hop = 'logic' | 'relay';
export type Request = { id: number; en: string; vi: string; business: Hop };

// Two fixed 30-request logs for the sandwich site: a normal ordering day (6 relays) and a day of
// mostly look-ups (25 relays). No randomness.
const ORDERING: [string, string, Hop][] = [
  ['Place an order: check the shop is open, apply the deal of the day', 'Đặt đơn: kiểm tra tiệm còn mở, áp ưu đãi trong ngày', 'logic'],
  ['Pay for an order: check the total and the card', 'Thanh toán đơn: kiểm tra tổng tiền và thẻ', 'logic'],
  ['Show the menu', 'Xem thực đơn', 'relay'],
  ['Mark a sandwich as ready: only if the kitchen accepted it', 'Đánh dấu bánh xong: chỉ khi bếp đã nhận', 'logic'],
  ['Assign a driver: pick the closest free one', 'Giao cho tài xế: chọn người rảnh gần nhất', 'logic'],
  ['Place an order: refuse items that ran out', 'Đặt đơn: từ chối món đã hết', 'logic'],
  ['Show one order’s status', 'Xem trạng thái một đơn', 'relay'],
  ['Cancel an order: refund only before the kitchen starts', 'Hủy đơn: chỉ hoàn tiền trước khi bếp bắt đầu', 'logic'],
  ['Pay for an order: split between two cards', 'Thanh toán đơn: chia giữa hai thẻ', 'logic'],
  ['Place an order: add the delivery fee', 'Đặt đơn: cộng phí giao hàng', 'logic'],
  ['Show the opening hours', 'Xem giờ mở cửa', 'relay'],
  ['Mark a sandwich as ready: notify the driver', 'Đánh dấu bánh xong: báo cho tài xế', 'logic'],
  ['Pay for an order: apply a voucher', 'Thanh toán đơn: áp mã giảm giá', 'logic'],
  ['Place an order: check the delivery address is in range', 'Đặt đơn: kiểm tra địa chỉ có trong vùng giao', 'logic'],
  ['Show a customer’s past orders', 'Xem các đơn cũ của khách', 'relay'],
  ['Assign a driver: reassign if the first one declines', 'Giao cho tài xế: giao lại nếu người đầu từ chối', 'logic'],
  ['Pay for an order: retry a failed card', 'Thanh toán đơn: thử lại thẻ bị lỗi', 'logic'],
  ['Place an order: limit large orders to one shop', 'Đặt đơn: giới hạn đơn lớn về một tiệm', 'logic'],
  ['Mark delivered: close the order and start the review request', 'Đánh dấu đã giao: đóng đơn và gửi lời mời đánh giá', 'logic'],
  ['Show the price list', 'Xem bảng giá', 'relay'],
  ['Place an order: apply the student discount', 'Đặt đơn: áp giảm giá sinh viên', 'logic'],
  ['Pay for an order: check the total against the cart', 'Thanh toán đơn: đối chiếu tổng tiền với giỏ hàng', 'logic'],
  ['Mark a sandwich as ready: reject if already delivered', 'Đánh dấu bánh xong: từ chối nếu đã giao', 'logic'],
  ['Assign a driver: skip drivers over their hours', 'Giao cho tài xế: bỏ qua tài xế quá giờ làm', 'logic'],
  ['Place an order: check the allergy notes are not empty for nut items', 'Đặt đơn: kiểm tra ghi chú dị ứng với món có hạt', 'logic'],
  ['Show the shop’s address', 'Xem địa chỉ tiệm', 'relay'],
  ['Pay for an order: round the total', 'Thanh toán đơn: làm tròn tổng tiền', 'logic'],
  ['Cancel an order: check who asked', 'Hủy đơn: kiểm tra ai yêu cầu', 'logic'],
  ['Place an order: check the pickup time is later than now', 'Đặt đơn: kiểm tra giờ lấy hàng sau thời điểm hiện tại', 'logic'],
  ['Mark delivered: record the time', 'Đánh dấu đã giao: ghi lại thời gian', 'logic'],
];

const LOOKUPS: [string, string, Hop][] = [
  ['Show the menu', 'Xem thực đơn', 'relay'],
  ['Show one order’s status', 'Xem trạng thái một đơn', 'relay'],
  ['Show the opening hours', 'Xem giờ mở cửa', 'relay'],
  ['Show a customer’s past orders', 'Xem các đơn cũ của khách', 'relay'],
  ['Show the price list', 'Xem bảng giá', 'relay'],
  ['Show the list of shops', 'Xem danh sách tiệm', 'relay'],
  ['Show a driver’s route', 'Xem lộ trình của tài xế', 'relay'],
  ['Show today’s deals', 'Xem ưu đãi hôm nay', 'relay'],
  ['Show a shop’s address', 'Xem địa chỉ tiệm', 'relay'],
  ['Show one sandwich’s ingredients', 'Xem nguyên liệu một loại bánh', 'relay'],
  ['Show the order history for a shop', 'Xem lịch sử đơn của một tiệm', 'relay'],
  ['Show the payment methods', 'Xem các cách thanh toán', 'relay'],
  ['Show the delivery zones', 'Xem vùng giao hàng', 'relay'],
  ['Show a customer’s saved addresses', 'Xem địa chỉ đã lưu của khách', 'relay'],
  ['Show the kitchen’s queue', 'Xem hàng đợi của bếp', 'relay'],
  ['Place an order: check the shop is open', 'Đặt đơn: kiểm tra tiệm còn mở', 'logic'],
  ['Show the allergy list', 'Xem danh sách dị ứng', 'relay'],
  ['Show the contact page', 'Xem trang liên hệ', 'relay'],
  ['Show the receipt for an order', 'Xem hóa đơn của một đơn', 'relay'],
  ['Show a driver’s shift', 'Xem ca làm của tài xế', 'relay'],
  ['Pay for an order: check the card', 'Thanh toán đơn: kiểm tra thẻ', 'logic'],
  ['Show the sandwich of the day', 'Xem bánh của ngày', 'relay'],
  ['Show the list of vouchers', 'Xem danh sách mã giảm giá', 'relay'],
  ['Show the shop’s rating', 'Xem điểm đánh giá của tiệm', 'relay'],
  ['Show a customer’s profile', 'Xem hồ sơ khách', 'relay'],
  ['Mark a sandwich as ready: only if the kitchen accepted it', 'Đánh dấu bánh xong: chỉ khi bếp đã nhận', 'logic'],
  ['Assign a driver: pick the closest free one', 'Giao cho tài xế: chọn người rảnh gần nhất', 'logic'],
  ['Pay for an order: take the voucher off the total', 'Thanh toán đơn: trừ mã giảm giá khỏi tổng tiền', 'logic'],
  ['Show the newsletter sign-up page', 'Xem trang đăng ký bản tin', 'relay'],
  ['Show the store map', 'Xem bản đồ tiệm', 'relay'],
];

const toLog = (rows: [string, string, Hop][]): Request[] => rows.map(([en, vi, business], i) => ({ id: i + 1, en, vi, business }));

export const LOG_ORDERING: Request[] = toLog(ORDERING);
export const LOG_LOOKUPS: Request[] = toLog(LOOKUPS);

/** The pass-through flags a log starts with (a request is pass-through when the business layer only relays it). */
export function startingMarks(log: Request[]): boolean[] {
  return log.map((r) => r.business === 'relay');
}

// Layers of the open-layer lab, top to bottom. `services` is the shared layer of date, audit and
// logging helpers that the book adds below Business.
export type LabLayerId = 'presentation' | 'business' | 'services' | 'persistence';
export const LAB_LAYERS: { id: LabLayerId; en: string; vi: string }[] = [
  { id: 'presentation', en: 'Presentation', vi: 'Presentation' },
  { id: 'business', en: 'Business', vi: 'Business' },
  { id: 'services', en: 'Services', vi: 'Services' },
  { id: 'persistence', en: 'Persistence', vi: 'Persistence' },
];

const order = (l: LabLayerId) => LAB_LAYERS.findIndex((x) => x.id === l);

/** A call may only go down. It may skip a layer only if that layer is open; a closed layer in
 *  between blocks it. A layer calling itself is not a cross-layer call and returns false. */
export function canCall(from: LabLayerId, to: LabLayerId, open: LabLayerId[]): boolean {
  const f = order(from);
  const t = order(to);
  if (t <= f) return false;
  for (let i = f + 1; i < t; i++) if (!open.includes(LAB_LAYERS[i].id)) return false;
  return true;
}

/** Every allowed call that jumps over at least one layer: the price of opening layers. */
export function skippingCalls(open: LabLayerId[]): [LabLayerId, LabLayerId][] {
  const out: [LabLayerId, LabLayerId][] = [];
  for (let f = 0; f < LAB_LAYERS.length; f++)
    for (let t = f + 2; t < LAB_LAYERS.length; t++)
      if (canCall(LAB_LAYERS[f].id, LAB_LAYERS[t].id, open)) out.push([LAB_LAYERS[f].id, LAB_LAYERS[t].id]);
  return out;
}

/** Layers that some allowed call jumps over: whatever they guarantee (a rule, a check) no longer
 *  holds for those calls. Listed top to bottom. */
export function skippedLayers(open: LabLayerId[]): LabLayerId[] {
  const hit = new Set<LabLayerId>();
  for (const [f, t] of skippingCalls(open))
    for (let i = order(f) + 1; i < order(t); i++) hit.add(LAB_LAYERS[i].id);
  return LAB_LAYERS.map((l) => l.id).filter((id) => hit.has(id));
}
