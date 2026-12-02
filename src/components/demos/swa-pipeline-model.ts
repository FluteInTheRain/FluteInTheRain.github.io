// Models behind the two demos in arch-pipeline-and-microkernel (SwaPipelineDemo, SwaPluginDemo) and
// the numbers its static figures print. The post's prose quotes these results (12 till records,
// counts per pipe, the plug-in edit counts), so a change here must be a deliberate one.
// Plain TypeScript: no Astro or React imports, so `node --test` can import it
// (src/utils/swa-pipeline-model.test.ts). Shop and device names are our own; the ideas (filter roles,
// one-way pipes, registry, plug-in contract) are Richards and Ford's, chapters 12 and 13.

// ---------- Demo 1: a row of filters over a till export ----------

export type Role = 'producer' | 'tester' | 'transformer' | 'consumer';
export type FilterId = 'readExport' | 'dropVoided' | 'dropSmall' | 'addFee' | 'percentOfTotal' | 'writeReport';
export type ErrorMode = 'stop' | 'skip' | 'deadLetter';

/** One line of the till export. `cents` is null for a malformed record (price missing). */
export interface Rec {
  id: number;
  shop: string;
  cents: number | null;
  voided: boolean;
}

/** a value a filter needs that only an earlier step can supply */
export type Value = 'orders' | 'grandTotal';

export interface FilterDef {
  id: FilterId;
  role: Role;
  en: string;
  vi: string;
  /** one-line job, in plain words */
  jobEn: string;
  jobVi: string;
  /** what this filter reads from the record's price: a malformed price makes it fail */
  readsPrice: boolean;
  needs?: Value;
  provides?: Value;
}

export const FILTERS: FilterDef[] = [
  { id: 'readExport', role: 'producer', en: 'Read the till export', vi: 'Đọc file xuất từ máy tính tiền', jobEn: 'reads every line of the export', jobVi: 'đọc từng dòng của file xuất', readsPrice: false, provides: 'orders' },
  { id: 'dropVoided', role: 'tester', en: 'Drop voided orders', vi: 'Bỏ đơn đã hủy', jobEn: 'forwards an order only if it was not voided', jobVi: 'chỉ chuyển tiếp đơn chưa bị hủy', readsPrice: false, needs: 'orders' },
  { id: 'dropSmall', role: 'tester', en: 'Drop orders under $5', vi: 'Bỏ đơn dưới 5 đô', jobEn: 'forwards an order only if it is worth $5.00 or more', jobVi: 'chỉ chuyển tiếp đơn từ 5,00 đô trở lên', readsPrice: true, needs: 'orders' },
  { id: 'addFee', role: 'transformer', en: 'Add the $2 packing fee', vi: 'Cộng phí đóng gói 2 đô', jobEn: 'adds $2.00 to the price of each order', jobVi: 'cộng 2,00 đô vào giá mỗi đơn', readsPrice: true, needs: 'orders' },
  { id: 'percentOfTotal', role: 'transformer', en: 'Show each order as a share of the grand total', vi: 'Hiện mỗi đơn là phần trăm của tổng cuối', jobEn: 'divides each order by the grand total', jobVi: 'chia mỗi đơn cho tổng cuối', readsPrice: true, needs: 'grandTotal' },
  { id: 'writeReport', role: 'consumer', en: 'Sum per shop and write the report', vi: 'Cộng theo cửa hàng và ghi báo cáo', jobEn: 'adds up the orders of each shop and writes the report', jobVi: 'cộng đơn của từng cửa hàng và ghi báo cáo', readsPrice: true, needs: 'orders', provides: 'grandTotal' },
];

export const FIXED_FIRST: FilterId = 'readExport';
export const FIXED_LAST: FilterId = 'writeReport';
/** filters the reader can place between the two fixed ones */
export const TRAY: FilterId[] = ['dropVoided', 'dropSmall', 'addFee', 'percentOfTotal'];
/** the row the demo starts with, between the two fixed steps */
export const START_ROW: FilterId[] = ['dropVoided', 'dropSmall', 'addFee'];

export const SHOPS = ['Harbor St', 'Station Rd', 'Market Sq'];
export const POISON_ID = 7;

