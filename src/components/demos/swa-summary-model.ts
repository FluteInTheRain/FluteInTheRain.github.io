// Models behind the demos and figures of arch-summary (post 21). Plain TypeScript, no Astro or React imports,
// nothing random. Every kata decision below restates what an earlier post of the series decided, and names
// that post; where a step is our own application of a post's tool (not a decision that post made), the `why`
// text says so. The post's prose quotes these cells, so a change here must be a deliberate one.

export interface L { en: string; vi: string }
export type KataId = 'sandwiches' | 'green' | 'auction';
export type StepId = 'characteristics' | 'quanta' | 'components' | 'cut' | 'style' | 'talk' | 'checks' | 'risks' | 'record';

export const KATAS: KataId[] = ['sandwiches', 'green', 'auction'];
export const KATA_NAME: Record<KataId, L> = {
  sandwiches: { en: 'Silicon Sandwiches', vi: 'Silicon Sandwiches' },
  green: { en: 'Going Green', vi: 'Going Green' },
  auction: { en: 'Going, Going, Gone', vi: 'Going, Going, Gone' },
};

/** The posts of the series a step or a cell can point at. Slugs must match src/data/series.ts. */
export const POSTS: Record<number, string> = {
  1: 'arch-big-picture',
  2: 'arch-thinking-like-an-architect',
  3: 'arch-modularity-cohesion-coupling-connascence',
  4: 'arch-characteristics-defining-and-finding',
  5: 'arch-fitness-functions-governance',
  6: 'arch-quantum-scope',
  7: 'arch-component-based-thinking',
  8: 'arch-monolith-or-distributed',
  9: 'arch-layered-and-modular-monolith',
  10: 'arch-pipeline-and-microkernel',
  11: 'arch-service-based',
  12: 'arch-event-driven-broker-mediator',
  13: 'arch-space-based-load-spikes',
  14: 'arch-soa-and-microservices',
  15: 'arch-choosing-a-style-and-patterns',
  16: 'arch-decisions-and-adrs',
  17: 'arch-risk-matrix-and-risk-storming',
  18: 'arch-diagramming-c4',
  19: 'arch-teams-negotiation-leadership',
  20: 'arch-intersections-and-laws',
};
export const postUrl = (n: number): string => `/blog/${POSTS[n]}/`;

export interface LoopStep { id: StepId; n: number; name: L; post: number; slug: string; also: number[] }
const step = (id: StepId, n: number, en: string, vi: string, post: number, also: number[] = []): LoopStep =>
  ({ id, n, name: { en, vi }, post, slug: POSTS[post], also });

/** The nine steps of the loop, in the order you use them, each with the post that owns its tool. */
export const LOOP_STEPS: LoopStep[] = [
  step('characteristics', 1, 'Find the characteristics', 'Tìm đặc tính', 4, [2]),
  step('quanta', 2, 'Find the quanta', 'Tìm quantum', 6),
  step('components', 3, 'Find the components', 'Tìm component', 7, [3]),
  step('cut', 4, 'Cut, and decide to split', 'Cắt, và quyết định tách', 8),
  step('style', 5, 'Pick a style', 'Chọn style', 15, [9, 10, 11, 12, 13, 14]),
  step('talk', 6, 'Decide how parts talk', 'Cách các phần nói chuyện', 12, [15]),
  step('checks', 7, 'Add checks', 'Thêm phép kiểm tra', 5),
  step('risks', 8, 'Score the risks', 'Chấm điểm rủi ro', 17),
  step('record', 9, 'Write it down, draw it', 'Viết ra, vẽ ra', 16, [18]),
];
/** "posts 4, 2" or "posts 9-15": the owner first, then the others. */
export function postsLabel(s: LoopStep, lang: 'en' | 'vi'): string {
  const w = lang === 'en' ? ['post', 'posts'] : ['bài', 'bài'];
  if (!s.also.length) return `${w[0]} ${s.post}`;
  const all = [s.post, ...s.also];
  const sorted = [...all].sort((a, b) => a - b);
  const run = sorted.every((x, i) => i === 0 || x === sorted[i - 1] + 1) && all.length > 2;
  return run ? `${w[1]} ${sorted[0]}–${sorted[sorted.length - 1]}` : `${w[1]} ${all.join(', ')}`;
}
export const STEP_IDS: StepId[] = LOOP_STEPS.map((s) => s.id);

