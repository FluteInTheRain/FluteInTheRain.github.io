// Pure logic of the demos in fe-javascript-browser, plus the live-coding versions the post prints in section 10.

/* ---------- section 10 and section 7: the hand-written functions ---------- */

export function debounce<A extends unknown[]>(fn: (...args: A) => void, wait: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const debounced = function (this: unknown, ...args: A) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
  debounced.cancel = () => clearTimeout(timer); // for demo cleanup; not in the post's version
  return debounced;
}

export function throttle<A extends unknown[]>(fn: (...args: A) => void, wait: number) {
  let last = -Infinity;
  return function (this: unknown, ...args: A) {
    const now = Date.now();
    if (now - last < wait) return;
    last = now;
    fn.apply(this, args);
  };
}

export function promiseAll<T>(items: Iterable<T | PromiseLike<T>>): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const list = [...items];
    const results = new Array<T>(list.length);
    let left = list.length;
    if (left === 0) resolve(results);
    list.forEach((item, i) => Promise.resolve(item).then((value) => {
      results[i] = value;
      if (--left === 0) resolve(results);
    }, reject));
  });
}

export function deepClone<T>(value: T, seen = new Map<unknown, unknown>()): T {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value) as T;
  if (value instanceof Date) return new Date(value) as T;
  const copy = (Array.isArray(value) ? [] : {}) as Record<string, unknown>;
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = deepClone((value as Record<string, unknown>)[key], seen);
  return copy as T;
}

export function createEmitter() {
  const handlers = new Map<string, Set<(data: unknown) => void>>();
  return {
    on(name: string, fn: (data: unknown) => void) {
      if (!handlers.has(name)) handlers.set(name, new Set());
      handlers.get(name)!.add(fn);
      return () => handlers.get(name)!.delete(fn);
    },
    emit(name: string, data: unknown) {
      for (const fn of [...(handlers.get(name) ?? [])]) fn(data);
    },
  };
}

/* ---------- event loop stepper ---------- */

export type Op = { log: string } | { task: string; body: Op[] } | { micro: string; body: Op[] };
export type FrameKind = 'start' | 'log' | 'queue-task' | 'queue-micro' | 'take-micro' | 'take-task' | 'render' | 'end';
export interface Frame { kind: FrameKind; running: string | null; micro: string[]; tasks: string[]; out: string[] }
interface Job { name: string; body: Op[] }

/** Every state of the stack and the two queues while `script` runs, one entry per visible step. */
export function runLoop(script: Op[]): Frame[] {
  const micro: Job[] = [];
  const tasks: Job[] = [];
  const out: string[] = [];
  const frames: Frame[] = [];
  let running: string | null = 'script';
  const snap = (kind: FrameKind) => frames.push({ kind, running, micro: micro.map((j) => j.name), tasks: tasks.map((j) => j.name), out: [...out] });
  const run = (body: Op[]) => {
    for (const op of body) {
      if ('log' in op) { out.push(op.log); snap('log'); }
      else if ('task' in op) { tasks.push({ name: op.task, body: op.body }); snap('queue-task'); }
      else { micro.push({ name: op.micro, body: op.body }); snap('queue-micro'); }
    }
  };
  const take = (queue: Job[], kind: FrameKind) => {
    const job = queue.shift()!;
    running = job.name;
    snap(kind);
    run(job.body);
  };
  snap('start');
  run(script);
  for (;;) {
    while (micro.length) take(micro, 'take-micro');
    running = null;
    snap('render');
    if (!tasks.length) break;
    take(tasks, 'take-task');
  }
  snap('end');
  return frames;
}

export interface LoopSample { id: string; en: string; vi: string; code: string; script: Op[] }

export const LOOP_SAMPLES: LoopSample[] = [
  {
    id: 'classic', en: 'Timeout and promise', vi: 'Timeout và promise',
    code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');",
    script: [{ log: 'A' }, { task: "log('B')", body: [{ log: 'B' }] }, { micro: "log('C')", body: [{ log: 'C' }] }, { log: 'D' }],
  },
  {
    id: 'await', en: 'async and await', vi: 'async và await',
    code: "async function load() {\n  console.log('2');\n  await null;\n  console.log('4');\n}\nconsole.log('1');\nload();\nconsole.log('3');",
    script: [{ log: '1' }, { log: '2' }, { micro: 'rest of load()', body: [{ log: '4' }] }, { log: '3' }],
  },
  {
    id: 'two', en: 'Two timers', vi: 'Hai timer',
    code: "setTimeout(() => {\n  console.log('T1');\n  Promise.resolve().then(() => console.log('M'));\n}, 0);\nsetTimeout(() => console.log('T2'), 0);",
    script: [{ task: 'timer 1', body: [{ log: 'T1' }, { micro: "log('M')", body: [{ log: 'M' }] }] }, { task: 'timer 2', body: [{ log: 'T2' }] }],
  },
];

/* ---------- Promise combinators ---------- */

export const COMBINATORS = ['all', 'allSettled', 'race', 'any'] as const;
export type Combinator = (typeof COMBINATORS)[number];
export interface Input { name: string; ms: number; ok: boolean }
export interface Outcome { at: number; status: 'fulfilled' | 'rejected'; value: string }

