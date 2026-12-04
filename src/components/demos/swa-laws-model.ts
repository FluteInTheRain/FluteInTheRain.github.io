// Plain models behind the demos in arch-intersections-and-laws, kept out of the .tsx files so
// `node --test` can import them (src/utils/swa-laws-model.test.ts). The numbers (machines, cache size,
// bidders per instance, factor weights) are our own assumptions for the three katas, stated in the post.
// The ideas (intersections of architecture, the three laws, the Out of Context antipattern) are
// Richards and Ford's, chapters 26 and 27. No randomness, no clock: the same input gives the same output,
// and inputs are never mutated.

// ---------- Demo 1: when memory runs out ----------

/** How many instances it takes to serve `users` people at once. */
export function instancesNeeded(users: number, usersPerInstance: number): number {
  if (!(usersPerInstance > 0)) throw new Error('usersPerInstance must be greater than 0');
  if (users <= 0) return 0;
  return Math.ceil(users / usersPerInstance);
}

/**
 * full: every instance holds the whole read-only copy of the lot data.
 * split: the copy is split across the instances, each holds one slice.
 * elastic: full copy in every instance, but the platform adds machines when memory runs out.
 */
export type MemoryMode = 'full' | 'split' | 'elastic';

export interface ClusterInput {
  users: number;
  usersPerInstance: number;
  /** memory one instance needs without the copy, in MB */
  appMb: number;
  /** memory of the whole copy, in MB */
  cacheMb: number;
  /** machines the platform team gave the service */
  vms: number;
  /** memory per machine, in MB */
  vmMb: number;
  mode: MemoryMode;
}

export interface ClusterResult {
  instances: number;
  usedMb: number;
  capacityMb: number;
  fits: boolean;
  /** machines in use: the fixed count, or more in elastic mode */
  vmsUsed: number;
}

/** Memory used against memory available. Memory is pooled across machines (no packing losses). */
export function clusterMemory(input: ClusterInput): ClusterResult {
  const { users, usersPerInstance, appMb, cacheMb, vms, vmMb, mode } = input;
  const instances = instancesNeeded(users, usersPerInstance);
  const perInstance = mode === 'split'
    ? appMb + (instances > 0 ? Math.ceil(cacheMb / instances) : 0)
    : appMb + cacheMb;
  const usedMb = instances * perInstance;
  if (mode === 'elastic') {
    const vmsUsed = Math.max(vms, Math.ceil(usedMb / vmMb));
    return { instances, usedMb, capacityMb: vmsUsed * vmMb, fits: true, vmsUsed };
  }
  const capacityMb = vms * vmMb;
  return { instances, usedMb, capacityMb, fits: usedMb <= capacityMb, vmsUsed: vms };
}

/** The largest number of bidders that still fits when every instance holds the full copy. */
export function crashPoint(input: Omit<ClusterInput, 'users' | 'mode'>): number {
  const { usersPerInstance, appMb, cacheMb, vms, vmMb } = input;
  if (!(usersPerInstance > 0)) throw new Error('usersPerInstance must be greater than 0');
  return Math.floor((vms * vmMb) / (appMb + cacheMb)) * usersPerInstance;
}

/** Extra milliseconds per read when only part of the copy is on the same instance. */
export function splitCacheCost(hitRateLocal: number, remoteMs: number): number {
  if (!(hitRateLocal >= 0 && hitRateLocal <= 1)) throw new Error('hitRateLocal must be between 0 and 1');
  return (1 - hitRateLocal) * remoteMs;
}

/** Going, Going, Gone launch week, our own assumptions (the post states them). */
export const GGG_CLUSTER = {
  usersPerInstance: 1500,
  appMb: 500,
  cacheMb: 1500,
  vms: 10,
  vmMb: 16000,
} as const;
export const GGG_PLANNED_BIDDERS = 150000;
/** an assumed network round trip to fetch a slice held by another instance */
export const REMOTE_READ_MS = 2;

// ---------- Demo 2: walk a design past each intersection ----------

export type KataId = 'ss' | 'gg' | 'ggg';
export type IntersectionId =
  | 'implementation' | 'infrastructure' | 'data' | 'practices'
  | 'teams' | 'integration' | 'enterprise' | 'business';
export type QualityId =
  | 'scalability' | 'elasticity' | 'responsiveness' | 'availability'
  | 'deployability' | 'maintainability' | 'evolvability' | 'security';

interface Txt { en: string; vi: string }

