// Models behind the two demos in arch-component-based-thinking (SwaBucketSortDemo, SwaSplitByNeedsDemo),
// kept out of the .tsx files so `node --test` can import them (src/utils/swa-component-model.test.ts).
// Going, Going, Gone (GGG) is the book's kata (Richards & Ford, ch. 8); the actions, buckets and the
// thresholds below are our own simplification, not the book's table. Every prose number in the post
// about these demos comes from here, so a change here must be a deliberate one.

// ---------------------------------------------------------------- demo 1: give every action a home

export type Actor = 'bidder' | 'auctioneer' | 'system';
export type Job = 'video' | 'bidfeed' | 'bidin' | 'session' | 'payment' | 'history';

export type ActionCard = { id: string; actor: Actor; job: Job; en: string; vi: string };

export const ACTIONS: ActionCard[] = [
  { id: 'watch-video', actor: 'bidder', job: 'video', en: 'Watch the live video', vi: 'Xem video phiên đấu giá trực tiếp' },
  { id: 'see-bids', actor: 'bidder', job: 'bidfeed', en: 'See bids as they arrive', vi: 'Xem các lượt đặt giá khi chúng tới' },
  { id: 'place-bid', actor: 'bidder', job: 'bidin', en: 'Place a bid', vi: 'Đặt giá' },
  { id: 'enter-room-bid', actor: 'auctioneer', job: 'bidin', en: 'Enter a bid from the room', vi: 'Nhập giá của người có mặt trong phòng' },
  { id: 'see-online-bids', actor: 'auctioneer', job: 'bidfeed', en: 'See the online bids', vi: 'Xem các lượt đặt giá online' },
  { id: 'mark-sold', actor: 'auctioneer', job: 'session', en: 'Mark the item sold', vi: 'Chốt món đã bán' },
  { id: 'start-auction', actor: 'system', job: 'session', en: 'Open the next auction', vi: 'Mở phiên đấu giá tiếp theo' },
  { id: 'take-payment', actor: 'system', job: 'payment', en: 'Charge the winner', vi: 'Thu tiền người thắng' },
  { id: 'keep-history', actor: 'system', job: 'history', en: 'Record every bid', vi: 'Ghi lại mọi lượt đặt giá' },
];

/** `job` = what the bucket is named for; vague buckets (job null) are named for a thing, not a job. */
export type Bucket = { id: string; job: Job | null; en: string; vi: string };

export const BUCKETS: Bucket[] = [
  { id: 'live-video', job: 'video', en: 'Live Video', vi: 'Live Video' },
  { id: 'bid-feed', job: 'bidfeed', en: 'Bid Feed', vi: 'Bid Feed' },
  { id: 'bid-capture', job: 'bidin', en: 'Bid Capture', vi: 'Bid Capture' },
  { id: 'auction-session', job: 'session', en: 'Auction Session', vi: 'Auction Session' },
  { id: 'payment', job: 'payment', en: 'Payment', vi: 'Payment' },
  { id: 'bid-history', job: 'history', en: 'Bid History', vi: 'Bid History' },
  { id: 'bidder-manager', job: null, en: 'Bidder Manager', vi: 'Bidder Manager' },
  { id: 'item-manager', job: null, en: 'Item Manager', vi: 'Item Manager' },
  { id: 'auction-manager', job: null, en: 'Auction Manager', vi: 'Auction Manager' },
  { id: 'payment-manager', job: null, en: 'Payment Manager', vi: 'Payment Manager' },
];

/** card id -> bucket id; a missing key means the card has no home yet */
export type Assignment = Record<string, string>;

/** deterministic first state: three cards already placed, six waiting */
export const SEED: Assignment = {
  'watch-video': 'live-video',
  'place-bid': 'bid-capture',
  'take-payment': 'payment',
};

/** the "one Manager per entity" list a teammate might propose: everything dumped by entity */
export const MANAGER_LIST: Assignment = {
  'watch-video': 'bidder-manager',
  'see-bids': 'bidder-manager',
  'place-bid': 'bidder-manager',
  'enter-room-bid': 'auction-manager',
  'see-online-bids': 'auction-manager',
  'mark-sold': 'item-manager',
  'start-auction': 'auction-manager',
  'keep-history': 'auction-manager',
  'take-payment': 'payment-manager',
};

