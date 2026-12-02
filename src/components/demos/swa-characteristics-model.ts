// Plain models behind the two demos in arch-characteristics-defining-and-finding, kept out of the
// .tsx files so `node --test` can import them (src/utils/swa-characteristics-model.test.ts).
// Sources: Richards & Ford, Fundamentals of Software Architecture (2nd ed.), ch. 4 (the three
// criteria, security vs scalability, security costs performance) and ch. 5 (the Silicon Sandwiches
// analysis, seven slots, top three, which characteristic to drop first).

export type Bilingual = { en: string; vi: string };

/** the three tests of ch. 4, asked as yes/no questions */
export type Answers = {
  /** is it about how well the system works (a capability), not what it does (a feature)? */
  capability: boolean;
  /** does it need its own structure, beyond good coding habits? */
  structural: boolean;
  /** would the system fail without it? */
  critical: boolean;
};
export type TestKey = keyof Answers;
export const TEST_KEYS: TestKey[] = ['capability', 'structural', 'critical'];

export type Bin = 'architecture' | 'design' | 'leave-out';
export type Reason = 'structural' | 'coding-hygiene' | 'feature' | 'not-critical';

/** a feature is never a characteristic; a capability the system can live without is left out;
 *  a critical capability that good code can cover is design; otherwise it shapes the architecture */
export function classify(a: Answers): { bin: Bin; reason: Reason } {
  if (!a.capability) return { bin: 'leave-out', reason: 'feature' };
  if (!a.critical) return { bin: 'leave-out', reason: 'not-critical' };
  if (!a.structural) return { bin: 'design', reason: 'coding-hygiene' };
  return { bin: 'architecture', reason: 'structural' };
}

export type Card = {
  id: string;
  /** true when the card comes from the Silicon Sandwiches brief */
  kata: boolean;
  text: Bilingual;
  /** how this post reads the card */
  reading: Answers;
  bin: Bin;
  why: Bilingual;
};

