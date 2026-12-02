// Plain model behind the demos in arch-risk-matrix-and-risk-storming, kept out of the .tsx files so
// `node --test` can import it (src/utils/swa-risk-model.test.ts). The scoring rules are Richards and
// Ford's, chapter 22 (impact times likelihood, bands, unknown technology is a 9, one score per cell,
// filter and direction, rate alone first); the Going, Going, Gone risks, the grid and the five raters
// are our own. No randomness: the same input always gives the same output. Bad input throws; nothing
// is clamped or guessed.

export type Band = 'low' | 'medium' | 'high';
export type Trend = 'worse' | 'better' | 'steady' | 'none';
export type Verdict = 'skip' | 'discuss' | 'loneHighFlag';

/** the scores a product of two 1-to-3 ratings can take */
export const VALID_SCORES = [1, 2, 3, 4, 6, 9] as const;

function rating(value: unknown, name: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 3) {
    throw new RangeError(`${name} must be an integer from 1 to 3, got ${String(value)}`);
  }
  return value;
}

function cellScore(value: unknown, name = 'score'): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 9) {
    throw new RangeError(`${name} must be an integer from 1 to 9, got ${String(value)}`);
  }
  return value;
}

// ---------- Demo 1: the risk matrix ----------

/** impact (1 to 3) times likelihood (1 to 3) */
export function riskScore(impact: number, likelihood: number): number {
  return rating(impact, 'impact') * rating(likelihood, 'likelihood');
}

/** 1 and 2 are low, 3 and 4 medium, 6 and 9 high. 5, 7 and 8 cannot be a product, so they throw. */
export function riskBand(score: number): Band {
  if (score === 1 || score === 2) return 'low';
  if (score === 3 || score === 4) return 'medium';
  if (score === 6 || score === 9) return 'high';
  throw new RangeError(`${String(score)} is not a possible risk score (1, 2, 3, 4, 6 or 9)`);
}

/** "I do not know how likely" counts as 3 until someone finds out. A real number passes through. */
export function likelihoodOrDefault(value?: number | 'unknown'): number {
  if (value === undefined || value === 'unknown') return 3;
  return rating(value, 'likelihood');
}

/** a technology nobody in the room understands is a 9 at once; null means "rate it normally" */
export function unknownTechScore(knowsTech: boolean): 9 | null {
  if (typeof knowsTech !== 'boolean') throw new TypeError('knowsTech must be true or false');
  return knowsTech ? null : 9;
}

export interface MatrixRisk {
  id: string;
  en: string;
  vi: string;
  impact: number;
  likelihood: number | 'unknown';
}

/** five Going, Going, Gone risks; the starting ratings are the ones the post discusses */
export const MATRIX_RISKS: MatrixRisk[] = [
  { id: 'bidStore', en: 'One place stores every bid', vi: 'Một nơi duy nhất lưu mọi giá thầu', impact: 3, likelihood: 2 },
  { id: 'video', en: 'The video provider goes down', vi: 'Nhà cung cấp video bị sập', impact: 3, likelihood: 1 },
  { id: 'receipt', en: 'The receipt email arrives late', vi: 'Email biên nhận tới trễ', impact: 1, likelihood: 2 },
  { id: 'payment', en: 'The payment provider slows down', vi: 'Nhà cung cấp thanh toán chạy chậm', impact: 2, likelihood: 2 },
  { id: 'relay', en: "The relay that carries the auctioneer's feed", vi: 'Relay chuyển luồng của người điều khiển đấu giá', impact: 3, likelihood: 'unknown' },
];

export interface ScoredRisk extends MatrixRisk {
  likelihoodUsed: number;
  score: number;
  band: Band;
}

/** score every risk (unknown likelihood counts as 3) and rank them, highest first; ties keep input order */
export function rankRisks(risks: MatrixRisk[]): ScoredRisk[] {
  const scored = risks.map((r) => {
    const likelihoodUsed = likelihoodOrDefault(r.likelihood);
    const score = riskScore(r.impact, likelihoodUsed);
    return { ...r, likelihoodUsed, score, band: riskBand(score) };
  });
  return scored
    .map((r, i) => ({ r, i }))
    .sort((a, b) => b.r.score - a.r.score || a.i - b.i)
    .map(({ r }) => r);
}

