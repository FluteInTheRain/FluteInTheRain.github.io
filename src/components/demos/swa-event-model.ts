// Plain models behind the demos in arch-event-driven-broker-mediator, kept out of the .tsx files so
// `node --test` can import them (src/utils/swa-event-model.test.ts). The four parts (kitchen, payment,
// stock, texting) and the events they pass around are our own, for the Silicon Sandwiches ordering
// site. The ideas (broker and mediator topology, derived events, workflow event, poison event) are
// Richards and Ford's, chapter 15. No randomness: the same input always gives the same output.

// ---------- Demo 1: a relay of events on a broker ----------

export type PartId = 'kitchen' | 'payment' | 'stock' | 'texting' | 'loyalty';

export interface Part {
  id: PartId;
  en: string;
  vi: string;
  /** the events this part reacts to */
  listensTo: string[];
  /** the derived events it announces after doing its job */
  emits: string[];
}

export const INITIATING_EVENT = 'order placed';

export const CORE_PARTS: Part[] = [
  { id: 'kitchen', en: 'Kitchen', vi: 'Bếp', listensTo: ['order placed'], emits: ['sandwich ready'] },
  { id: 'payment', en: 'Payment', vi: 'Thanh toán', listensTo: ['order placed'], emits: ['payment taken'] },
  { id: 'stock', en: 'Stock', vi: 'Tồn kho', listensTo: ['order placed'], emits: ['stock updated'] },
  { id: 'texting', en: 'Texting', vi: 'Nhắn tin', listensTo: ['sandwich ready'], emits: ['text sent'] },
];

export const LOYALTY_PART: Part = {
  id: 'loyalty',
  en: 'Loyalty',
  vi: 'Tích điểm',
  listensTo: ['payment taken'],
  emits: ['points added'],
};

export interface BrokerStep {
  /** 1 = the parts that react to the initiating event, 2 = the parts that react to what those announced, ... */
  round: number;
  event: string;
  part: PartId;
  status: 'done' | 'failed';
  /** events announced by this step (empty when it failed) */
  emitted: string[];
}

export interface BrokerRun {
  steps: BrokerStep[];
  rounds: number;
  /** parts that did their job */
  done: PartId[];
  failed: PartId[];
}

/**
 * Deliver the initiating event, then every derived event, until no part has anything left to react to.
 * A part that fails announces nothing, and the other parts carry on. `maxRounds` stops a loop of
 * events that never ends (see `hasLoop`).
 */
export function runBroker(parts: Part[], failures: PartId[] = [], maxRounds = 20): BrokerRun {
  const steps: BrokerStep[] = [];
  let pending = [INITIATING_EVENT];
  let round = 0;
  while (pending.length > 0 && round < maxRounds) {
    round += 1;
    const next: string[] = [];
    for (const event of pending) {
      for (const p of parts) {
        if (!p.listensTo.includes(event)) continue;
        const failed = failures.includes(p.id);
        const emitted = failed ? [] : [...p.emits];
        steps.push({ round, event, part: p.id, status: failed ? 'failed' : 'done', emitted });
        next.push(...emitted);
      }
    }
    pending = next;
  }
  return {
    steps,
    rounds: steps.length ? steps[steps.length - 1].round : 0,
    done: steps.filter((s) => s.status === 'done').map((s) => s.part),
    failed: steps.filter((s) => s.status === 'failed').map((s) => s.part),
  };
}

/** Number of parts, among `base`, whose own steps differ once `extra` joins the broker. */
export function partsChangedByAdding(base: Part[], extra: Part, failures: PartId[] = []): number {
  const before = runBroker(base, failures);
  const after = runBroker([...base, extra], failures);
  return base.filter((p) => {
    const a = before.steps.filter((s) => s.part === p.id);
    const b = after.steps.filter((s) => s.part === p.id);
    return JSON.stringify(a) !== JSON.stringify(b);
  }).length;
}

/** True when some chain of "part reacts to event, announces event" leads back to an event already used. */
export function hasLoop(rules: { listensTo: string; emits: string }[]): boolean {
  const next = new Map<string, string[]>();
  for (const r of rules) next.set(r.listensTo, [...(next.get(r.listensTo) ?? []), r.emits]);
  const visit = (event: string, path: string[]): boolean => {
    if (path.includes(event)) return true;
    return (next.get(event) ?? []).some((e) => visit(e, [...path, event]));
  };
  return [...next.keys()].some((e) => visit(e, []));
}

// ---------- Demo 2: a lunch rush and the backlog ----------

export const PER_WORKER_PER_MIN = 30;
export const RUSH_MINUTES = 10;
export const CALM_ARRIVALS_PER_MIN = 60;
export const CHART_MINUTES = 30;

export const capacity = (workers: number, perWorkerPerMin = PER_WORKER_PER_MIN) => workers * perWorkerPerMin;