/** When Promise[kind] settles for these inputs, and with what. Ties go to the earlier input, as with equal timers. */
export function combine(kind: Combinator, inputs: Input[]): Outcome {
  const byTime = [...inputs].sort((a, b) => a.ms - b.ms);
  const last = byTime[byTime.length - 1].ms;
  const one = (i: Input): Outcome => ({ at: i.ms, status: i.ok ? 'fulfilled' : 'rejected', value: i.ok ? i.name : `Error: ${i.name}` });
  const values = () => `[${inputs.map((i) => i.name).join(', ')}]`;
  if (kind === 'race') return one(byTime[0]);
  if (kind === 'all') {
    const bad = byTime.find((i) => !i.ok);
    return bad ? one(bad) : { at: last, status: 'fulfilled', value: values() };
  }
  if (kind === 'any') {
    const good = byTime.find((i) => i.ok);
    return good ? one(good) : { at: last, status: 'rejected', value: 'AggregateError' };
  }
  return { at: last, status: 'fulfilled', value: `[${inputs.map((i) => `${i.name}: ${i.ok ? 'fulfilled' : 'rejected'}`).join(', ')}]` };
}

/* ---------- search with answers out of order ---------- */

/** Shorter queries match more products, so their answers take longer. */
export const latency = (query: string): number => Math.max(400, 2000 - 500 * query.length);

/** A stand-in for fetch: answers after `ms`, and rejects with AbortError when the signal aborts. */
export function fakeRequest(query: string, ms: number, signal?: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const abort = () => { clearTimeout(timer); reject(new DOMException('aborted', 'AbortError')); };
    const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve(query); }, ms);
    if (signal?.aborted) abort();
    else signal?.addEventListener('abort', abort, { once: true });
  });
}

export type RequestState = 'waiting' | 'shown' | 'aborted';

/** A search box without the box: `type` sends a request, `report` says what happened to it. */
export function createSearch(abortPrevious: () => boolean, report: (id: number, query: string, state: RequestState) => void) {
  let controller: AbortController | undefined;
  let id = 0;
  return {
    type(query: string) {
      if (abortPrevious()) controller?.abort();
      controller = new AbortController();
      const n = ++id;
      report(n, query, 'waiting');
      fakeRequest(query, latency(query), controller.signal).then(
        () => report(n, query, 'shown'),
        (error: Error) => { if (error.name !== 'AbortError') throw error; report(n, query, 'aborted'); },
      );
    },
    stop() { controller?.abort(); },
  };
}

/* ---------- four ways to copy ---------- */

export const COPIERS = {
  spread: <T,>(v: T): T => (Array.isArray(v) ? [...v] : { ...(v as object) }) as T,
  json: <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T,
  deepClone: <T,>(v: T): T => deepClone(v),
  structuredClone: <T,>(v: T): T => structuredClone(v),
};
export type Copier = keyof typeof COPIERS;

export class Price {
  amount: number;
  constructor(amount: number) { this.amount = amount; }
}

export const CLONE_SAMPLES: { id: string; code: string; make: () => Record<string, unknown> }[] = [
  { id: 'nested', code: '{ item: { qty: 1 } }', make: () => ({ item: { qty: 1 } }) },
  { id: 'date', code: '{ at: new Date(0) }', make: () => ({ at: new Date(0) }) },
  { id: 'map', code: "{ stock: new Map([['mug', 3]]) }", make: () => ({ stock: new Map([['mug', 3]]) }) },
  { id: 'undef', code: '{ note: undefined }', make: () => ({ note: undefined }) },
  { id: 'fn', code: '{ pay() {} }', make: () => ({ pay() {} }) },
  { id: 'class', code: '{ price: new Price(5) }', make: () => ({ price: new Price(5) }) },
  { id: 'cycle', code: "const a = {}; a.self = a;", make: () => { const a: Record<string, unknown> = {}; a.self = a; return a; } },
];

/** A short picture of a value that shows its type, which JSON.stringify would hide. */
export function describe(v: unknown, seen = new Set<unknown>()): string {
  if (typeof v === 'function') return 'function';
  if (typeof v === 'string') return `'${v}'`;
  if (typeof v !== 'object' || v === null) return String(v);
  if (seen.has(v)) return '(back to the start)';
  seen.add(v);
  let text: string;
  if (v instanceof Date) text = 'Date';
  else if (v instanceof Map) text = `Map(${v.size})`;
  else if (Array.isArray(v)) text = `[${v.map((x) => describe(x, seen)).join(', ')}]`;
  else {
    // Not constructor.name: a production build renames classes, and server and client would disagree.
    const name = v instanceof Price ? 'Price ' : '';
    const body = Object.entries(v).map(([k, x]) => `${k}: ${describe(x, seen)}`).join(', ');
    text = `${name}{${body ? ` ${body} ` : ''}}`;
  }
  seen.delete(v);
  return text;
}

export interface CopyResult { text: string; error: boolean; shared: boolean }

/** Copy a fresh sample one way and say what came out. `shared`: a nested object is still the original one. */
export function tryCopy(copier: Copier, make: () => Record<string, unknown>): CopyResult {
  const original = make();
  try {
    const copy = COPIERS[copier](original);
    const shared = Object.keys(copy).some((k) => {
      const x = copy[k];
      return x !== null && (typeof x === 'object' || typeof x === 'function') && x === original[k];
    });
    return { text: describe(copy), error: false, shared };
  } catch (error) {
    return { text: (error as Error).name, error: true, shared: false };
  }
}