/** a bucket whose name ends in one of these words is a smell (the book lists Manager, Supervisor,
 *  Controller, Handler, Engine, Processor) */
export const SMELL_SUFFIXES = ['Manager', 'Supervisor', 'Controller', 'Handler', 'Engine', 'Processor'];
export const hasSmellSuffix = (name: string) => SMELL_SUFFIXES.some((s) => name.trim().endsWith(s));

export type BucketReport = {
  id: string;
  cardIds: string[];
  actors: Actor[];
  /** one bucket serving two or more different actors: the reuse the loop is looking for */
  reused: boolean;
  /** named for a thing (Manager, Handler...) rather than a job */
  vague: boolean;
  /** holds cards of more than one job */
  mixed: boolean;
};

export type SortReport = {
  buckets: BucketReport[];
  orphanIds: string[];
  /** cards sitting in a job-named bucket whose job is not theirs */
  misplacedIds: string[];
  done: boolean;
};

export function evaluateBuckets(a: Assignment): SortReport {
  const byBucket = new Map<string, ActionCard[]>();
  const orphanIds: string[] = [];
  for (const card of ACTIONS) {
    const b = a[card.id];
    if (!b) {
      orphanIds.push(card.id);
      continue;
    }
    byBucket.set(b, [...(byBucket.get(b) ?? []), card]);
  }
  const buckets: BucketReport[] = [];
  const misplacedIds: string[] = [];
  for (const bucket of BUCKETS) {
    const cards = byBucket.get(bucket.id);
    if (!cards) continue;
    const actors = [...new Set(cards.map((c) => c.actor))];
    const jobs = new Set(cards.map((c) => c.job));
    const vague = bucket.job === null || hasSmellSuffix(bucket.en);
    if (bucket.job !== null) for (const c of cards) if (c.job !== bucket.job) misplacedIds.push(c.id);
    buckets.push({
      id: bucket.id,
      cardIds: cards.map((c) => c.id),
      actors,
      reused: actors.length >= 2 && !vague,
      vague,
      mixed: jobs.size > 1,
    });
  }
  const done = orphanIds.length === 0 && misplacedIds.length === 0 && !buckets.some((b) => b.vague);
  return { buckets, orphanIds, misplacedIds, done };
}

// ---- role statements (the small second step of demo 1)

export type RoleStatement = { id: string; en: string; vi: string };

/** three one-line role statements for GGG buckets; only the second is too big */
export const ROLE_STATEMENTS: RoleStatement[] = [
  { id: 'session-ok', en: 'Opens each auction and moves on to the next item.', vi: 'Mở từng phiên đấu giá và chuyển sang món kế tiếp.' },
  { id: 'session-big', en: 'Opens auctions, takes payment, sends emails and ranks bidders.', vi: 'Mở phiên đấu giá, thu tiền, gửi email và xếp hạng người đặt giá.' },
  { id: 'payment-ok', en: 'Charges the winner of an item.', vi: 'Thu tiền người thắng một món.' },
];

export type RoleCheck = { conjunctions: number; commas: number; tooBig: boolean };

/** Count the signals the book names: and / also / in addition / as well as, and commas.
 *  Two or more signals in one statement: the bucket probably has more than one job. */
export function roleCheck(statement: string): RoleCheck {
  const conjunctions = (statement.match(/\b(and|also|in addition|as well as)\b/gi) ?? []).length;
  const commas = (statement.match(/,/g) ?? []).length;
  return { conjunctions, commas, tooBig: conjunctions + commas >= 2 };
}

// ---------------------------------------------------------------- demo 2: should this bucket split?

export type Needs = {
  /** people using the bucket at once */
  users: number;
  /** how bad a dropped connection is, 1 (shrug) to 5 (disaster) */
  dropCost: number;
  /** how many times a year the rules for this user change */
  changesPerYear: number;
};

