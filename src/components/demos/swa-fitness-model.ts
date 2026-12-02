// Plain models behind the two demos in arch-fitness-functions-governance, kept out of the .tsx
// files so `node --test` can import them (src/utils/swa-fitness-model.test.ts).

// ---------------------------------------------------------------------------------------------
// Demo 1 (SwaFitnessRulesDemo): Going, Going, Gone components (names from Richards & Ford ch. 8,
// written as code names). An arrow A -> B means "code in A imports B". The reader accepts IDE
// auto-import prompts that add arrows; three structure rules rerun on every change, the way an
// ArchUnit-style test would in the build. "Freeze" records today's violations as a baseline
// (like ArchUnit's FreezingArchRule): known ones are reported but do not fail the build, new ones
// do, and a fixed one drops out of the baseline for good (the ratchet).
// ---------------------------------------------------------------------------------------------

export type Comp =
  | 'AuctionSession'
  | 'Payment'
  | 'BidCapture'
  | 'AuctioneerCapture'
  | 'BidTracker'
  | 'BidStreamer'
  | 'VideoStreamer';

export type Edge = { from: Comp; to: Comp };

/** today's codebase: every rule passes */
export const BASE_EDGES: Edge[] = [
  { from: 'BidCapture', to: 'BidTracker' },
  { from: 'AuctioneerCapture', to: 'BidTracker' },
  { from: 'BidStreamer', to: 'BidTracker' },
  { from: 'AuctionSession', to: 'BidTracker' },
  { from: 'AuctionSession', to: 'Payment' },
];

export type ImportId = 'payment-receipt' | 'streamer-echo' | 'tracker-closed' | 'video-overlay';
export const IMPORT_IDS: ImportId[] = ['payment-receipt', 'streamer-echo', 'tracker-closed', 'video-overlay'];

/** each auto-import prompt adds one arrow (the reasons a developer would click "yes" live in the .tsx) */
export const IMPORTS: Record<ImportId, Edge> = {
  'payment-receipt': { from: 'Payment', to: 'AuctionSession' }, // item name on the receipt
  'streamer-echo': { from: 'BidStreamer', to: 'BidCapture' }, // show "bid received" sooner
  'tracker-closed': { from: 'BidTracker', to: 'AuctionSession' }, // is the auction still open?
  'video-overlay': { from: 'VideoStreamer', to: 'BidTracker' }, // high bid over the video
};

export function edgesFor(accepted: ImportId[]): Edge[] {
  return [...BASE_EDGES, ...IMPORT_IDS.filter((id) => accepted.includes(id)).map((id) => IMPORTS[id])];
}

/** strongly connected groups with more than one member, each sorted, list sorted by first member */
export function findCycles(edges: Edge[]): Comp[][] {
  const nodes = Array.from(new Set(edges.flatMap((e) => [e.from, e.to])));
  const reach = (start: Comp): Set<Comp> => {
    const seen = new Set<Comp>();
    const stack = [start];
    while (stack.length) {
      const n = stack.pop()!;
      for (const e of edges) if (e.from === n && !seen.has(e.to)) { seen.add(e.to); stack.push(e.to); }
    }
    return seen;
  };
  const reachable = new Map(nodes.map((n) => [n, reach(n)]));
  const groups = new Map<string, Comp[]>();
  for (const a of nodes) {
    const group = nodes.filter((b) => b === a ? reachable.get(a)!.has(a) : reachable.get(a)!.has(b) && reachable.get(b)!.has(a));
    if (group.length > 1) {
      const sorted = [...group].sort();
      groups.set(sorted.join(','), sorted);
    }
  }
  return [...groups.values()].sort((x, y) => x[0].localeCompare(y[0]));
}

export type RuleId = 'no-cycles' | 'streamers-read-only' | 'payment-no-callback';
export const RULE_IDS: RuleId[] = ['no-cycles', 'streamers-read-only', 'payment-no-callback'];

/** `key` identifies a violation across runs, so a baseline can recognise it */
export type Violation = { rule: RuleId; key: string; comps: Comp[] };

const STREAMERS: Comp[] = ['BidStreamer', 'VideoStreamer'];
const WRITERS: Comp[] = ['BidCapture', 'AuctioneerCapture'];

export function violations(edges: Edge[]): Violation[] {
  const out: Violation[] = [];
  for (const c of findCycles(edges)) out.push({ rule: 'no-cycles', key: `no-cycles:${c.join(',')}`, comps: c });
  for (const e of edges) {
    if (STREAMERS.includes(e.from) && WRITERS.includes(e.to)) {
      out.push({ rule: 'streamers-read-only', key: `streamers-read-only:${e.from}>${e.to}`, comps: [e.from, e.to] });
    }
  }
  for (const e of edges) {
    if (e.from === 'Payment') {
      out.push({ rule: 'payment-no-callback', key: `payment-no-callback:${e.from}>${e.to}`, comps: [e.from, e.to] });
    }
  }
  return out;
}

export type RuleStatus = 'pass' | 'fail' | 'frozen';
export type RuleResult = { rule: RuleId; status: RuleStatus; fresh: Violation[]; known: Violation[] };