/** Facts about the situation that decisions rest on. A change flips one or more of them. */
export type Fact =
  | 'user-scale' | 'one-set-of-needs' | 'per-shop-deals' | 'team-size' | 'outside-services'
  | 'three-kinds-of-need' | 'shared-internal-db' | 'model-pace' | 'workflow-steps'
  | 'roles-differ' | 'bid-rush' | 'many-closings' | 'one-hall';

export interface Record_ { adr: number; facts: Fact[] }
export interface Cell {
  kata: KataId;
  step: StepId;
  /** short enough for one row of the strip figure */
  decision: L;
  /** one sentence of why, shown in the demo */
  why: L;
  /** the post that owns the decision (or the tool, when the cell is our own application) */
  post: number;
  /** facts that, if they change, reopen this decision */
  dependsOn: Fact[];
  /** facts that, if they change, leave the decision standing but make it worth watching */
  watch?: Fact[];
  /** numbered decision records (from post 16) carried by this cell */
  records?: Record_[];
  /** Going Green only: the cell is about assessment */
  assess?: boolean;
}

const c = (kata: KataId, s: StepId, post: number, decision: L, why: L, dependsOn: Fact[], extra: Partial<Cell> = {}): Cell =>
  ({ kata, step: s, post, decision, why, dependsOn, ...extra });