export const USER_STEPS = [1, 10, 100, 1000, 10000];
export const CHANGE_STEPS = [1, 2, 4, 12, 52];
export const DROP_LABELS = ['', 'shrug', 'annoying', 'costly', 'bad for business', 'disastrous'];

/** margins: a need counts as "different" when the two sides are at least this far apart */
export const USERS_MARGIN = 100; // ratio
export const DROP_MARGIN = 2; // steps
export const CHANGE_MARGIN = 4; // ratio

export type Dim = 'users' | 'dropCost' | 'changes';
/** +1: side A needs more of it, -1: side B needs more, 0: within the margin */
export type Direction = -1 | 0 | 1;
export type Gap = { dim: Dim; direction: Direction };

export function gaps(a: Needs, b: Needs): Gap[] {
  const ratioDir = (x: number, y: number, margin: number): Direction => {
    const hi = Math.max(x, y);
    const lo = Math.min(x, y);
    if (hi / lo < margin) return 0;
    return x > y ? 1 : -1;
  };
  const stepDir = (x: number, y: number, margin: number): Direction => (Math.abs(x - y) < margin ? 0 : x > y ? 1 : -1);
  return [
    { dim: 'users', direction: ratioDir(a.users, b.users, USERS_MARGIN) },
    { dim: 'dropCost', direction: stepDir(a.dropCost, b.dropCost, DROP_MARGIN) },
    { dim: 'changes', direction: ratioDir(a.changesPerYear, b.changesPerYear, CHANGE_MARGIN) },
  ];
}

export type SplitKind = 'same' | 'harder-side' | 'split';
export type SplitVerdict = {
  kind: SplitKind;
  differing: Dim[];
  /** for 'split': one need points at side A, another at side B */
  pullsA: Dim[];
  pullsB: Dim[];
  /** for 'harder-side': the side that needs more of everything that differs */
  harderSide: 'a' | 'b' | null;
};

/** - nothing differs by the margin: one component is fine.
 *  - something differs but every difference favours the same side: build one component for the
 *    harder side; the easy side gets more than it needs, which costs little.
 *  - differences pull in opposite directions (one side needs scale, the other needs never-drop):
 *    no single setting fits both, so split. */
export function splitVerdict(a: Needs, b: Needs): SplitVerdict {
  const g = gaps(a, b).filter((x) => x.direction !== 0);
  const pullsA = g.filter((x) => x.direction === 1).map((x) => x.dim);
  const pullsB = g.filter((x) => x.direction === -1).map((x) => x.dim);
  const differing = g.map((x) => x.dim);
  if (differing.length === 0) return { kind: 'same', differing, pullsA, pullsB, harderSide: null };
  if (pullsA.length > 0 && pullsB.length > 0) return { kind: 'split', differing, pullsA, pullsB, harderSide: null };
  return { kind: 'harder-side', differing, pullsA, pullsB, harderSide: pullsA.length > 0 ? 'a' : 'b' };
}

export type SplitPreset = { id: string; en: string; vi: string; bidders: Needs; auctioneer: Needs };

export const SPLIT_PRESETS: SplitPreset[] = [
  {
    id: 'bid-capture',
    en: 'Bid Capture',
    vi: 'Bid Capture',
    bidders: { users: 1000, dropCost: 2, changesPerYear: 2 },
    auctioneer: { users: 1, dropCost: 5, changesPerYear: 2 },
  },
  {
    id: 'bid-feed',
    en: 'Bid Feed',
    vi: 'Bid Feed',
    bidders: { users: 1000, dropCost: 2, changesPerYear: 2 },
    auctioneer: { users: 1, dropCost: 2, changesPerYear: 2 },
  },
  {
    id: 'rules',
    en: 'Bidding rules',
    vi: 'Luật đặt giá',
    bidders: { users: 1000, dropCost: 2, changesPerYear: 1 },
    auctioneer: { users: 1, dropCost: 2, changesPerYear: 12 },
  },
];

export const stepIndex = (steps: number[], v: number) => Math.max(0, steps.indexOf(v));
