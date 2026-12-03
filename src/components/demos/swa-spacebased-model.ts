// Plain models behind the three demos in arch-space-based-load-spikes (SwaFunnelDemo, SwaPumpDemo,
// SwaCollisionDemo) and the small helpers the figures share. No DOM, no randomness, no clock, so
// `node --test src/utils/swa-spacebased-model.test.ts` can import it. Server rates, bid rates and lot
// numbers are our own assumptions for the Going, Going, Gone auction; the collision formula is the one
// Richards and Ford give in chapter 16 of Fundamentals of Software Architecture, written with our own names.

export type L10n = { en: string; vi: string };

// ---------- Demo 1: the funnel ----------

/** Assumption for the demo: one web or app server finishes 100 bid requests a second. */
export const BIDS_PER_SERVER = 100;
/** Assumption for the demo: the one database accepts 400 bid writes a second. */
export const DB_WRITES_PER_SEC = 400;

/** How long the rush in demo 1 lasts. */
export const RUSH_SECONDS = 60;

export type BidPath = 'database' | 'memory';
export type Limit = 'database' | 'servers' | 'none';

/** Bids per second the chain can finish when every one of them has to wait for the database. */
export function dbPathThroughput(servers: number, perServer: number, dbWritesPerSec: number): number {
  return Math.min(servers * perServer, dbWritesPerSec);
}

export interface FunnelResult {
  /** bids finished per second */
  served: number;
  /** bids still waiting after `seconds` of the rush */
  waiting: number;
  /** where the limit sits */
  limit: Limit;
  /** seconds the last waiting bid would have to wait once the rush ends, 0 when nothing waits */
  clearSeconds: number;
}

/**
 * One rush of `arrival` bids a second lasting `seconds`. On the database path the database caps the
 * rate; on the memory path each unit answers from its own memory and the database is not in the wait.
 */
export function funnel(path: BidPath, arrival: number, servers: number, seconds: number): FunnelResult {
  const cap = path === 'database' ? dbPathThroughput(servers, BIDS_PER_SERVER, DB_WRITES_PER_SEC) : servers * BIDS_PER_SERVER;
  const served = Math.min(arrival, cap);
  const waiting = Math.max(0, arrival - served) * seconds;
  let limit: Limit = 'none';
  if (arrival > cap) limit = path === 'database' && servers * BIDS_PER_SERVER > DB_WRITES_PER_SEC ? 'database' : 'servers';
  return { served, waiting, limit, clearSeconds: waiting === 0 ? 0 : waiting / cap };
}

// ---------- Demo 2: the data pump ----------

/** Bids waiting in the pump after `seconds` of a rush, when bids arrive faster than the writer applies them. */
export function pumpLag(bidsPerSec: number, writerRate: number, seconds: number): number {
  return Math.max(0, bidsPerSec - writerRate) * seconds;
}

/** How many seconds the database is behind the units once the backlog is `backlog` bids. */
export function staleSeconds(backlog: number, writerRate: number): number {
  return writerRate > 0 ? backlog / writerRate : 0;
}

/** Bids lost if every unit crashes now. A persistent pump keeps its queue; an in-memory one loses it. */
export function crashLoss(backlog: number, persistent: boolean): number {
  return persistent ? 0 : backlog;
}

// ---------- Demo 3: two copies, two answers ----------

/**
 * Collisions per hour, from the book's formula: units x updates^2 / rows x latency, with the latency in
 * seconds and the result per hour. Throws on inputs that make the formula meaningless.
 */
export function collisionsPerHour(units: number, updatesPerSec: number, rows: number, latencyMs: number): number {
  if (!(units >= 1)) throw new RangeError('collisionsPerHour: units must be at least 1');
  if (!(updatesPerSec >= 0)) throw new RangeError('collisionsPerHour: updatesPerSec must not be negative');
  if (!(rows > 0)) throw new RangeError('collisionsPerHour: rows must be greater than 0');
  if (!(latencyMs > 0)) throw new RangeError('collisionsPerHour: latencyMs must be greater than 0');
  const perSecond = ((units * updatesPerSec * updatesPerSec) / rows) * (latencyMs / 1000);
  return perSecond * 3600;
}

/** Updates the whole cache receives in an hour. */
export function updatesPerHour(units: number, updatesPerSec: number): number {
  return units * updatesPerSec * 3600;
}

export type CacheMode = 'replicated' | 'owner';
export type UnitId = 'A' | 'B';
export interface Bid { unit: UnitId; amount: number }
export interface BidOutcome {
  /** the top bid each unit's copy shows when everything has settled */
  copies: Record<UnitId, number>;
  /** both copies show the same top bid */
  agree: boolean;
  /** the highest amount that was accepted by any unit */
  accepted: number;
  /** every copy shows the highest accepted amount */
  keepsTopBid: boolean;
}

/**
 * Two bids reach two units at nearly the same moment, so each unit applies its own bid before the other's
 * news arrives. Replicated mode: each copy then takes the other unit's value, so they swap and disagree.
 * Owner mode: one unit owns the lot, takes both bids in order, and the other unit only receives the result.
 */
export function placeBid(mode: CacheMode, bids: [Bid, Bid]): BidOutcome {
  const accepted = Math.max(bids[0].amount, bids[1].amount);
  let copies: Record<UnitId, number>;
  if (mode === 'replicated') {
    const byUnit: Record<UnitId, number> = { A: 0, B: 0 };
    for (const b of bids) byUnit[b.unit] = b.amount;
    copies = { A: byUnit.B, B: byUnit.A };
  } else {
    copies = { A: accepted, B: accepted };
  }
  return { copies, agree: copies.A === copies.B, accepted, keepsTopBid: copies.A === accepted && copies.B === accepted };
}

// ---------- Cold start ----------

export type ColdSource = 'fromPeer' | 'fromDatabase';
/** Where a new unit gets the data: from a live peer if any copy is still alive, else the reader loads it from the database. */
export function coldStart(aliveUnits: number): ColdSource {
  return aliveUnits >= 1 ? 'fromPeer' : 'fromDatabase';
}

// ---------- Formatting and drawing helpers ----------

export function fmt(n: number, lang: 'en' | 'vi', digits = 0): string {
  return n.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Arrowhead polygon points at (x2, y2) for a line that comes from (x1, y1). */
export function head(x1: number, y1: number, x2: number, y2: number, s = 10): string {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (t: number) => `${(x2 - s * Math.cos(a + t)).toFixed(1)},${(y2 - s * Math.sin(a + t)).toFixed(1)}`;
  return `${x2.toFixed(1)},${y2.toFixed(1)} ${p(0.45)} ${p(-0.45)}`;
}

/** A unique id for one render: the post draws every figure twice (EN and VI). Underscores only. */
export function uid(prefix: string): string {
  const g = globalThis as Record<string, number | undefined>;
  const key = `__swasb_${prefix}`;
  g[key] = (g[key] ?? 0) + 1;
  return `swasb_${prefix}_${g[key]}`;
}
