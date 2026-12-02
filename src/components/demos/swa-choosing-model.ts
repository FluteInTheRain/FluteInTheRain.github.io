// Models behind the demos and figures of arch-choosing-a-style-and-patterns. Plain TypeScript, no Astro or
// React imports. Nothing here is random. The scoring table below is our own simplification of what the
// style posts (9 to 14) teach, written as demands a brief can make; it is not the book's star table.

export type Quanta = 'one' | 'many';
export type DataHome = 'shared' | 'per-service';
export type Comm = 'sync' | 'async';

/** What the brief demands. Each one is a plain sentence in the UI. */
export type Demand = 'cheap' | 'custom' | 'teams' | 'events' | 'bursts' | 'varied' | 'faults';
export const DEMANDS: Demand[] = ['cheap', 'custom', 'teams', 'events', 'bursts', 'varied', 'faults'];

export type StyleId =
  | 'modular-monolith'
  | 'layered'
  | 'microkernel'
  | 'service-based'
  | 'event-driven'
  | 'space-based'
  | 'microservices';

/** Listing order doubles as the last tie-break. */
export const STYLES: StyleId[] = [
  'modular-monolith',
  'layered',
  'microkernel',
  'service-based',
  'event-driven',
  'space-based',
  'microservices',
];

export interface L10n { en: string; vi: string }

export const STYLE_NAME: Record<StyleId, L10n> = {
  'modular-monolith': { en: 'Modular monolith', vi: 'Modular monolith' },
  layered: { en: 'Layered', vi: 'Layered' },
  microkernel: { en: 'Microkernel', vi: 'Microkernel' },
  'service-based': { en: 'Service-based', vi: 'Service-based' },
  'event-driven': { en: 'Event-driven', vi: 'Event-driven' },
  'space-based': { en: 'Space-based', vi: 'Space-based' },
  microservices: { en: 'Microservices', vi: 'Microservices' },
};

/** Fork 1 can allow a style or not. Monolithic styles carry one set of characteristics; the rest can carry several. */
const ONE_QUANTUM: StyleId[] = ['modular-monolith', 'layered', 'microkernel', 'service-based'];
const MANY_QUANTA: StyleId[] = ['service-based', 'event-driven', 'space-based', 'microservices'];

/** Relative cost to run and build, 1 cheapest. Breaks ties: when two styles fit equally, pick the cheaper one. */
export const COST: Record<StyleId, number> = {
  'modular-monolith': 1,
  layered: 1,
  microkernel: 1,
  'service-based': 2,
  'event-driven': 3,
  'space-based': 4,
  microservices: 5,
};

/** How well a style carries one demand: 0 not at all, 1 some, 2 well. */
export const FIT: Record<StyleId, Record<Demand, 0 | 1 | 2>> = {
  'modular-monolith': { cheap: 2, custom: 1, teams: 1, events: 0, bursts: 0, varied: 0, faults: 0 },
  layered: { cheap: 2, custom: 0, teams: 0, events: 0, bursts: 0, varied: 0, faults: 0 },
  microkernel: { cheap: 2, custom: 2, teams: 1, events: 0, bursts: 0, varied: 0, faults: 0 },
  'service-based': { cheap: 1, custom: 0, teams: 2, events: 0, bursts: 0, varied: 1, faults: 1 },
  'event-driven': { cheap: 0, custom: 0, teams: 1, events: 2, bursts: 1, varied: 1, faults: 2 },
  'space-based': { cheap: 0, custom: 0, teams: 0, events: 1, bursts: 2, varied: 0, faults: 1 },
  microservices: { cheap: 0, custom: 1, teams: 2, events: 1, bursts: 1, varied: 2, faults: 2 },
};

/** What each style costs you, as keys with text. Every style gives up at least one thing. */
export type GivesUp = 'scale' | 'elasticity' | 'faults' | 'simplicity' | 'cost' | 'testing' | 'order' | 'deploy' | 'speed';
export const GIVES_UP: Record<StyleId, GivesUp[]> = {
  'modular-monolith': ['scale', 'faults', 'deploy'],
  layered: ['scale', 'deploy', 'faults'],
  microkernel: ['scale', 'faults'],
  'service-based': ['deploy', 'elasticity'],
  'event-driven': ['simplicity', 'testing', 'order'],
  'space-based': ['simplicity', 'cost', 'testing'],
  microservices: ['simplicity', 'cost', 'speed'],
};