export const INTERSECTIONS: { id: IntersectionId; name: Txt; question: Txt }[] = [
  { id: 'implementation', name: { en: 'Code', vi: 'Code' },
    question: { en: 'Does the code keep the qualities, the structure and the rules the style was picked for?', vi: 'Code có giữ đúng chất lượng, cấu trúc và luật mà style được chọn vì chúng không?' } },
  { id: 'infrastructure', name: { en: 'Servers and network', vi: 'Hạ tầng và mạng' },
    question: { en: 'Where it runs: does the placement give the scale and uptime the style promises?', vi: 'Chỗ nó chạy: cách đặt máy có cho đúng mức scale và uptime mà style hứa không?' } },
  { id: 'data', name: { en: 'Data', vi: 'Dữ liệu' },
    question: { en: 'Do the database layout, store type and read/write mix fit the style?', vi: 'Cách chia database, loại kho và tỉ lệ đọc/ghi có hợp với style không?' } },
  { id: 'practices', name: { en: 'Build and release', vi: 'Build và release' },
    question: { en: 'Do the team’s testing and release habits match what the style assumes?', vi: 'Thói quen test và release của team có khớp với điều style mặc định không?' } },
  { id: 'teams', name: { en: 'Team split', vi: 'Cách chia team' },
    question: { en: 'Are the teams split the same way as the architecture?', vi: 'Team có được chia giống cách kiến trúc được chia không?' } },
  { id: 'integration', name: { en: 'Other systems', vi: 'Hệ thống khác' },
    question: { en: 'Can the systems it calls keep up, and does each keep its own quantum?', vi: 'Các hệ thống nó gọi có theo kịp không, và mỗi bên có giữ quantum riêng không?' } },
  { id: 'enterprise', name: { en: 'Company standards', vi: 'Chuẩn của công ty' },
    question: { en: 'Does it follow the company’s security, platform and documentation standards?', vi: 'Nó có theo chuẩn bảo mật, nền tảng và tài liệu của công ty không?' } },
  { id: 'business', name: { en: 'Business direction', vi: 'Hướng đi của doanh nghiệp' },
    question: { en: 'Does it fit where the business is heading next?', vi: 'Nó có hợp với hướng doanh nghiệp sắp đi không?' } },
];

export const QUALITY_ORDER: QualityId[] = [
  'scalability', 'elasticity', 'responsiveness', 'availability',
  'deployability', 'maintainability', 'evolvability', 'security',
];

export const QUALITY_NAMES: Record<QualityId, Txt> = {
  scalability: { en: 'scalability', vi: 'khả năng scale' },
  elasticity: { en: 'elasticity', vi: 'độ co giãn' },
  responsiveness: { en: 'responsiveness', vi: 'độ phản hồi' },
  availability: { en: 'availability', vi: 'độ sẵn sàng' },
  deployability: { en: 'deployability', vi: 'khả năng deploy' },
  maintainability: { en: 'maintainability', vi: 'khả năng bảo trì' },
  evolvability: { en: 'evolvability', vi: 'khả năng tiến hóa' },
  security: { en: 'security', vi: 'bảo mật' },
};

export interface Finding { text: Txt; risks: QualityId[] }

export const KATAS: { id: KataId; name: string; style: Txt }[] = [
  { id: 'ggg', name: 'Going, Going, Gone', style: { en: 'microservices', vi: 'microservices' } },
  { id: 'ss', name: 'Silicon Sandwiches', style: { en: 'modular monolith', vi: 'modular monolith' } },
  { id: 'gg', name: 'Going Green', style: { en: 'service-based', vi: 'service-based' } },
];