export const KATA_PLANS: Record<KataId, Cell[]> = {
  sandwiches: [
    c('sandwiches', 'characteristics', 4,
      { en: 'Noon rush: elasticity, scalability, availability', vi: 'Giờ trưa: elasticity, scalability, availability' },
      { en: 'Everyone orders around lunch, and nobody wrote it down; per-shop deals are handled in the design.', vi: 'Ai cũng đặt vào giờ trưa mà không ai ghi ra; khuyến mãi theo từng quán được lo bằng design.' },
      ['user-scale']),
    c('sandwiches', 'quanta', 15,
      { en: 'One quantum: one set of needs, one database', vi: 'Một quantum: một bộ nhu cầu, một database' },
      { en: 'No part needs different trade-offs from the rest, so nothing has to deploy alone.', vi: 'Không phần nào cần đánh đổi khác phần còn lại, nên chẳng có gì phải deploy riêng.' },
      ['one-set-of-needs', 'user-scale']),
    c('sandwiches', 'components', 9,
      { en: 'Five modules: place-order, payment, kitchen, delivery, menu', vi: 'Năm module: place-order, payment, kitchen, delivery, menu' },
      { en: 'Each module is named for a business job, so a change request lands in one place.', vi: 'Mỗi module mang tên một việc nghiệp vụ, nên một yêu cầu thay đổi rơi vào một chỗ.' },
      []),
    c('sandwiches', 'cut', 8,
      { en: 'Domain cut, kept in one program', vi: 'Cắt theo domain, vẫn trong một chương trình' },
      { en: 'Most changes follow a business area, and nothing in the brief pays for a network.', vi: 'Phần lớn thay đổi đi theo một mảng nghiệp vụ, và đề bài không có gì đáng để trả giá cho mạng.' },
      ['one-set-of-needs']),
    c('sandwiches', 'style', 9,
      { en: 'Modular monolith, deals as plug-ins inside', vi: 'Modular monolith, khuyến mãi là plug-in bên trong' },
      { en: 'A small team and business changes every week fit modules; a microkernel for the deals is the equal choice from post 10.', vi: 'Team nhỏ và thay đổi nghiệp vụ hằng tuần hợp với module; microkernel cho khuyến mãi là lựa chọn ngang ngửa từ bài 10.' },
      ['one-set-of-needs', 'team-size'], { watch: ['per-shop-deals'] }),
    c('sandwiches', 'talk', 12,
      { en: 'Calls wait; "order placed" goes out once', vi: 'Gọi rồi chờ; "đã đặt hàng" phát đi một lần' },
      { en: 'Kitchen, payment and texting all react to a new order, so that one fact suits a broker; the rest are plain calls.', vi: 'Bếp, thanh toán và tin nhắn đều phản ứng với đơn mới, nên riêng sự kiện đó hợp với broker; còn lại là lời gọi thường.' },
      []),
    c('sandwiches', 'checks', 9,
      { en: 'Build rule on module calls; noon latency alert', vi: 'Luật build cho lời gọi giữa module; cảnh báo độ trễ giờ trưa' },
      { en: 'Our pick, with post 5\'s tools: a pull request fails when a module calls where it should not.', vi: 'Lựa chọn của mình, dùng công cụ bài 5: pull request bị chặn khi một module gọi sai chỗ.' },
      [], { watch: ['team-size'] }),
    c('sandwiches', 'risks', 17,
      { en: 'Outside services: payment provider, map service', vi: 'Dịch vụ bên ngoài: cổng thanh toán, bản đồ' },
      { en: 'Our scoring with post 17\'s matrix: the riskiest parts are the ones the team does not own; the map may degrade, never fail the order.', vi: 'Mình chấm bằng ma trận bài 17: phần rủi ro nhất là phần team không sở hữu; bản đồ được phép kém đi, không được làm hỏng đơn.' },
      ['outside-services']),
    c('sandwiches', 'record', 18,
      { en: 'One ADR for one program; C4 levels 1 and 2', vi: 'Một ADR cho một chương trình; C4 cấp 1 và 2' },
      { en: 'The reason for one program is written once (post 16), and the diagram opens the ordering site into a web app, an Order API and a database.', vi: 'Lý do chọn một chương trình được viết một lần (bài 16), và sơ đồ mở trang đặt hàng thành web app, Order API và database.' },
      []),
  ],
  green: [
    c('green', 'characteristics', 6,
      { en: 'Three clusters: crowds, records, fast assessment', vi: 'Ba cụm: đám đông, sổ sách, thẩm định nhanh' },
      { en: 'Kiosks need scale, the back office needs auditability, and assessment needs agility because new phones resell for the most.', vi: 'Kiosk cần scale, back office cần auditability, còn thẩm định cần agility vì máy mới bán lại được giá nhất.' },
      ['three-kinds-of-need']),
    c('green', 'quanta', 11,
      { en: 'Three clusters, built as two quanta', vi: 'Ba cụm, xây thành hai quantum' },
      { en: 'The three clusters argue for three quanta (post 6), but the internal services share one database, so the internal side is one quantum.', vi: 'Ba cụm gợi ý ba quantum (bài 6), nhưng các service nội bộ dùng chung một database, nên phía nội bộ là một quantum.' },
      ['three-kinds-of-need', 'shared-internal-db']),
    c('green', 'components', 11,
      { en: 'Seven services, one per workflow step', vi: 'Bảy service, mỗi bước quy trình một service' },
      { en: 'Quote, Receive, Assess, Pay, Track, Recycle, Report follow the life of one phone.', vi: 'Quote, Receive, Assess, Pay, Track, Recycle, Report đi theo vòng đời của một chiếc điện thoại.' },
      ['workflow-steps']),
    c('green', 'cut', 8,
      { en: 'Domain cut, distributed as big services', vi: 'Cắt theo domain, phân tán thành service lớn' },
      { en: 'The clusters cannot share one deploy, so the system splits, along business steps.', vi: 'Các cụm không thể chung một lần deploy, nên hệ thống tách ra, theo các bước nghiệp vụ.' },
      ['three-kinds-of-need']),
    c('green', 'style', 11,
      { en: 'Service-based; device models as plug-ins', vi: 'Service-based; mỗi model máy là một plug-in' },
      { en: 'Big services over a shared database cost little; a new phone model is a plug-in, not a core change (post 10).', vi: 'Service lớn chung database thì rẻ; một model máy mới là plug-in, không đụng tới lõi (bài 10).' },
      ['shared-internal-db'], { watch: ['model-pace', 'team-size'], assess: true }),
    c('green', 'talk', 11,
      { en: 'Services do not call each other; only quotes scale out', vi: 'Service không gọi nhau; chỉ phần báo giá scale out' },
      { en: 'If Receive stops, the other six keep working; only the customer-facing services run several copies.', vi: 'Nếu Receive dừng, sáu service kia vẫn chạy; chỉ các service phía khách hàng chạy nhiều bản.' },
      ['workflow-steps']),
    c('green', 'checks', 5,
      { en: 'Assess deploys alone; time from new model to first quote', vi: 'Assess deploy một mình; thời gian từ model mới tới báo giá đầu' },
      { en: 'Our pick, with post 5\'s tools: guard the agility that made assessment its own cluster.', vi: 'Lựa chọn của mình, dùng công cụ bài 5: canh giữ agility, lý do khiến thẩm định thành một cụm riêng.' },
      [], { watch: ['model-pace'], assess: true }),
    c('green', 'risks', 6,
      { en: 'The shared internal database', vi: 'Database nội bộ dùng chung' },
      { en: 'A new assessment column sits next to the ledger, so one change can need the auditors (post 6), scored with post 17\'s matrix.', vi: 'Một cột thẩm định mới nằm cạnh sổ cái, nên một thay đổi có thể cần kiểm toán duyệt (bài 6), chấm bằng ma trận bài 17.' },
      ['shared-internal-db']),
    c('green', 'record', 16,
      { en: 'ADR names the split: Assess per device type', vi: 'ADR ghi sẵn chỗ tách: Assess theo loại máy' },
      { en: 'Post 11 names Assess as the one piece to split first; writing it down (post 16) means nobody argues it again from zero.', vi: 'Bài 11 chỉ ra Assess là phần tách đầu tiên; viết ra (bài 16) để không ai phải cãi lại từ đầu.' },
      ['model-pace'], { assess: true }),
  ],
  auction: [
    c('auction', 'characteristics', 5,
      { en: 'Auctioneer never drops; bids fast at the close', vi: 'Auctioneer không bao giờ rớt; bid hiện nhanh lúc chốt' },
      { en: 'The two promises from the brief, plus elasticity for the closing rush (post 4).', vi: 'Hai lời hứa trong đề bài, cộng elasticity cho đợt dồn lúc chốt phiên (bài 4).' },
      ['bid-rush']),
    c('auction', 'quanta', 15,
      { en: 'Several quanta: bidders and auctioneer differ', vi: 'Nhiều quantum: bidder và auctioneer khác nhau' },
      { en: 'Thousands of bidders need scale, one auctioneer needs a link that never drops: different needs, different quanta.', vi: 'Hàng nghìn bidder cần scale, một auctioneer cần kết nối không rớt: nhu cầu khác, quantum khác.' },
      ['roles-differ']),
    c('auction', 'components', 7,
      { en: 'Bid Capture split from Auctioneer Capture', vi: 'Tách Bid Capture khỏi Auctioneer Capture' },
      { en: 'One job, two users who need different things; Bid Tracker merges both streams.', vi: 'Một việc, hai kiểu người dùng cần hai thứ khác nhau; Bid Tracker gộp hai luồng lại.' },
      ['roles-differ']),
    c('auction', 'cut', 8,
      { en: 'Domain cut, distributed', vi: 'Cắt theo domain, phân tán' },
      { en: 'Parts with different needs cannot share one deploy, so the split pays for its network.', vi: 'Các phần có nhu cầu khác nhau không thể chung một lần deploy, nên việc tách đáng với cái giá của mạng.' },
      ['roles-differ']),
    c('auction', 'style', 15,
      { en: 'Microservices, bids as events; space-based held back', vi: 'Microservices, bid là event; space-based để dành' },
      { en: 'Microservices carries different needs per part (posts 14, 15); a bid is a fact (post 12); space-based only if lot 88 still breaks (post 13).', vi: 'Microservices cho mỗi phần một bộ đặc tính (bài 14, 15); bid là một sự thật đã xảy ra (bài 12); space-based chỉ khi lô 88 vẫn sập (bài 13).' },
      ['roles-differ'], { watch: ['team-size'] }),
    c('auction', 'talk', 15,
      { en: 'Calls wait; queues for bids and for payments', vi: 'Gọi rồi chờ; hàng đợi cho bid và cho thanh toán' },
      { en: 'A queue only where a sender outruns a receiver: 40 payments against a 5-second timeout (post 15), and bids in accepted order (ADR 12).', vi: 'Chỉ dùng hàng đợi khi bên gửi nhanh hơn bên nhận: 40 lượt thanh toán với timeout 5 giây (bài 15), và bid theo đúng thứ tự đã nhận (ADR 12).' },
      ['many-closings', 'one-hall'], { records: [{ adr: 12, facts: ['one-hall'] }] }),
    c('auction', 'checks', 5,
      { en: 'Heartbeat; p99 alert at the close; kill one BidCapture', vi: 'Heartbeat; cảnh báo p99 lúc chốt; tắt thử một BidCapture' },
      { en: 'Each promise becomes a number; the chaos test starts in a quiet auction first.', vi: 'Mỗi lời hứa thành một con số; phép thử chaos bắt đầu từ một phiên vắng.' },
      [], { watch: ['bid-rush'] }),
    c('auction', 'risks', 17,
      { en: 'Bid store 6; unknown relay 9 until someone learns it', vi: 'Kho bid 6; relay chưa ai hiểu là 9 cho tới khi tìm hiểu' },
      { en: 'Impact times likelihood; a technology nobody understands is a 9.', vi: 'Mức ảnh hưởng nhân khả năng xảy ra; công nghệ chưa ai hiểu thì là 9.' },
      []),
    c('auction', 'record', 16,
      { en: 'ADR 12: two queues; C4 level 2', vi: 'ADR 12: hai hàng đợi; C4 cấp 2' },
      { en: 'The record says why there are two queues; a second hall would supersede it with ADR 19. The diagram stops at containers (post 18).', vi: 'Bản ghi nói vì sao có hai hàng đợi; mở sảnh thứ hai thì ADR 19 sẽ thay nó. Sơ đồ dừng ở cấp container (bài 18).' },
      []),
  ],
};