export const GIVES_UP_TEXT: Record<GivesUp, L10n> = {
  scale: { en: 'Scaling one busy part alone: the whole program scales together', vi: 'Scale riêng một phần đang quá tải: cả chương trình phải scale cùng nhau' },
  elasticity: { en: 'Fast growth and shrink for bursts', vi: 'Co giãn nhanh khi có đợt tăng đột biến' },
  faults: { en: 'Surviving a crash: one failure can take the whole program down', vi: 'Sống sót khi có sự cố: một lỗi có thể kéo cả chương trình xuống' },
  simplicity: { en: 'Simplicity: more moving parts to design, run and debug', vi: 'Sự đơn giản: nhiều bộ phận hơn để thiết kế, chạy và gỡ lỗi' },
  cost: { en: 'Money: the most expensive end of the range to build and run', vi: 'Tiền: đứng ở đầu đắt nhất để xây và vận hành' },
  testing: { en: 'Easy testing: behaviour depends on timing and on what else is running', vi: 'Test dễ dàng: hành vi phụ thuộc thời điểm và việc khác đang chạy' },
  order: { en: 'A clear step order: nobody holds the whole workflow', vi: 'Thứ tự bước rõ ràng: không ai giữ cả workflow' },
  deploy: { en: 'Deploying one area alone: a change ships with its neighbours', vi: 'Deploy riêng một mảng: thay đổi đi cùng các phần lân cận' },
  speed: { en: 'Raw speed: every call between services crosses the network', vi: 'Tốc độ thuần: mỗi lời gọi giữa các service đều đi qua mạng' },
};

export const DEMAND_TEXT: Record<Demand, L10n> = {
  cheap: { en: 'Lowest cost and simplest to run', vi: 'Rẻ nhất và dễ vận hành nhất' },
  custom: { en: 'Each customer needs their own variant', vi: 'Mỗi khách cần một biến thể riêng' },
  teams: { en: 'Several teams must deploy on their own', vi: 'Nhiều team phải tự deploy độc lập' },
  events: { en: 'Mostly reacting to things that already happened', vi: 'Phần lớn là phản ứng với việc đã xảy ra' },
  bursts: { en: 'Traffic arrives in sudden bursts', vi: 'Lưu lượng đến theo từng đợt đột biến' },
  varied: { en: 'Parts need very different scale or uptime', vi: 'Các phần cần mức scale hay uptime rất khác nhau' },
  faults: { en: 'One part failing must not stop the others', vi: 'Một phần hỏng không được làm dừng các phần khác' },
};

export interface Answers {
  quanta: Quanta;
  data: DataHome;
  comm: Comm;
  demands: Demand[];
}

export type WarningCode = 'no-demands' | 'shared-merges-quanta' | 'one-set-but-varied' | 'one-set-but-bursts';
export interface Conflict { a: Demand; b: Demand }

export const WARNING_TEXT: Record<WarningCode, L10n> = {
  'no-demands': {
    en: 'No demand is ticked, so there is nothing to weigh. The tool falls back to the cheapest style that fits fork 1.',
    vi: 'Chưa tick yêu cầu nào nên không có gì để cân. Công cụ quay về style rẻ nhất phù hợp với ngã rẽ 1.',
  },
  'shared-merges-quanta': {
    en: 'Several services over one shared database tie their fates together, so they count as one quantum (post 6). Either give each service its own data or answer fork 1 with "one".',
    vi: 'Nhiều service dùng chung một database sẽ gắn số phận với nhau, nên chúng tính là một quantum (bài 6). Hãy cho mỗi service dữ liệu riêng, hoặc trả lời "một" ở ngã rẽ 1.',
  },
  'one-set-but-varied': {
    en: 'You asked for parts with very different needs, but fork 1 says one set of characteristics. Those two answers disagree: parts that differ are several quanta.',
    vi: 'Bạn chọn các phần có nhu cầu rất khác nhau, nhưng ngã rẽ 1 nói chỉ có một bộ đặc tính. Hai câu trả lời này mâu thuẫn: các phần khác nhau là nhiều quantum.',
  },
  'one-set-but-bursts': {
    en: 'Sudden bursts want parts that grow and shrink alone, which a one-quantum style cannot do. Expect to pay for bursts with spare capacity, or answer fork 1 with "several".',
    vi: 'Đợt tăng đột biến cần các phần tự co giãn riêng, điều mà kiểu một quantum không làm được. Hãy chuẩn bị trả bằng năng lực dư, hoặc trả lời "nhiều" ở ngã rẽ 1.',
  },
};