/** the seeded till export: 12 records, 2 voided, 3 under $5 among the rest */
export const TILL: Rec[] = [
  { id: 1, shop: 'Harbor St', cents: 850, voided: false },
  { id: 2, shop: 'Harbor St', cents: 1200, voided: false },
  { id: 3, shop: 'Station Rd', cents: 450, voided: false },
  { id: 4, shop: 'Station Rd', cents: 1500, voided: true },
  { id: 5, shop: 'Market Sq', cents: 700, voided: false },
  { id: 6, shop: 'Harbor St', cents: 300, voided: false },
  { id: 7, shop: 'Market Sq', cents: 980, voided: false },
  { id: 8, shop: 'Station Rd', cents: 1100, voided: false },
  { id: 9, shop: 'Market Sq', cents: 2050, voided: true },
  { id: 10, shop: 'Harbor St', cents: 640, voided: false },
  { id: 11, shop: 'Station Rd', cents: 390, voided: false },
  { id: 12, shop: 'Market Sq', cents: 1320, voided: false },
];

export const FEE_CENTS = 200;
export const MIN_CENTS = 500;

/** the till export, with record 7's price missing when `poison` is on */
export function tillRecords(poison: boolean): Rec[] {
  return TILL.map((r) => (poison && r.id === POISON_ID ? { ...r, cents: null } : { ...r }));
}

export const filterDef = (id: FilterId): FilterDef => FILTERS.find((f) => f.id === id)!;

export interface RowProblem {
  filter: FilterId;
  kind: 'backPipe';
  needs: Value;
}

/**
 * The full row is the producer, the chosen filters, then the consumer. A filter that needs a value which
 * no EARLIER step supplies is a back-pipe: it would have to call upstream, so the row is reported invalid.
 */
export function checkRow(middle: FilterId[]): RowProblem[] {
  const row = [FIXED_FIRST, ...middle, FIXED_LAST];
  const have = new Set<Value>();
  const problems: RowProblem[] = [];
  for (const id of row) {
    const f = filterDef(id);
    if (f.needs && !have.has(f.needs)) problems.push({ filter: id, kind: 'backPipe', needs: f.needs });
    if (f.provides) have.add(f.provides);
  }
  return problems;
}

export interface StepResult {
  id: FilterId;
  /** records that reached this step */
  inCount: number;
  /** records this step passed on (the consumer reports how many it counted) */
  outCount: number;
  /** records this step dropped on purpose (a tester) */
  dropped: number;
  /** records that made this step fail */
  failed: number;
}

export interface Report {
  perShop: Record<string, number>;
  /** cents */
  total: number;
  orders: number;
}

export interface RunResult {
  valid: boolean;
  problems: RowProblem[];
  steps: StepResult[];
  /** set when the stop policy halted the run: where, and on which record */
  halted: { at: FilterId; recordId: number } | null;
  report: Report | null;
  /** how many records ended up in each place; they add up to `total` */
  tally: { delivered: number; dropped: number; skipped: number; deadLettered: number; unprocessed: number; total: number };
  deadLetters: Rec[];
}

const emptyReport = (): Report => ({ perShop: {}, total: 0, orders: 0 });

/**
 * Runs the producer, the chosen filters and the consumer, in that order, one way only.
 * `onError` decides what happens to a record a filter cannot read (a missing price):
 * stop = halt the whole run; skip = drop that record and say so; deadLetter = move it to a separate list.
 * Nothing is lost silently: every record is delivered, dropped, skipped, dead-lettered or unprocessed.
 * A row with a back-pipe is never run.
 */