/** Which later steps rest on an earlier one. Reopening a step reopens everything downstream of it. */
export const STEP_DEPS: Record<StepId, StepId[]> = {
  characteristics: ['quanta'],
  quanta: ['style', 'talk'],
  components: ['quanta'],
  cut: ['style'],
  style: ['record'],
  talk: ['record'],
  checks: [],
  risks: [],
  record: [],
};

function stepNo(s: number): StepId {
  if (!Number.isInteger(s) || s < 1 || s > 9) throw new Error(`step must be 1 to 9, got ${s}`);
  return STEP_IDS[s - 1];
}
function plan(kata: KataId): Cell[] {
  const p = KATA_PLANS[kata];
  if (!p) throw new Error(`unknown kata: ${kata}`);
  return p;
}

/** The decision of one kata at one step (1 to 9). */
export function walk(kata: KataId, s: number): Cell {
  const id = stepNo(s);
  return plan(kata).find((x) => x.step === id)!;
}
/** The three katas side by side for one step, in kata order. */
export function compare(s: number): Cell[] {
  return KATAS.map((k) => walk(k, s));
}

export interface Change { id: string; katas: KataId[]; flips: Fact[]; name: L }
export const CHANGES: Change[] = [
  { id: 'millions', katas: ['sandwiches'], flips: ['user-scale', 'one-set-of-needs'], name: { en: 'Millions of users in three countries', vi: 'Hàng triệu người dùng ở ba nước' } },
  { id: 'weekly-models', katas: ['green'], flips: ['model-pace'], name: { en: 'A new phone model every week', vi: 'Mỗi tuần một model điện thoại mới' } },
  { id: 'one-auction', katas: ['auction'], flips: ['many-closings'], name: { en: 'One auction ends at a time', vi: 'Mỗi lúc chỉ một phiên kết thúc' } },
  { id: 'second-hall', katas: ['auction'], flips: ['one-hall'], name: { en: 'A second auction hall opens', vi: 'Mở thêm sảnh đấu giá thứ hai' } },
  { id: 'team-triples', katas: ['sandwiches', 'green', 'auction'], flips: ['team-size'], name: { en: 'The team triples', vi: 'Team đông gấp ba' } },
];
export const changesFor = (kata: KataId): Change[] => CHANGES.filter((x) => x.katas.includes(kata));