/** Pairs of demands that pull the same style in opposite directions. Costly styles carry bursts, uptime and variety. */
const CONFLICTS: Conflict[] = [
  { a: 'cheap', b: 'bursts' },
  { a: 'cheap', b: 'faults' },
  { a: 'cheap', b: 'varied' },
];

export function findConflicts(demands: Demand[]): Conflict[] {
  return CONFLICTS.filter((c) => demands.includes(c.a) && demands.includes(c.b));
}

export function warnings(a: Answers): WarningCode[] {
  const out: WarningCode[] = [];
  if (a.demands.length === 0) out.push('no-demands');
  if (a.quanta === 'many' && a.data === 'shared') out.push('shared-merges-quanta');
  if (a.quanta === 'one' && a.demands.includes('varied')) out.push('one-set-but-varied');
  if (a.quanta === 'one' && a.demands.includes('bursts')) out.push('one-set-but-bursts');
  return out;
}

/** Points from the data and communication forks. Own simplification, kept small on purpose. */
function forkBonus(style: StyleId, a: Answers): number {
  // with no demand ticked there is nothing to weigh: the forks alone must not pick an expensive style
  if (a.demands.length === 0) return 0;
  let n = 0;
  if (a.data === 'per-service') {
    if (style === 'microservices') n += 1;
    if (style === 'service-based') n -= 1;
  } else if (style === 'microservices') n -= 1;
  if (a.comm === 'async' && (style === 'event-driven' || style === 'space-based')) n += 1;
  return n;
}

export function allowed(quanta: Quanta): StyleId[] {
  return quanta === 'one' ? ONE_QUANTUM : MANY_QUANTA;
}

export interface Ranked { style: StyleId; score: number }

/** Candidate styles, best first. Pure: the same answers always give the same order. */
export function rank(a: Answers): Ranked[] {
  const list = allowed(a.quanta).map((style) => {
    const demandPoints = a.demands.reduce((s, d) => s + FIT[style][d], 0);
    return { style, score: demandPoints + forkBonus(style, a) };
  });
  return list.sort(
    (x, y) => y.score - x.score || COST[x.style] - COST[y.style] || STYLES.indexOf(x.style) - STYLES.indexOf(y.style),
  );
}

export interface Recommendation {
  style: StyleId;
  runnerUp: StyleId;
  /** keys into GIVES_UP_TEXT; never empty */
  gives_up: GivesUp[];
  /** demands the style carries (fit 1 or 2) */
  why: Demand[];
  /** demands asked for that the style does not carry at all */
  unmet: Demand[];
  conflict: Conflict | null;
  warnings: WarningCode[];
  ranking: Ranked[];
}

export function recommend(a: Answers): Recommendation {
  const ranking = rank(a);
  const best = ranking[0].style;
  const conflicts = findConflicts(a.demands);
  return {
    style: best,
    runnerUp: ranking[1].style,
    gives_up: GIVES_UP[best],
    why: a.demands.filter((d) => FIT[best][d] > 0),
    unmet: a.demands.filter((d) => FIT[best][d] === 0),
    conflict: conflicts[0] ?? null,
    warnings: warnings(a),
    ranking,
  };
}

// ---- Presets: the two katas of the post, as answers to the forks.

export const PRESETS: Record<'sandwiches' | 'auction', { name: L10n; answers: Answers }> = {
  sandwiches: {
    name: { en: 'Silicon Sandwiches', vi: 'Silicon Sandwiches' },
    answers: { quanta: 'one', data: 'shared', comm: 'sync', demands: ['cheap', 'custom'] },
  },
  auction: {
    name: { en: 'Going, Going, Gone', vi: 'Going, Going, Gone' },
    answers: { quanta: 'many', data: 'per-service', comm: 'async', demands: ['bursts', 'varied', 'faults'] },
  },
};