// ---------- Demo 2: the risk assessment grid ----------

export type Grid = number[][];
export type FilteredGrid = (number | null)[][];

function checkGrid(grid: Grid): void {
  if (!Array.isArray(grid) || grid.length === 0) throw new RangeError('grid must have at least one row');
  const width = grid[0].length;
  grid.forEach((row, r) => {
    if (!Array.isArray(row) || row.length !== width || width === 0) throw new RangeError(`row ${r} does not match the first row`);
    row.forEach((cell, c) => cellScore(cell, `cell (${r}, ${c})`));
  });
}

export interface Totals {
  rows: number[];
  cols: number[];
  max: number;
  maxAt: { row: number; col: number };
}

/** row sums, column sums and the largest cell (first one in reading order on a tie) */
export function assessmentTotals(grid: Grid): Totals {
  checkGrid(grid);
  const rows = grid.map((row) => row.reduce((a, b) => a + b, 0));
  const cols = grid[0].map((_, c) => grid.reduce((a, row) => a + row[c], 0));
  let max = 0;
  let maxAt = { row: 0, col: 0 };
  grid.forEach((row, r) => row.forEach((cell, c) => {
    if (cell > max) { max = cell; maxAt = { row: r, col: c }; }
  }));
  return { rows, cols, max, maxAt };
}

/** keep only the cells scored 6 or more; the rest become null. The input is not changed. */
export function filterHigh(grid: Grid): FilteredGrid {
  checkGrid(grid);
  return grid.map((row) => row.map((cell) => (cell >= 6 ? cell : null)));
}

/** a higher score now is worse, lower is better, equal is steady; no earlier score means no direction */
export function trend(previous: number | null, now: number): Trend {
  const n = cellScore(now, 'now');
  if (previous === null) return 'none';
  const p = cellScore(previous, 'previous');
  if (n > p) return 'worse';
  if (n < p) return 'better';
  return 'steady';
}

/** the next score a cell takes when clicked: 1, 2, 3, 4, 6, 9, then back to 1 */
export function nextScore(score: number): number {
  const i = (VALID_SCORES as readonly number[]).indexOf(score);
  if (i < 0) throw new RangeError(`${String(score)} is not a possible risk score`);
  return VALID_SCORES[(i + 1) % VALID_SCORES.length];
}

export const ASSESSMENT_ROWS = [
  { id: 'availability', en: 'Availability', vi: 'Tính sẵn sàng' },
  { id: 'elasticity', en: 'Elasticity', vi: 'Co giãn' },
  { id: 'security', en: 'Security', vi: 'Bảo mật' },
] as const;

export const ASSESSMENT_COLS = [
  { id: 'bidding', en: 'Bidding', vi: 'Đặt giá' },
  { id: 'video', en: 'Live video', vi: 'Video trực tiếp' },
  { id: 'payment', en: 'Payment', vi: 'Thanh toán' },
] as const;

/** this review: rows are qualities, columns are domains */
export const START_GRID: Grid = [
  [6, 3, 4],
  [9, 6, 2],
  [2, 1, 6],
];

/** the last review; null where that cell was not scored then */
export const PREVIOUS_GRID: (number | null)[][] = [
  [4, 3, 4],
  [6, 6, null],
  [2, 2, 9],
];

// ---------- Demo 3: rate alone, then together ----------

export const STORM_RATERS = [
  { id: 'mai', en: 'Mai', vi: 'Mai' },
  { id: 'nam', en: 'Nam', vi: 'Nam' },
  { id: 'linh', en: 'Linh', vi: 'Linh' },
  { id: 'huy', en: 'Huy', vi: 'Huy' },
  { id: 'thu', en: 'Thu', vi: 'Thu' },
] as const;

export interface StormArea {
  id: string;
  en: string;
  vi: string;
  /** one score per rater, in STORM_RATERS order */
  scores: number[];
}