export const FINDINGS: Record<KataId, Record<IntersectionId, Finding>> = {
  ggg: {
    implementation: { risks: ['scalability', 'elasticity'], text: { en: 'Every Bid Capture instance holds a full copy of the lot data in memory.', vi: 'Mỗi instance Bid Capture giữ trọn một bản sao dữ liệu phiên đấu giá trong bộ nhớ.' } },
    infrastructure: { risks: ['elasticity', 'availability'], text: { en: 'The services are packed onto a fixed set of ten machines.', vi: 'Các service bị dồn lên một nhóm cố định mười máy.' } },
    data: { risks: ['responsiveness', 'scalability'], text: { en: 'Bid history is written all the time, but sits in a store tuned for reads.', vi: 'Lịch sử bid được ghi liên tục, nhưng nằm trong một kho tối ưu cho việc đọc.' } },
    practices: { risks: ['deployability'], text: { en: 'Releases are done by hand, one service at a time, at night.', vi: 'Release làm bằng tay, từng service một, vào ban đêm.' } },
    teams: { risks: ['deployability', 'evolvability'], text: { en: 'One team owns every back end and one owns every app: a split by layer.', vi: 'Một team giữ mọi back end, một team giữ mọi app: chia theo tầng.' } },
    integration: { risks: ['availability', 'responsiveness'], text: { en: 'Payment calls the provider and waits, and the provider takes one payment every 500 ms.', vi: 'Payment gọi nhà cung cấp rồi chờ, mà nhà cung cấp chỉ xử lý một giao dịch mỗi 500 ms.' } },
    enterprise: { risks: ['maintainability'], text: { en: 'The video service uses a vendor nobody else in the company knows how to run.', vi: 'Service video dùng một nhà cung cấp mà không ai khác trong công ty biết vận hành.' } },
    business: { risks: ['evolvability'], text: { en: 'Auction houses want a new kind of sale every few months.', vi: 'Các nhà đấu giá muốn thêm một kiểu phiên mới vài tháng một lần.' } },
  },
  ss: {
    implementation: { risks: ['maintainability', 'evolvability'], text: { en: 'Screens query the database directly “just for one report”.', vi: 'Màn hình gọi thẳng database “chỉ cho một báo cáo thôi”.' } },
    infrastructure: { risks: ['availability'], text: { en: 'The whole system runs on one server in one shop’s back office.', vi: 'Cả hệ thống chạy trên một server đặt trong kho của một tiệm.' } },
    data: { risks: ['responsiveness'], text: { en: 'The menu is read thousands of times a day but stored for heavy writes.', vi: 'Menu được đọc hàng nghìn lần mỗi ngày nhưng lưu theo kiểu dành cho ghi nhiều.' } },
    practices: { risks: ['deployability', 'maintainability'], text: { en: 'There are no automated tests, so each menu change is checked by hand.', vi: 'Không có test tự động, nên mỗi lần đổi menu đều phải kiểm tra bằng tay.' } },
    teams: { risks: ['deployability', 'evolvability'], text: { en: 'Teams are split by layer, so one module change needs three teams.', vi: 'Team chia theo tầng, nên đổi một module cần tới ba team.' } },
    integration: { risks: ['responsiveness'], text: { en: 'The delivery partner takes orders in a batch every 15 minutes.', vi: 'Đối tác giao hàng chỉ nhận đơn theo lô, 15 phút một lần.' } },
    enterprise: { risks: ['security'], text: { en: 'Card payments skip the company’s payment security standard.', vi: 'Thanh toán thẻ bỏ qua chuẩn bảo mật thanh toán của công ty.' } },
    business: { risks: ['evolvability'], text: { en: 'The owners plan to open abroad and buy chains with their own menu systems.', vi: 'Chủ chuỗi định mở ở nước ngoài và mua lại các chuỗi có hệ thống menu riêng.' } },
  },
  gg: {
    implementation: { risks: ['maintainability', 'evolvability'], text: { en: 'The assessment rules are copied into the kiosk code and the website code.', vi: 'Luật định giá bị chép riêng vào code kiosk và code website.' } },
    infrastructure: { risks: ['responsiveness', 'availability'], text: { en: 'Kiosks in three cities call servers in one region far away.', vi: 'Kiosk ở ba thành phố gọi về server ở một vùng rất xa.' } },
    data: { risks: ['deployability', 'evolvability'], text: { en: 'Assessment and accounting still share one database.', vi: 'Định giá và kế toán vẫn dùng chung một database.' } },
    practices: { risks: ['deployability'], text: { en: 'Each new phone model is added by hand, with no tests.', vi: 'Mỗi mẫu điện thoại mới được thêm bằng tay, không có test.' } },
    teams: { risks: ['evolvability'], text: { en: 'Teams are split into kiosk, web and back end, not by assessment and accounting.', vi: 'Team chia thành kiosk, web và back end, không theo định giá và kế toán.' } },
    integration: { risks: ['responsiveness'], text: { en: 'The recycling partner accepts only a nightly file, but customers want live status.', vi: 'Đối tác tái chế chỉ nhận một file mỗi đêm, trong khi khách muốn xem trạng thái ngay.' } },
    enterprise: { risks: ['security'], text: { en: 'Payouts do not follow the company’s audit standard.', vi: 'Việc trả tiền không theo chuẩn kiểm toán của công ty.' } },
    business: { risks: ['scalability', 'evolvability'], text: { en: 'The company plans to grow into two new countries next year.', vi: 'Công ty định mở thêm hai nước mới vào năm sau.' } },
  },
};

export type Marks = Record<IntersectionId, boolean>;

/** The qualities at risk, in QUALITY_ORDER, for the intersections marked not aligned (false). */
export function auditKata(kata: KataId, marks: Marks): QualityId[] {
  const findings = FINDINGS[kata];
  if (!findings) throw new Error(`unknown kata: ${kata}`);
  const atRisk = new Set<QualityId>();
  for (const { id } of INTERSECTIONS) {
    if (marks[id] === false) for (const q of findings[id].risks) atRisk.add(q);
  }
  return QUALITY_ORDER.filter((q) => atRisk.has(q));
}