// ---- A queue in front of a slow step (the Payment example).

/** Seconds the last of `arrivalsAtOnce` items waits if they all arrive together and are handled one by one. */
export function lastWaitSeconds(arrivalsAtOnce: number, secondsPerItem: number): number {
  return Math.max(0, arrivalsAtOnce) * Math.max(0, secondsPerItem);
}

/** True when the last item would wait longer than the caller is willing to: call and wait will time out. */
export function needsQueue(arrivalsAtOnce: number, secondsPerItem: number, timeoutSec: number): boolean {
  return lastWaitSeconds(arrivalsAtOnce, secondsPerItem) > timeoutSec;
}

export interface QueuePoint { t: number; waiting: number }

/**
 * Items waiting over time when `arrivals` items arrive evenly during `spanSeconds` and one item is finished
 * every `secondsPerItem`. Sampled once a second until the line is empty.
 */
export function queueSeries(arrivals: number, spanSeconds: number, secondsPerItem: number): QueuePoint[] {
  const out: QueuePoint[] = [];
  const end = Math.ceil(lastWaitSeconds(arrivals, secondsPerItem)) + 2;
  for (let t = 0; t <= Math.max(end, spanSeconds); t++) {
    const arrived = spanSeconds <= 0 ? arrivals : Math.min(arrivals, (arrivals * t) / spanSeconds);
    const served = secondsPerItem <= 0 ? arrived : Math.min(arrived, t / secondsPerItem);
    out.push({ t, waiting: Math.max(0, Math.round((arrived - served) * 100) / 100) });
  }
  return out;
}

// ---- CQRS: one store, or a write store and a read copy.

export type CqrsReason = 'must-see-write' | 'balanced' | 'read-heavy' | 'write-heavy';
export interface CqrsAdvice { verdict: 'single' | 'split'; reason: CqrsReason; skew: number }

/** How many times larger the bigger side is than the smaller one (the smaller side counts as at least 1). */
export function skew(readsPerSec: number, writesPerSec: number): number {
  const hi = Math.max(readsPerSec, writesPerSec);
  const lo = Math.max(1, Math.min(readsPerSec, writesPerSec));
  return hi / lo;
}

export const CQRS_SKEW_LIMIT = 5;

/** A read copy lags the write store, so a zero lag budget rules the split out whatever the volumes are. */
export function cqrsAdvice(readsPerSec: number, writesPerSec: number, lagBudgetSec: number): CqrsAdvice {
  const k = skew(readsPerSec, writesPerSec);
  if (lagBudgetSec <= 0) return { verdict: 'single', reason: 'must-see-write', skew: k };
  if (k < CQRS_SKEW_LIMIT) return { verdict: 'single', reason: 'balanced', skew: k };
  return { verdict: 'split', reason: readsPerSec >= writesPerSec ? 'read-heavy' : 'write-heavy', skew: k };
}

export const CQRS_REASON_TEXT: Record<CqrsReason, L10n> = {
  'must-see-write': {
    en: 'Readers must see a write at once, and a read copy always lags behind the write store. Keep one store.',
    vi: 'Người đọc phải thấy ngay dữ liệu vừa ghi, mà bản sao đọc luôn trễ hơn nơi ghi. Giữ một store.',
  },
  balanced: {
    en: 'Reads and writes are close in size, so a second store adds a lagging copy and gains little. One store is fine.',
    vi: 'Lượng đọc và lượng ghi gần nhau, nên store thứ hai chỉ thêm một bản sao bị trễ mà lợi không nhiều. Một store là đủ.',
  },
  'read-heavy': {
    en: 'Reads far outnumber writes. Give them their own copy, shaped for reading, and let it lag within the budget.',
    vi: 'Lượng đọc vượt xa lượng ghi. Hãy cho chúng một bản sao riêng, dựng để đọc, và để nó trễ trong ngưỡng cho phép.',
  },
  'write-heavy': {
    en: 'Writes far outnumber reads. Give writing its own store, built to absorb them, and build the read side from it within the lag budget.',
    vi: 'Lượng ghi vượt xa lượng đọc. Hãy cho việc ghi một store riêng, dựng để chịu tải, và dựng phía đọc từ đó trong ngưỡng trễ cho phép.',
  },
};
