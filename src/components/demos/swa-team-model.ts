// Models behind the demos and figures in arch-teams-negotiation-leadership. Plain TypeScript, no Astro or
// React imports, so node --test can load it. The post quotes these results (+80 at month one, 66 paths for
// twelve people, 86.4 seconds a day for three nines, the split costing far less than five nines everywhere),
// so a change here must be a deliberate one. No randomness: the same input always gives the same output.

export type FactorKey = 'familiarity' | 'size' | 'experience' | 'complexity' | 'duration';
export const FACTOR_KEYS: FactorKey[] = ['familiarity', 'size', 'experience', 'complexity', 'duration'];
export type Factors = Record<FactorKey, number>;
export type Weights = Partial<Record<FactorKey, number>>;

/** The three values a factor may take in the post's version: less involvement, middle, more involvement. */
export const FACTOR_VALUES = [-20, 0, 20] as const;

/** Going Green, month one: half the team new, twelve people, mostly juniors, medium difficulty, nine months. */
export const GOING_GREEN_MONTH_1: Factors = { familiarity: 20, size: 20, experience: 20, complexity: 0, duration: 20 };
/** Seven months later two factors have moved: people know each other, and the juniors have grown. */
export const GOING_GREEN_MONTH_7: Factors = { familiarity: -20, size: 20, experience: 0, complexity: 0, duration: 20 };

/**
 * Sum of the five factors, from -100 (stand back) to +100 (stand close). With weights, each factor is
 * multiplied by its weight (default 1) and the result is scaled back to -100..+100.
 */
export function involvementScore(factors: Factors, weights: Weights = {}): number {
  let sum = 0;
  let weightSum = 0;
  for (const key of FACTOR_KEYS) {
    const value = factors[key];
    if (value === undefined) throw new Error(`involvementScore: factor "${key}" is missing`);
    if (!(FACTOR_VALUES as readonly number[]).includes(value)) {
      throw new Error(`involvementScore: factor "${key}" must be -20, 0 or 20, got ${value}`);
    }
    const w = weights[key] ?? 1;
    if (!Number.isFinite(w) || w < 0) throw new Error(`involvementScore: weight for "${key}" must be 0 or more, got ${w}`);
    sum += value * w;
    weightSum += w;
  }
  if (weightSum === 0) throw new Error('involvementScore: at least one weight must be above 0');
  const score = (sum / weightSum) * FACTOR_KEYS.length;
  return Math.round(score * 10) / 10;
}

export type Reading = 'stay back' | 'balanced' | 'stay close';

/** The post's own thresholds: below -30 stay back, -30..30 balanced, above 30 stay close. */
export function involvementReading(score: number): Reading {
  if (!Number.isFinite(score) || score < -100 || score > 100) {
    throw new Error(`involvementReading: score must be between -100 and 100, got ${score}`);
  }
  if (score < -30) return 'stay back';
  if (score > 30) return 'stay close';
  return 'balanced';
}

function assertCount(name: string, n: number, min: number): void {
  if (!Number.isInteger(n) || n < min) throw new Error(`${name} must be a whole number of at least ${min}, got ${n}`);
}

/** Pairs of people who may need to talk: n(n-1)/2. */
export function communicationPaths(n: number): number {
  assertCount('communicationPaths: team size', n, 1);
  return (n * (n - 1)) / 2;
}

/** Team Topologies' recommended size, "around 8 people", used as the size of one sub-team. */
export const SUB_TEAM_SIZE = 8;

export interface AddPeopleResult {
  before: number;
  after: number;
  subTeams: number;
  verdict: 'ok' | 'warn';
}

/**
 * What adding people does. After adding, the team needs ceil(size / 8) sub-teams; each sub-team needs its
 * own stream of parallel work. Fewer streams than sub-teams means people wait on the same files: warn.
 */
export function addPeopleVerdict(current: number, added: number, parallelStreams: number): AddPeopleResult {
  assertCount('addPeopleVerdict: current', current, 1);
  assertCount('addPeopleVerdict: added', added, 0);
  assertCount('addPeopleVerdict: parallelStreams', parallelStreams, 1);
  const total = current + added;
  const subTeams = Math.ceil(total / SUB_TEAM_SIZE);
  const before = communicationPaths(current);
  const after = communicationPaths(total);
  if (added === 0) return { before, after, subTeams, verdict: 'ok' };
  return { before, after, subTeams, verdict: subTeams > parallelStreams ? 'warn' : 'ok' };
}

/** Seconds of unplanned downtime allowed per day at an availability level, over the hours that count. */
export function downtimePerDay(availabilityPercent: number, hoursPerDay = 24): number {
  if (!Number.isFinite(availabilityPercent) || availabilityPercent < 0 || availabilityPercent > 100) {
    throw new Error(`downtimePerDay: availability must be 0..100, got ${availabilityPercent}`);
  }
  if (!Number.isFinite(hoursPerDay) || hoursPerDay < 1 || hoursPerDay > 24) {
    throw new Error(`downtimePerDay: hours per day must be 1..24, got ${hoursPerDay}`);
  }
  const seconds = (1 - availabilityPercent / 100) * hoursPerDay * 3600;
  return Math.round(seconds * 1e6) / 1e6;
}

/** 2 nines = 99, 3 = 99.9, 4 = 99.99, 5 = 99.999 */
export function ninesToPercent(nines: number): number {
  assertNines(nines);
  return Number((100 - 100 / 10 ** nines).toFixed(nines));
}

function assertNines(nines: number): void {
  if (!Number.isInteger(nines) || nines < 2 || nines > 5) throw new Error(`nines must be 2, 3, 4 or 5, got ${nines}`);
}

export interface Part { id: string; nines: number; openingHoursOnly: boolean }
export interface PartCost { id: string; effort: number; downtimeSec: number }
export interface SplitCost { perPart: PartCost[]; total: number; allAtFive: number }

/** Opening hours in the post's assumption: the mall kiosks run 10:00 to 22:00. */
export const OPENING_HOURS = 12;

/**
 * Relative effort of a set of availability targets. The post's own scale: two nines costs 1 and every extra
 * nine costs ten times more. It is not a price. Opening hours only changes the downtime window, not the effort.
 */
export function splitCost(parts: Part[]): SplitCost {
  const perPart = parts.map((p) => {
    assertNines(p.nines);
    return {
      id: p.id,
      effort: 10 ** (p.nines - 2),
      downtimeSec: downtimePerDay(ninesToPercent(p.nines), p.openingHoursOnly ? OPENING_HOURS : 24),
    };
  });
  const total = perPart.reduce((s, p) => s + p.effort, 0);
  return { perPart, total, allAtFive: parts.length * 10 ** 3 };
}

/** The split the post argues for at Going Green. */
export const GOING_GREEN_SPLIT: Part[] = [
  { id: 'quote', nines: 4, openingHoursOnly: true },
  { id: 'pay', nines: 3, openingHoursOnly: false },
  { id: 'assess', nines: 3, openingHoursOnly: false },
  { id: 'report', nines: 2, openingHoursOnly: false },
];