function change(kata: KataId, changeId: string): Change {
  plan(kata);
  const ch = CHANGES.find((x) => x.id === changeId);
  if (!ch) throw new Error(`unknown change: ${changeId}`);
  if (!ch.katas.includes(kata)) throw new Error(`change ${changeId} does not apply to ${kata}`);
  return ch;
}

/** The steps to revisit, in loop order: direct hits plus everything downstream of them. */
export function affected(kata: KataId, changeId: string): StepId[] {
  const ch = change(kata, changeId);
  const hit = new Set<StepId>();
  const visit = (s: StepId) => {
    if (hit.has(s)) return;
    hit.add(s);
    STEP_DEPS[s].forEach(visit);
  };
  plan(kata).filter((x) => x.dependsOn.some((f) => ch.flips.includes(f))).forEach((x) => visit(x.step));
  return STEP_IDS.filter((s) => hit.has(s));
}
/** Steps that still hold but are worth watching after the change. Never overlaps with `affected`. */
export function watchList(kata: KataId, changeId: string): StepId[] {
  const ch = change(kata, changeId);
  const re = new Set(affected(kata, changeId));
  return plan(kata).filter((x) => !re.has(x.step) && (x.watch ?? []).some((f) => ch.flips.includes(f))).map((x) => x.step);
}
export type CellState = 'revisit' | 'watch' | 'holds';
export function states(kata: KataId, changeId: string): Record<StepId, CellState> {
  const re = new Set(affected(kata, changeId));
  const wa = new Set(watchList(kata, changeId));
  return Object.fromEntries(STEP_IDS.map((s) => [s, re.has(s) ? 'revisit' : wa.has(s) ? 'watch' : 'holds'])) as Record<StepId, CellState>;
}
/** Numbered decision records (post 16) that the change makes obsolete. */
export function supersedes(kata: KataId, changeId: string): number[] {
  const ch = change(kata, changeId);
  const re = new Set(affected(kata, changeId));
  return plan(kata)
    .filter((x) => re.has(x.step))
    .flatMap((x) => (x.records ?? []).filter((r) => r.facts.some((f) => ch.flips.includes(f))).map((r) => r.adr));
}
/** The posts to reread after the change: the owners of the revisited cells, in loop order, no repeats. */
export function rereadPosts(kata: KataId, changeId: string): number[] {
  const re = new Set(affected(kata, changeId));
  return [...new Set(plan(kata).filter((x) => re.has(x.step)).map((x) => x.post))];
}

/** Post 15's payment test, restated here: do the arrivals finish before callers give up, if all arrive at once? */
export function needsQueue(arrivals: number, secondsPerItem: number, timeoutSec: number): boolean {
  if (arrivals < 0 || secondsPerItem <= 0 || timeoutSec <= 0) throw new Error('arrivals >= 0, seconds and timeout > 0');
  return arrivals * secondsPerItem > timeoutSec;
}
/** How many of them are served inside the timeout. */
export const servedInTime = (secondsPerItem: number, timeoutSec: number): number => Math.floor(timeoutSec / secondsPerItem);