/** baseline null: nothing frozen, every violation fails */
export function checkRules(edges: Edge[], baseline: string[] | null): { results: RuleResult[]; buildPasses: boolean } {
  const all = violations(edges);
  const results = RULE_IDS.map((rule) => {
    const mine = all.filter((v) => v.rule === rule);
    const known = baseline ? mine.filter((v) => baseline.includes(v.key)) : [];
    const fresh = mine.filter((v) => !known.includes(v));
    const status: RuleStatus = fresh.length ? 'fail' : known.length ? 'frozen' : 'pass';
    return { rule, status, fresh, known };
  });
  return { results, buildPasses: results.every((r) => r.status !== 'fail') };
}

/** record every violation present now */
export function freeze(edges: Edge[]): string[] {
  return violations(edges).map((v) => v.key);
}

/** drop baseline entries that are no longer violated: once fixed, a violation cannot come back quietly */
export function ratchet(baseline: string[], edges: Edge[]): string[] {
  const now = new Set(violations(edges).map((v) => v.key));
  const loops = findCycles(edges);
  // a frozen loop stays frozen while its members still sit inside one loop, even if the loop grew
  const CYCLE = 'no-cycles:';
  return baseline.filter((k) => {
    if (now.has(k)) return true;
    if (!k.startsWith(CYCLE)) return false;
    const members = k.slice(CYCLE.length).split(',');
    return loops.some((g) => members.every((m) => (g as string[]).includes(m)));
  });
}

// ---------------------------------------------------------------------------------------------
// Demo 2 (SwaFitnessClosingMinuteDemo): the last 60 seconds of a GGG auction. Assumptions, all
// stated in the demo's labels:
//   - say BidCapture runs on 4 instances, each able to take 100 bids a second;
//   - bids per second grow sharply toward the close: bidders x (0.005 + 0.08 x (t/59)^4);
//   - a bid takes 60 ms on an idle instance; busier instances are slower, 60 / (1 - load) ms,
//     with individual bids spread around that like a queue's waiting times (exponential);
//   - bids beyond capacity wait in a backlog and add its drain time to every later bid;
//   - the promise from the post: 99 of 100 bids reach bidders within 1 s.
// Everything is computed, not sampled, so server and client render the same first frame.
// ---------------------------------------------------------------------------------------------

export const INSTANCES = 4;
export const PER_INSTANCE = 100; // bids per second per instance
export const BASE_MS = 60;
export const PROMISE_MS = 1000;
export const KILL_AT = 40;
export const SECONDS = 60;
const MAX_LOAD = 0.95;
const EULER = 0.5772;

export function bidsPerSecond(bidders: number, t: number): number {
  return bidders * (0.005 + 0.08 * Math.pow(t / (SECONDS - 1), 4));
}

export type Second = {
  t: number;
  bids: number;
  instances: number;
  load: number; // arrivals / capacity, can pass 1
  backlog: number; // bids still waiting at the end of this second
  avg: number; // ms
  p99: number; // ms
  max: number; // ms (expected slowest of this second's bids)
  slowBids: number; // bids over PROMISE_MS
};

export function closingMinute(bidders: number, killOne: boolean): Second[] {
  const out: Second[] = [];
  let backlog = 0;
  for (let t = 0; t < SECONDS; t++) {
    const instances = killOne && t >= KILL_AT ? INSTANCES - 1 : INSTANCES;
    const cap = instances * PER_INSTANCE;
    const bids = bidsPerSecond(bidders, t);
    const load = bids / cap;
    backlog = Math.max(0, backlog + bids - cap);
    const wait = (backlog / cap) * 1000;
    const s = BASE_MS / (1 - Math.min(load, MAX_LOAD));
    const avg = wait + s;
    const p99 = wait + s * Math.log(100);
    // expected slowest of this second's bids; never drawn below p99 (with few bids the formula dips under it)
    const max = Math.max(p99, wait + s * (Math.log(Math.max(bids, 1)) + EULER));
    const overShare = wait >= PROMISE_MS ? 1 : Math.exp(-(PROMISE_MS - wait) / s);
    out.push({ t, bids, instances, load, backlog, avg, p99, max, slowBids: bids * overShare });
  }
  return out;
}

/** this second broke the promise: more than 1 in 100 bids took over a second */
export function promiseBroken(s: Second): boolean {
  return s.p99 > PROMISE_MS;
}

export type Stat = 'avg' | 'p99' | 'max';

/** what an alert on `stat` above `thresholdMs` would have done over the minute */
export function alertFires(secs: Second[], stat: Stat, thresholdMs: number) {
  const firing = secs.filter((s) => s[stat] > thresholdMs);
  return {
    firstSecond: firing.length ? firing[0].t : null,
    seconds: firing.length,
    caught: firing.filter((s) => promiseBroken(s)).length,
    falseAlarms: firing.filter((s) => !promiseBroken(s)).length,
    missed: secs.filter((s) => promiseBroken(s) && !(s[stat] > thresholdMs)).length,
  };
}
