// Logic behind the demos of arch-decisions-and-adrs. Plain TypeScript, no Astro or React imports, so
// node --test can load it. No randomness and no clock: dates are passed in as ISO strings.

// ---------- 1. Which decisions count ----------

export type Area = 'structure' | 'characteristics' | 'dependencies' | 'interfaces' | 'construction';
export const AREAS: Area[] = ['structure', 'characteristics', 'dependencies', 'interfaces', 'construction'];
export type Areas = Record<Area, boolean>;

export const NO_AREAS: Areas = { structure: false, characteristics: false, dependencies: false, interfaces: false, construction: false };

const only = (...on: Area[]): Areas => ({ ...NO_AREAS, ...Object.fromEntries(on.map((a) => [a, true])) });

/** A decision is architectural when it touches at least one of the five areas. */
export function isArchitectural(areas: Areas): boolean {
  return AREAS.some((a) => areas[a]);
}

export interface SampleDecision {
  id: string;
  en: string;
  vi: string;
  /** our reading: which areas this decision touches */
  areas: Areas;
}

/** Eight decisions on the Going, Going, Gone auction team, with our reading of each. */
export const SAMPLE_DECISIONS: SampleDecision[] = [
  { id: 'screens', en: 'Bidders and auctioneers get separate screens', vi: 'Người đấu giá và người điều khiển phiên có hai màn hình riêng', areas: only('structure') },
  { id: 'fifo', en: 'Use first-in, first-out queues between Bid Capture and Bid Streamer', vi: 'Dùng hàng đợi vào trước ra trước giữa Bid Capture và Bid Streamer', areas: only('characteristics', 'dependencies', 'interfaces') },
  { id: 'label', en: 'Name the bid button "Place bid"', vi: 'Đặt tên nút trả giá là "Place bid"', areas: only() },
  { id: 'video', en: 'Pick a live video protocol with very little delay', vi: 'Chọn giao thức video trực tiếp có độ trễ rất thấp', areas: only('characteristics') },
  { id: 'gateway', en: 'Send every outside caller through one API gateway', vi: 'Cho mọi bên gọi từ ngoài đi qua một API gateway duy nhất', areas: only('dependencies', 'interfaces') },
  { id: 'indent', en: 'Indent source files with two spaces, not tabs', vi: 'Thụt đầu dòng file nguồn bằng hai dấu cách, không dùng tab', areas: only() },
  { id: 'review', en: 'Every change to the bid path needs two reviewers', vi: 'Mọi thay đổi trên đường đi của lượt trả giá cần hai người duyệt', areas: only('construction') },
  { id: 'datepicker', en: 'Use the team\'s usual date picker on the sign-up form', vi: 'Dùng ô chọn ngày quen thuộc của nhóm cho form đăng ký', areas: only() },
];

/** Compare the areas a reader ticked with our reading. */
export function compareAreas(ticked: Areas, ours: Areas): { missed: Area[]; extra: Area[] } {
  return {
    missed: AREAS.filter((a) => ours[a] && !ticked[a]),
    extra: AREAS.filter((a) => ticked[a] && !ours[a]),
  };
}

// ---------- 2. Deciding at the right time ----------

export interface CurveParams {
  /** how risky it is to decide on day 0 (a score) */
  riskStart: number;
  /** how many points the risk falls each day of analysis */
  riskDropPerDay: number;
  /** what waiting costs on day 0 (same score) */
  costStart: number;
  /** how many points the cost of waiting rises each day */
  costRisePerDay: number;
}

export function riskAt(p: CurveParams, day: number): number {
  return Math.max(0, p.riskStart - p.riskDropPerDay * day);
}

export function costAt(p: CurveParams, day: number): number {
  return p.costStart + p.costRisePerDay * day;
}

/**
 * The first whole day on which the cost of waiting has caught up with the risk of deciding:
 * ceil((riskStart - costStart) / (riskDropPerDay + costRisePerDay)). 0 when the cost already is at or above the risk.
 */
export function lastResponsibleDay(p: CurveParams): number {
  if (p.riskDropPerDay < 0 || p.costRisePerDay < 0 || (p.riskDropPerDay === 0 && p.costRisePerDay === 0)) {
    throw new RangeError('lastResponsibleDay: the rates must not be negative and at least one must be above 0');
  }
  if (p.costStart >= p.riskStart) return 0;
  return Math.ceil((p.riskStart - p.costStart) / (p.riskDropPerDay + p.costRisePerDay));
}

export type DayAdvice = 'researching' | 'decide' | 'late';

/** Late wins once the build has started; before the crossing day the team is still researching. */
export function adviceForDay(day: number, crossDay: number, buildStartDay: number): DayAdvice {
  if (day > buildStartDay) return 'late';
  if (day < crossDay) return 'researching';
  return 'decide';
}