export function allAligned(): Marks {
  return Object.fromEntries(INTERSECTIONS.map(({ id }) => [id, true])) as Marks;
}

// ---------- Demo 3: same question, new answer ----------

export type FactorId = 'platforms' | 'churn' | 'callTime' | 'networkFailure' | 'buildCheck';
export type Score = -1 | 0 | 1;
export type Weights = Record<FactorId, number>;

export const FACTORS: { id: FactorId; name: Txt }[] = [
  { id: 'platforms', name: { en: 'Number of platforms', vi: 'Số nền tảng' } },
  { id: 'churn', name: { en: 'How often the rules change', vi: 'Luật đổi thường xuyên cỡ nào' } },
  { id: 'callTime', name: { en: 'Extra time per call', vi: 'Thời gian thêm mỗi lần gọi' } },
  { id: 'networkFailure', name: { en: 'What a network failure stops', vi: 'Mạng lỗi thì cái gì dừng' } },
  { id: 'buildCheck', name: { en: 'Breaking changes caught at build time', vi: 'Thay đổi gây vỡ bị bắt lúc build' } },
];

export interface Option { id: string; name: Txt; scores: Record<FactorId, Score> }

export const REUSE_OPTIONS: Option[] = [
  { id: 'library', name: { en: 'Shared library', vi: 'Thư viện dùng chung' },
    scores: { platforms: -1, churn: -1, callTime: 1, networkFailure: 1, buildCheck: 1 } },
  { id: 'service', name: { en: 'Shared service', vi: 'Service dùng chung' },
    scores: { platforms: 1, churn: 1, callTime: -1, networkFailure: -1, buildCheck: -1 } },
];

/** Going Green's context in year 1, 2 and 3 (0 = does not matter, 5 = matters most). Our own weights. */
export const GG_YEARS: Record<1 | 2 | 3, Weights> = {
  1: { platforms: 0, churn: 2, callTime: 4, networkFailure: 4, buildCheck: 3 },
  2: { platforms: 2, churn: 4, callTime: 3, networkFailure: 3, buildCheck: 3 },
  3: { platforms: 5, churn: 5, callTime: 2, networkFailure: 2, buildCheck: 2 },
};

export interface Ranking { totals: Record<string, number>; winners: string[] }

function rank(options: Option[], value: (o: Option) => number): Ranking {
  const totals: Record<string, number> = {};
  for (const o of options) totals[o.id] = value(o);
  const best = Math.max(...options.map((o) => totals[o.id]));
  return { totals, winners: options.filter((o) => totals[o.id] === best).map((o) => o.id) };
}

/** Count the pluses, with no weights: the Out of Context tally. */
export function tallyPluses(options: Option[]): Ranking {
  return rank(options, (o) => FACTORS.filter((f) => o.scores[f.id] === 1).length);
}

/** Sum weight times score per option. Ties return every winner in input order. */
export function weightedScores(options: Option[], weights: Weights): Ranking {
  if (FACTORS.every((f) => !weights[f.id])) throw new Error('at least one weight must be above 0');
  return rank(options, (o) => FACTORS.reduce((sum, f) => sum + weights[f.id] * o.scores[f.id], 0));
}

/** Factors whose weight moved by at least `threshold`, in factor order. */
export function contextDrift(recorded: Weights, current: Weights, threshold = 2): FactorId[] {
  return FACTORS.filter((f) => Math.abs(current[f.id] - recorded[f.id]) >= threshold).map((f) => f.id);
}

export interface Reanalysis {
  needed: boolean;
  recordedWinners: string[];
  currentWinners: string[];
  drifted: FactorId[];
  /** true when the weighted winner is not the same as when the decision was recorded */
  flipped: boolean;
}

/**
 * Re-run the analysis when the weighted winner changed, or when a factor that drifted was one of the
 * two that weighed most when the decision was recorded.
 */
export function needsReanalysis(recorded: Weights, current: Weights, options: Option[]): Reanalysis {
  const recordedWinners = weightedScores(options, recorded).winners;
  const currentWinners = weightedScores(options, current).winners;
  const drifted = contextDrift(recorded, current);
  const topTwo = [...FACTORS]
    .map((f, i) => ({ id: f.id, w: recorded[f.id], i }))
    .sort((a, b) => b.w - a.w || a.i - b.i)
    .slice(0, 2)
    .map((f) => f.id);
  const flipped = recordedWinners.join() !== currentWinners.join();
  return {
    needed: flipped || drifted.some((d) => topTwo.includes(d)),
    recordedWinners,
    currentWinners,
    drifted,
    flipped,
  };
}