export function runPipeline(middle: FilterId[], records: Rec[], onError: ErrorMode): RunResult {
  const problems = checkRow(middle);
  const total = records.length;
  const zero = { delivered: 0, dropped: 0, skipped: 0, deadLettered: 0, unprocessed: 0, total };
  if (problems.length > 0) {
    return { valid: false, problems, steps: [], halted: null, report: null, tally: { ...zero, unprocessed: total }, deadLetters: [] };
  }
  const row = [FIXED_FIRST, ...middle, FIXED_LAST];
  let flow: Rec[] = records.map((r) => ({ ...r }));
  const steps: StepResult[] = [];
  const deadLetters: Rec[] = [];
  let dropped = 0;
  let skipped = 0;
  let halted: RunResult['halted'] = null;
  let report: Report | null = null;

  for (const id of row) {
    const f = filterDef(id);
    const inCount = flow.length;
    let failed = 0;
    let droppedHere = 0;
    const next: Rec[] = [];
    let stop = false;
    for (const r of flow) {
      if (f.readsPrice && r.cents === null) {
        failed++;
        if (onError === 'stop') {
          halted = { at: id, recordId: r.id };
          stop = true;
          break;
        }
        if (onError === 'skip') skipped++;
        else deadLetters.push(r);
        continue;
      }
      if (id === 'dropVoided') {
        if (r.voided) droppedHere++;
        else next.push(r);
      } else if (id === 'dropSmall') {
        if ((r.cents as number) < MIN_CENTS) droppedHere++;
        else next.push(r);
      } else if (id === 'addFee') {
        next.push({ ...r, cents: (r.cents as number) + FEE_CENTS });
      } else {
        next.push(r);
      }
    }
    if (stop) {
      steps.push({ id, inCount, outCount: 0, dropped: 0, failed });
      break;
    }
    dropped += droppedHere;
    steps.push({ id, inCount, outCount: next.length, dropped: droppedHere, failed });
    flow = next;
    if (id === FIXED_LAST) {
      const perShop: Record<string, number> = {};
      let sum = 0;
      for (const r of flow) {
        perShop[r.shop] = (perShop[r.shop] ?? 0) + (r.cents as number);
        sum += r.cents as number;
      }
      report = { perShop, total: sum, orders: flow.length };
    }
  }

  const delivered = report ? report.orders : 0;
  const unprocessed = halted ? total - dropped - skipped - deadLetters.length : 0;
  const tally = { delivered, dropped, skipped, deadLettered: deadLetters.length, unprocessed, total };
  return { valid: true, problems: [], steps, halted, report: halted ? null : report ?? emptyReport(), tally, deadLetters };
}

/** the number of records on each pipe, left to right: after the producer, after each filter */
export function pipeCounts(r: RunResult): number[] {
  return r.steps.map((s) => s.outCount);
}

export const dollars = (cents: number): string => `$${(cents / 100).toFixed(2)}`;

// ---------- Demo 2: add a device model, in the core or as a plug-in ----------

export type DeviceId = 'asterA1' | 'asterTab8' | 'reedly2' | 'asterA2' | 'brioTab10' | 'reedly3' | 'novaFold';
export type Way = 'core' | 'plugin';

export interface Device {
  id: DeviceId;
  en: string;
  vi: string;
  kindEn: string;
  kindVi: string;
}

export const DEVICES: Device[] = [
  { id: 'asterA1', en: 'Aster A1', vi: 'Aster A1', kindEn: 'phone', kindVi: 'điện thoại' },
  { id: 'asterTab8', en: 'Aster Tab 8', vi: 'Aster Tab 8', kindEn: 'tablet', kindVi: 'máy tính bảng' },
  { id: 'reedly2', en: 'Reedly 2', vi: 'Reedly 2', kindEn: 'e-reader', kindVi: 'máy đọc sách' },
  { id: 'asterA2', en: 'Aster A2', vi: 'Aster A2', kindEn: 'phone', kindVi: 'điện thoại' },
  { id: 'brioTab10', en: 'Brio Tab 10', vi: 'Brio Tab 10', kindEn: 'tablet', kindVi: 'máy tính bảng' },
  { id: 'reedly3', en: 'Reedly 3', vi: 'Reedly 3', kindEn: 'e-reader', kindVi: 'máy đọc sách' },
  { id: 'novaFold', en: 'Nova Fold', vi: 'Nova Fold', kindEn: 'phone', kindVi: 'điện thoại' },
];

/** the three models the core's if/else chain handles when the demo starts */
export const START_BRANCHES: DeviceId[] = ['asterA1', 'asterTab8', 'reedly2'];
/** the four models that arrive later, one at a time */
export const INCOMING: DeviceId[] = ['asterA2', 'brioTab10', 'reedly3', 'novaFold'];
/** assumption stated in the post: each new branch adds this many lines to the core file */
export const LINES_PER_BRANCH = 4;
/** the helper plug-in every device plug-in may lean on; the registry has version 1 installed */
export const HELPER = { name: 'screen-check', installed: 1, wanted: 2 };

export interface Dependency {
  name: string;
  version: number;
}

export interface Plugin {
  name: string;
  handles: DeviceId;
  version: number;
  deps: Dependency[];
}