/** what each of the five wrote on a note, alone, before anyone spoke */
export const STORM_AREAS: StormArea[] = [
  { id: 'intake', en: 'Bid intake', vi: 'Nhận giá thầu', scores: [2, 2, 2, 2, 2] },
  { id: 'session', en: 'Auction session', vi: 'Phiên đấu giá', scores: [3, 3, 3, 3, 3] },
  { id: 'store', en: 'Bid store', vi: 'Kho lưu giá thầu', scores: [6, 6, 6, 3, 6] },
  { id: 'payment', en: 'Payment', vi: 'Thanh toán', scores: [2, 3, 2, 3, 2] },
  { id: 'stream', en: 'Live-bid stream', vi: 'Luồng giá thầu trực tiếp', scores: [3, 3, 3, 3, 9] },
];

/** all equal: skip. One score of 6 or more while all the others are 3 or less: a lone high flag. Any other spread: discuss. */
export function consensus(scores: number[]): Verdict {
  if (!Array.isArray(scores) || scores.length < 2) throw new RangeError('at least two raters are needed');
  scores.forEach((s, i) => cellScore(s, `score ${i}`));
  if (scores.every((s) => s === scores[0])) return 'skip';
  const high = scores.filter((s) => s >= 6);
  if (high.length === 1 && scores.every((s) => s === high[0] || s <= 3)) return 'loneHighFlag';
  return 'discuss';
}

/**
 * Group first: the person who speaks first says a number and, in this model, it becomes everyone's
 * (order lists rater indexes in speaking order). Returns the score each rater now holds.
 */
export function groupFirstResult(scores: number[], order: number[]): number[] {
  if (!Array.isArray(scores) || scores.length < 2) throw new RangeError('at least two raters are needed');
  if (order.length !== scores.length || [...order].sort((a, b) => a - b).some((v, i) => v !== i)) {
    throw new RangeError('order must list every rater index exactly once');
  }
  scores.forEach((s, i) => cellScore(s, `score ${i}`));
  return scores.map(() => scores[order[0]]);
}

export type StormMode = 'alone' | 'group';

export interface StormRow {
  id: string;
  /** the scores on the wall for this area */
  shown: number[];
  verdict: Verdict;
}

/** one session over every area. In group mode `firstSpeaker` (a rater index) speaks first in every area. */
export function stormRound(areas: StormArea[], mode: StormMode, firstSpeaker = 0): StormRow[] {
  return areas.map((a) => {
    if (mode === 'alone') return { id: a.id, shown: [...a.scores], verdict: consensus(a.scores) };
    const order = [firstSpeaker, ...a.scores.map((_, i) => i).filter((i) => i !== firstSpeaker)];
    const shown = groupFirstResult(a.scores, order);
    return { id: a.id, shown, verdict: consensus(shown) };
  });
}

// ---------- From a score to a fix ----------

/** minutes of downtime a year allowed by an availability promise, on a 365-day year */
export function downtimePerYear(availabilityPercent: number): number {
  if (typeof availabilityPercent !== 'number' || Number.isNaN(availabilityPercent) || availabilityPercent < 0 || availabilityPercent > 100) {
    throw new RangeError(`availability must be from 0 to 100, got ${String(availabilityPercent)}`);
  }
  return ((100 - availabilityPercent) / 100) * 365 * 24 * 60;
}

export interface FixOption {
  name: string;
  cost: number;
  /** the risk score once this fix is in */
  resultingScore: number;
}

/** the cheapest option that brings the score to medium or low within the budget; null if none does; a tie keeps input order */
export function cheapestFix(options: FixOption[], budget: number): FixOption | null {
  if (typeof budget !== 'number' || Number.isNaN(budget)) throw new RangeError('budget must be a number');
  options.forEach((o) => {
    if (typeof o.cost !== 'number' || Number.isNaN(o.cost) || o.cost < 0) throw new RangeError(`cost of "${o.name}" must be 0 or more`);
  });
  let best: FixOption | null = null;
  for (const o of options) {
    if (o.cost > budget || riskBand(o.resultingScore) === 'high') continue;
    if (best === null || o.cost < best.cost) best = o;
  }
  return best;
}