export const CARDS: Card[] = [
  {
    id: 'order-pickup',
    kata: true,
    text: { en: 'Customers place an order and choose pickup or delivery', vi: 'Khách đặt món và chọn tự đến lấy hay giao tận nơi' },
    reading: { capability: false, structural: false, critical: true },
    bin: 'leave-out',
    why: {
      en: 'This is what the system does, a feature. It belongs to the domain design, not to the list of characteristics.',
      vi: 'Đây là việc hệ thống làm, tức một tính năng. Nó thuộc phần thiết kế nghiệp vụ, không nằm trong danh sách characteristic.',
    },
  },
  {
    id: 'scalability',
    kata: true,
    text: { en: 'Thousands of users today, maybe millions one day', vi: 'Hiện có vài nghìn người dùng, có thể một ngày lên tới hàng triệu' },
    reading: { capability: true, structural: true, critical: true },
    bin: 'architecture',
    why: {
      en: 'Scalability. The book says no amount of clever design lets one program grow past a certain point; after that the system has to be split up. That is structure.',
      vi: 'Đây là scalability. Sách nói code khéo đến đâu cũng không giúp một chương trình lớn mãi được; qua một ngưỡng nào đó hệ thống phải tách ra. Đó là chuyện cấu trúc.',
    },
  },
  {
    id: 'elasticity',
    kata: true,
    text: { en: 'Orders pile up around lunch and dinner (unwritten in the brief)', vi: 'Đơn dồn dập vào giờ trưa và giờ tối (brief không ghi)' },
    reading: { capability: true, structural: true, critical: true },
    bin: 'architecture',
    why: {
      en: 'Elasticity. Nobody wrote it down, but handling a sudden burst needs parts that can be added and removed fast, and a site that stalls at noon loses the day\'s best hour.',
      vi: 'Đây là elasticity. Không ai ghi ra, nhưng muốn chịu được một đợt tăng đột ngột thì hệ thống phải có những phần thêm bớt được thật nhanh, và một trang web đứng hình lúc 12 giờ là mất luôn giờ bán đông nhất trong ngày.',
    },
  },
  {
    id: 'payment-security',
    kata: true,
    text: { en: 'Payments stay safe', vi: 'Thanh toán luôn an toàn' },
    reading: { capability: true, structural: false, critical: true },
    bin: 'design',
    why: {
      en: 'Security matters, but a third-party processor handles the card data. Good habits (no card numbers in plain text, store little) are enough, so it is a design concern here.',
      vi: 'Bảo mật quan trọng, nhưng dữ liệu thẻ do một bên xử lý thanh toán khác lo. Chỉ cần giữ thói quen tốt (không để số thẻ ở dạng chữ thường, lưu càng ít càng tốt) là đủ, nên ở đây nó là việc của design.',
    },
  },
  {
    id: 'i18n',
    kata: true,
    text: { en: 'Works in other languages', vi: 'Dùng được bằng ngôn ngữ khác' },
    reading: { capability: true, structural: false, critical: true },
    bin: 'design',
    why: {
      en: 'Internationalization (i18n). Well-known coding techniques cover it without special structure. It shapes the screens more than the system.',
      vi: 'Đây là internationalization (i18n). Đã có sẵn nhiều kỹ thuật code để làm, không cần cấu trúc riêng. Nó ảnh hưởng tới giao diện nhiều hơn là tới hệ thống.',
    },
  },
  {
    id: 'usability',
    kata: true,
    text: { en: 'Screens easy for new staff', vi: 'Màn hình dễ dùng với nhân viên mới' },
    reading: { capability: true, structural: false, critical: true },
    bin: 'design',
    why: {
      en: 'Usability: the shop screens must be easy for new staff. That is screen design work, not system structure.',
      vi: 'Đây là usability: màn hình ở cửa hàng phải dễ dùng với nhân viên mới. Việc này nằm ở thiết kế màn hình, không phải ở cấu trúc hệ thống.',
    },
  },
  {
    id: 'trading-latency',
    kata: false,
    text: { en: 'A trading firm\'s new order system (nobody wrote "fast")', vi: 'Hệ thống đặt lệnh mới của một công ty giao dịch (không ai ghi chữ "nhanh")' },
    reading: { capability: true, structural: true, critical: true },
    bin: 'architecture',
    why: {
      en: 'Low latency. It is implicit: everyone in that business knows a slow order loses money. Getting it shapes where code runs and how parts talk.',
      vi: 'Đây là độ trễ thấp (low latency). Nó ngầm định: ai làm nghề này cũng biết lệnh chậm là mất tiền. Muốn đạt được thì phải tính từ chỗ code chạy ở đâu tới cách các phần nói chuyện với nhau.',
    },
  },
  {
    id: 'clinic-integrity',
    kata: false,
    text: { en: 'A clinic app reads results from lab machines', vi: 'Ứng dụng phòng khám đọc kết quả từ máy xét nghiệm' },
    reading: { capability: true, structural: true, critical: true },
    bin: 'architecture',
    why: {
      en: 'Data integrity. A lost or garbled reading can hurt a patient, so messages need guaranteed delivery and checks built into how parts connect.',
      vi: 'Đây là tính toàn vẹn dữ liệu (data integrity). Mất hay sai một kết quả có thể gây hại cho bệnh nhân, nên việc gửi nhận phải được đảm bảo và kiểm tra ngay trong cách các phần kết nối với nhau.',
    },
  },
  {
    id: 'internal-zero-downtime',
    kata: false,
    text: { en: 'Zero-downtime deploys for a report tool used once a month', vi: 'Deploy không gián đoạn cho một công cụ báo cáo mỗi tháng dùng một lần' },
    reading: { capability: true, structural: true, critical: false },
    bin: 'leave-out',
    why: {
      en: 'It is a real capability and it would need structure, but nobody is hurt if the tool is down for ten minutes on a quiet day. Every characteristic costs work, so leave it out.',
      vi: 'Đây đúng là một năng lực và cũng cần cấu trúc riêng, nhưng công cụ có ngừng mười phút vào một ngày vắng thì cũng chẳng ai bị ảnh hưởng. Characteristic nào cũng tốn công, nên bỏ nó ra.',
    },
  },
];

/** the questions that can change the result on the card's own reading path (see classify) */
function decisiveKeys(r: Answers): TestKey[] {
  if (!r.capability) return ['capability'];
  if (!r.critical) return ['capability', 'critical'];
  if (!r.structural) return ['capability', 'critical', 'structural'];
  return ['capability', 'critical', 'structural'];
}

/** which decisive answers differ from the post's reading of the card; empty when the reader
 *  lands in the same bin anyway, since the other differences cannot change the result */
export function cardMismatches(card: Card, a: Answers): TestKey[] {
  if (classify(a).bin === card.bin) return [];
  const decisive = decisiveKeys(card.reading);
  return TEST_KEYS.filter((k) => decisive.includes(k) && card.reading[k] !== a[k]);
}

// ---- Demo 2: seven slots, keep three ----

export type Candidate = { id: string; name: Bilingual; from: Bilingual };