export interface State {
  /** models whose rules are branches in the core's if/else chain */
  branches: DeviceId[];
  /** the registry: every installed plug-in, by name */
  plugins: Plugin[];
  /** how many times a core file was edited so far */
  coreEdits: number;
  /** lines added to the core so far */
  coreLines: number;
}

export function initialState(): State {
  return {
    branches: [...START_BRANCHES],
    plugins: [],
    coreEdits: 0,
    coreLines: 0,
  };
}

export type Assessment =
  | { ok: true; handledBy: 'core' | 'plugin'; device: DeviceId }
  | { ok: false; reason: 'no-handler'; device: DeviceId };

/** the core asks: who handles this model? A model nobody handles gets an explicit refusal, never a default quote. */
export function assess(state: State, device: DeviceId): Assessment {
  if (state.branches.includes(device)) return { ok: true, handledBy: 'core', device };
  if (state.plugins.some((p) => p.handles === device)) return { ok: true, handledBy: 'plugin', device };
  return { ok: false, reason: 'no-handler', device };
}

export type Change =
  | { ok: true; state: State; /** models whose rules sit in files this change touched */ modelsTouched: number }
  | { ok: false; reason: 'already-handled' | 'duplicate-name' | 'dependency-clash'; detail?: string };

/** The if/else way: add one branch to the core chain. Every model already in the chain shares that file. */
export function addByCoreEdit(state: State, device: DeviceId): Change {
  if (assess(state, device).ok) return { ok: false, reason: 'already-handled' };
  const next: State = {
    ...state,
    branches: [...state.branches, device],
    coreEdits: state.coreEdits + 1,
    coreLines: state.coreLines + LINES_PER_BRANCH,
  };
  return { ok: true, state: next, modelsTouched: next.branches.length };
}

export interface Clash {
  plugin: string;
  needs: Dependency;
  found: number | null;
}

/** dependencies that no installed plug-in satisfies at the exact version, or that are not installed at all */
export function findClashes(installed: Plugin[], candidate: Plugin, helperInstalled: number = HELPER.installed): Clash[] {
  const out: Clash[] = [];
  for (const d of candidate.deps) {
    const found = d.name === HELPER.name ? helperInstalled : installed.find((p) => p.name === d.name)?.version ?? null;
    if (found !== d.version) out.push({ plugin: candidate.name, needs: d, found });
  }
  return out;
}

/** The plug-in way: register one plug-in in the registry. The core is not edited. */
export function registerPlugin(state: State, plugin: Plugin): Change {
  if (assess(state, plugin.handles).ok) return { ok: false, reason: 'already-handled' };
  if (state.plugins.some((p) => p.name === plugin.name)) return { ok: false, reason: 'duplicate-name', detail: plugin.name };
  const clashes = findClashes(state.plugins, plugin);
  if (clashes.length > 0) {
    const c = clashes[0];
    return { ok: false, reason: 'dependency-clash', detail: `${c.plugin} needs ${c.needs.name} ${c.needs.version}, found ${c.found ?? 'nothing'}` };
  }
  return { ok: true, state: { ...state, plugins: [...state.plugins, plugin] }, modelsTouched: 1 };
}

export function pluginFor(device: DeviceId, withClash: boolean): Plugin {
  const d = DEVICES.find((x) => x.id === device)!;
  return {
    name: `assess-${d.id}`,
    handles: device,
    version: 1,
    deps: withClash ? [{ name: HELPER.name, version: HELPER.wanted }] : [],
  };
}

/** how much the core moved so far */
export function coreChurn(state: State): { edits: number; lines: number; modelsSharingTheFile: number } {
  return { edits: state.coreEdits, lines: state.coreLines, modelsSharingTheFile: state.branches.length };
}

/** the if/else way for n new devices, without building state: one branch each */
export function ifElseLines(newDevices: number): number {
  return newDevices * LINES_PER_BRANCH;
}

// ---------- Static figures: commits per month on the core and on the plug-ins ----------

/** a team counts commits to the core files and to the plug-in files for six months */
export const CHURN_SETTLED = { core: [12, 6, 3, 2, 1, 1], plugins: [2, 5, 8, 10, 12, 13] };
export const CHURN_VOLATILE = { core: [12, 13, 11, 14, 12, 13], plugins: [2, 3, 3, 4, 3, 4] };