/** Queue length after each minute: arrivals at the rush rate for `rushMinutes`, then the calm rate. */
export function backlogSeries(
  rushArrivals: number,
  workers: number,
  minutes = CHART_MINUTES,
  rushMinutes = RUSH_MINUTES,
  calmArrivals = CALM_ARRIVALS_PER_MIN,
  perWorkerPerMin = PER_WORKER_PER_MIN,
): number[] {
  const cap = capacity(workers, perWorkerPerMin);
  const out: number[] = [];
  let q = 0;
  for (let m = 0; m < minutes; m++) {
    q = Math.max(0, q + (m < rushMinutes ? rushArrivals : calmArrivals) - cap);
    out.push(q);
  }
  return out;
}

/** Orders waiting at the end of a rush that lasts `minutes` at a steady `arrivals` per minute. */
export function backlog(arrivalsPerMin: number, workers: number, perWorkerPerMin: number, minutes: number): number {
  return Math.max(0, (arrivalsPerMin - workers * perWorkerPerMin) * minutes);
}

/** Minutes the last order of the rush waits before a worker picks it up (queue length / capacity). */
export function lastOrderWaitMinutes(rushArrivals: number, workers: number): number {
  const q = backlogSeries(rushArrivals, workers)[RUSH_MINUTES - 1];
  return q / capacity(workers);
}

/**
 * Minutes after the rush until the queue is empty again, with arrivals at the calm rate.
 * Infinity when the calm arrivals are not below the capacity: the queue never drains.
 */
export function drainMinutes(rushArrivals: number, workers: number): number {
  const q = backlogSeries(rushArrivals, workers)[RUSH_MINUTES - 1];
  if (q === 0) return 0;
  const cap = capacity(workers);
  if (CALM_ARRIVALS_PER_MIN >= cap) return Infinity;
  return q / (cap - CALM_ARRIVALS_PER_MIN);
}

// ---------- Demo 3a: a step fails and nobody is waiting on the call ----------

export type FailurePolicy = 'retry-forever' | 'drop' | 'repair';
export const BAD_ORDER = 4;
export const ORDER_COUNT = 8;

export interface FailureResult {
  /** orders finished, in the order they finished */
  done: number[];
  /** orders thrown away for good */
  lost: number[];
  /** orders still waiting behind a message that never clears */
  stuck: number[];
  blocked: boolean;
  /** true when some order finished after one that arrived later */
  outOfOrder: boolean;
}

/** One order per tick; order `bad` cannot be processed (a bad phone number). */
export function handleFailure(policy: FailurePolicy, orders = ORDER_COUNT, bad = BAD_ORDER): FailureResult {
  const all = Array.from({ length: orders }, (_, i) => i + 1);
  let res: Omit<FailureResult, 'outOfOrder'>;
  if (policy === 'retry-forever') {
    res = { done: all.filter((n) => n < bad), lost: [], stuck: all.filter((n) => n >= bad), blocked: true };
  } else if (policy === 'drop') {
    res = { done: all.filter((n) => n !== bad), lost: [bad], stuck: [], blocked: false };
  } else {
    res = { done: [...all.filter((n) => n !== bad), bad], lost: [], stuck: [], blocked: false };
  }
  const outOfOrder = res.done.some((n, i) => i > 0 && n < res.done[i - 1]);
  return { ...res, outOfOrder };
}

// ---------- Demo 3b: the same order, an expired card, two wirings ----------

export type Wiring = 'broker' | 'mediator';

export interface PlanStep {
  n: number;
  /** parts that run in parallel inside this step */
  parts: PartId[];
}

/** The mediator's plan: serial between steps, parallel inside a step. */
export const PLAN: PlanStep[] = [
  { n: 1, parts: ['payment', 'stock'] },
  { n: 2, parts: ['kitchen'] },
  { n: 3, parts: ['texting'] },
];

export interface MediatorStepResult {
  n: number;
  parts: { part: PartId; status: 'done' | 'failed' | 'not run' }[];
  status: 'done' | 'halted' | 'not run';
}

export interface MediatorRun {
  steps: MediatorStepResult[];
  status: 'done' | 'halted';
  /** the mediator keeps the state of a halted order so it can restart it */
  stateSaved: boolean;
}

/**
 * Run the plan. If `failing` is a part, its step halts and later steps do not run. With `resumed`, the
 * failure is fixed: the failed part and every later step run once.
 */
export function runMediator(failing: PartId | null, resumed = false, plan: PlanStep[] = PLAN): MediatorRun {
  const steps: MediatorStepResult[] = [];
  let halted = false;
  for (const step of plan) {
    if (halted) {
      steps.push({ n: step.n, parts: step.parts.map((part) => ({ part, status: 'not run' as const })), status: 'not run' });
      continue;
    }
    const broken = !resumed && failing !== null && step.parts.includes(failing);
    steps.push({
      n: step.n,
      parts: step.parts.map((part) => ({ part, status: part === failing && broken ? ('failed' as const) : ('done' as const) })),
      status: broken ? 'halted' : 'done',
    });
    if (broken) halted = true;
  }
  return { steps, status: halted ? 'halted' : 'done', stateSaved: halted };
}

/** With a broker and the core parts, a failing part stops only itself: the others still run. */
export function brokerWithFailure(failing: PartId | null): BrokerRun {
  return runBroker(CORE_PARTS, failing ? [failing] : []);
}