export const CANDIDATES: Candidate[] = [
  { id: 'scalability', name: { en: 'Scalability', vi: 'Scalability' }, from: { en: 'thousands of users, maybe millions', vi: 'vài nghìn người dùng, có thể lên hàng triệu' } },
  { id: 'elasticity', name: { en: 'Elasticity', vi: 'Elasticity' }, from: { en: 'mealtime rushes', vi: 'giờ cao điểm bữa ăn' } },
  { id: 'availability', name: { en: 'Availability', vi: 'Availability' }, from: { en: 'implicit: customers must reach the site', vi: 'ngầm định: khách phải vào được trang' } },
  { id: 'performance', name: { en: 'Performance', vi: 'Performance' }, from: { en: 'fast pages on phones', vi: 'trang tải nhanh trên điện thoại' } },
  { id: 'customizability', name: { en: 'Customizability', vi: 'Customizability' }, from: { en: 'national and local deals', vi: 'khuyến mãi toàn quốc và từng cửa hàng' } },
  { id: 'security', name: { en: 'Security', vi: 'Security' }, from: { en: 'online payment', vi: 'thanh toán online' } },
  { id: 'feasibility', name: { en: 'Feasibility (simplicity)', vi: 'Feasibility (sự đơn giản)' }, from: { en: 'franchise owners on a budget', vi: 'chủ franchise có ngân sách hạn chế' } },
  { id: 'reliability', name: { en: 'Reliability', vi: 'Reliability' }, from: { en: 'outside map services', vi: 'dịch vụ bản đồ bên ngoài' } },
  { id: 'usability', name: { en: 'Usability', vi: 'Usability' }, from: { en: 'low-cost staff', vi: 'nhân viên chi phí thấp' } },
  { id: 'i18n', name: { en: 'Internationalization', vi: 'Internationalization' }, from: { en: 'shops overseas', vi: 'mở cửa hàng ở nước ngoài' } },
];

export const MAX_SLOTS = 7;
export const MAX_TOP = 3;

export type Board = { slots: string[]; others: string[]; top: string[] };
export const emptyBoard = (): Board => ({ slots: [], others: [], top: [] });

/** next free slot, or "others considered" once the seven slots are full */
export function addCandidate(b: Board, id: string): Board {
  if (b.slots.includes(id) || b.others.includes(id)) return b;
  if (b.slots.length < MAX_SLOTS) return { ...b, slots: [...b.slots, id] };
  return { ...b, others: [...b.others, id] };
}

export function removeCandidate(b: Board, id: string): Board {
  const slots = b.slots.filter((x) => x !== id);
  let others = b.others.filter((x) => x !== id);
  // a freed slot is refilled from "others considered", oldest first
  if (slots.length < MAX_SLOTS && others.length > 0 && b.slots.includes(id)) {
    slots.push(others[0]);
    others = others.slice(1);
  }
  return { slots, others, top: b.top.filter((x) => x !== id) };
}

/** tick or untick a slotted candidate; a fourth tick is ignored */
export function toggleTop(b: Board, id: string): Board {
  if (b.top.includes(id)) return { ...b, top: b.top.filter((x) => x !== id) };
  if (!b.slots.includes(id) || b.top.length >= MAX_TOP) return b;
  return { ...b, top: [...b.top, id] };
}

export type Tension = { pair: [string, string]; note: Bilingual };

export const TENSIONS: Tension[] = [
  {
    pair: ['security', 'performance'],
    note: {
      en: 'Security and performance: encrypting on the fly and hiding secrets behind extra steps slow every request (the book\'s own example).',
      vi: 'Security và performance: mã hóa liên tục và giấu bí mật sau nhiều lớp trung gian sẽ làm request nào cũng chậm đi (ví dụ của chính cuốn sách).',
    },
  },
  {
    pair: ['customizability', 'performance'],
    note: {
      en: 'Customizability and performance: a plug-in design for local deals adds hops and coupling, the book\'s reasons to think twice about it.',
      vi: 'Customizability và performance: thiết kế plug-in cho khuyến mãi từng cửa hàng thêm bước trung gian và thêm phụ thuộc, cũng là lý do sách khuyên cân nhắc kỹ.',
    },
  },
  {
    pair: ['elasticity', 'feasibility'],
    note: {
      en: 'Elasticity and feasibility: parts that scale out at noon cost money and skills that franchise owners on a budget may not have.',
      vi: 'Elasticity và feasibility: những phần tự mở rộng lúc 12 giờ trưa tốn tiền và đòi kỹ năng mà các chủ franchise ít vốn có thể không có.',
    },
  },
  {
    pair: ['availability', 'feasibility'],
    note: {
      en: 'Availability and feasibility: staying up through failures means spare copies and monitoring, which is the opposite of a cheap, simple setup.',
      vi: 'Availability và feasibility: muốn vẫn chạy khi có sự cố thì cần bản dự phòng và giám sát, trái ngược với một hệ thống rẻ và đơn giản.',
    },
  },
];

export function tensionsAmong(slotted: string[]): Tension[] {
  const set = new Set(slotted);
  return TENSIONS.filter((t) => set.has(t.pair[0]) && set.has(t.pair[1]));
}

/** a unitless effort score: each slot is one unit of work, each tension one more */
export function effort(slotted: string[]): number {
  return slotted.length + tensionsAmong(slotted).length;
}

/** the book's candidates to drop first for Silicon Sandwiches, among those slotted */
export function dropFirstHints(slotted: string[]): string[] {
  return ['customizability', 'performance'].filter((id) => slotted.includes(id));
}