// ---------- 3. The record ----------

export type AdrStatus = 'rfc' | 'proposed' | 'accepted' | 'superseded';
export const STATUSES: AdrStatus[] = ['rfc', 'proposed', 'accepted', 'superseded'];
export type BusinessReason = 'cost' | 'time' | 'users' | 'strategy';

export interface Consequence { text: string; kind: 'good' | 'bad' }

export interface AdrDraft {
  title: string;
  /** a string on purpose: the check must be able to see a status that does not exist */
  status: string;
  context: string;
  decision: string;
  consequences: Consequence[];
  businessReason: BusinessReason | null;
}

export type LintCode = 'missing-section' | 'bad-status' | 'passive-decision' | 'only-good-consequences' | 'no-business-reason';

/** Problems in a record, as stable codes, always in this order. A complete record gives an empty list. */
export function lintAdr(r: AdrDraft): LintCode[] {
  const issues: LintCode[] = [];
  const has = (s: string) => s.trim().length > 0;
  if (!has(r.title) || !has(r.context) || !has(r.decision) || r.consequences.filter((c) => has(c.text)).length === 0) issues.push('missing-section');
  if (!(STATUSES as string[]).includes(r.status)) issues.push('bad-status');
  if (has(r.decision) && !r.decision.trim().startsWith('We will')) issues.push('passive-decision');
  const written = r.consequences.filter((c) => has(c.text));
  if (written.length > 0 && written.every((c) => c.kind === 'good')) issues.push('only-good-consequences');
  if (r.businessReason === null) issues.push('no-business-reason');
  return issues;
}

export type Action = 'propose' | 'accept' | 'supersede';

/**
 * Status changes. rfc moves to proposed ('propose') or accepted ('accept') only after its deadline has passed
 * (today is later than the deadline, both ISO dates). Only an accepted record can be superseded; superseded is final.
 */
export function transition(status: AdrStatus, action: Action, dates?: { deadline: string; today: string }): AdrStatus {
  if (status === 'rfc' && (action === 'propose' || action === 'accept')) {
    if (!dates || !(dates.today > dates.deadline)) throw new Error('transition: the comment period is still open');
    return action === 'propose' ? 'proposed' : 'accepted';
  }
  if (status === 'proposed' && action === 'accept') return 'accepted';
  if (status === 'accepted' && action === 'supersede') return 'superseded';
  throw new Error(`transition: cannot ${action} a record that is ${status}`);
}

// ---------- 4. The log ----------

export interface AdrRecord {
  id: number;
  title: string;
  status: AdrStatus;
  supersededBy?: number;
  supersedes?: number;
}

/** Our own example: three records on the auction team. The highest number is 18. */
export const EXAMPLE_LOG: AdrRecord[] = [
  { id: 12, title: 'Separate queues for bid streaming and bidder tracking', status: 'accepted' },
  { id: 14, title: 'One API gateway for outside callers', status: 'accepted' },
  { id: 18, title: 'Live video protocol with low delay', status: 'accepted' },
];

/** What the Status line of a record reads. */
export function statusLabel(r: AdrRecord): string {
  if (r.status === 'superseded') return `Superseded by ${r.supersededBy}`;
  if (r.status === 'accepted') return r.supersedes !== undefined ? `Accepted, supersedes ${r.supersedes}` : 'Accepted';
  if (r.status === 'rfc') return 'Request For Comments';
  return 'Proposed';
}

/**
 * Replace an accepted record. Returns a new log and leaves the input alone. The new number is the highest
 * number ever used plus one: numbers are never reused. Throws, changing nothing, when the old record is missing
 * or is not accepted.
 */
export function supersede(log: AdrRecord[], oldId: number, title: string): AdrRecord[] {
  const old = log.find((r) => r.id === oldId);
  if (!old) throw new Error(`supersede: no record ${oldId}`);
  if (transition(old.status, 'supersede') !== 'superseded') throw new Error('supersede: unexpected transition');
  const newId = Math.max(...log.map((r) => r.id)) + 1;
  const next = log.map((r) => (r.id === oldId ? { ...r, status: 'superseded' as const, supersededBy: newId } : { ...r }));
  next.push({ id: newId, title, status: 'accepted', supersedes: oldId });
  return next;
}

// ---------- 5. Who may approve alone ----------

/** True when the decision must go to the review group: cost strictly above the limit, or cross-team, or security. */
export function needsReview(costUsd: number, crossTeam: boolean, security: boolean, limits: { maxCostUsd: number }): boolean {
  return costUsd > limits.maxCostUsd || crossTeam || security;
}
