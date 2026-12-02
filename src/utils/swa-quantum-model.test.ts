// Models behind the two demos in arch-quantum-scope (SwaQuantumWiringDemo, SwaQuantumSyncChainDemo).
// The post's prose quotes these results (preset quantum counts, the 30 x 99.99% chain), so a change
// here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PARTS,
  LINKS,
  PRESETS,
  quanta,
  conflictsIn,
  crossingSyncLinks,
  chainUptime,
  downtimeMinutesPerMonth,
  chainVerdictKind,
  type LinkId,
} from '../components/demos/swa-quantum-model.ts';

const on = (ids: LinkId[]) => new Set<LinkId>(ids);
const names = (groups: string[][]) => groups.map((g) => g.join('+'));

test('wiring: six Going Green parts, each link has a kind', () => {
  assert.deepEqual(
    PARTS.map((p) => p.id),
    ['quote', 'status', 'receiving', 'assessment', 'accounting', 'reporting'],
  );
  for (const l of LINKS) assert.ok(['db', 'lib', 'sync', 'queue'].includes(l.kind));
});

test('wiring: with no links on, every part is its own quantum', () => {
  assert.equal(quanta(on([])).length, 6);
});

test('wiring: a shared database or a shared library merges two parts into one quantum', () => {
  const db = LINKS.find((l) => l.kind === 'db')!;
  const lib = LINKS.find((l) => l.kind === 'lib')!;
  for (const l of [db, lib]) {
    const groups = quanta(on([l.id]));
    assert.equal(groups.length, 5);
    assert.ok(groups.some((g) => g.includes(l.a) && g.includes(l.b)));
  }
});

test('wiring: a sync call or a queue does not merge quanta (static coupling only)', () => {
  const dyn = LINKS.filter((l) => l.kind === 'sync' || l.kind === 'queue').map((l) => l.id);
  assert.ok(dyn.length >= 2);
  assert.equal(quanta(on(dyn)).length, 6);
});

test('wiring: merging is transitive (A shares with B, B shares with C => one quantum)', () => {
  const groups = quanta(on(['recv-acct-db', 'acct-report-db']));
  assert.ok(groups.some((g) => g.length === 3 && g.includes('receiving') && g.includes('reporting')));
});

test('wiring presets: one database = 1 quantum, three clusters = 3, internal database shared = 2', () => {
  assert.equal(quanta(on(PRESETS.oneDb)).length, 1);
  assert.deepEqual(names(quanta(on(PRESETS.threeClusters))), [
    'quote+status',
    'receiving+accounting+reporting',
    'assessment',
  ]);
  assert.deepEqual(names(quanta(on(PRESETS.internalShared))), [
    'quote+status',
    'receiving+assessment+accounting+reporting',
  ]);
});

test('wiring conflicts: deploy-often next to every-change-audited is flagged', () => {
  assert.deepEqual(conflictsIn(['assessment', 'accounting']), ['deploy-vs-audit']);
  assert.deepEqual(conflictsIn(['assessment']), []);
});

test('wiring conflicts: crowd-scale parts next to steady parts are flagged', () => {
  assert.deepEqual(conflictsIn(['quote', 'reporting']), ['scale-mismatch']);
  assert.deepEqual(conflictsIn(['quote', 'status']), []);
});

test('wiring conflicts: one big quantum has both conflicts; the three clusters have none', () => {
  assert.deepEqual(conflictsIn(PARTS.map((p) => p.id)), ['deploy-vs-audit', 'scale-mismatch']);
  for (const g of quanta(on(PRESETS.threeClusters))) assert.deepEqual(conflictsIn(g), []);
});

test('wiring: a sync call between two different quanta is reported; inside one quantum it is not', () => {
  const sync = LINKS.find((l) => l.kind === 'sync')!;
  assert.deepEqual(
    crossingSyncLinks(on([sync.id])).map((l) => l.id),
    [sync.id],
  );
  assert.deepEqual(crossingSyncLinks(on([...PRESETS.oneDb, sync.id])), []);
});

test('chain: uptime is the product of the calls that wait for an answer', () => {
  assert.equal(chainUptime([]), 1);
  assert.ok(Math.abs(chainUptime([{ uptime: 0.999, mode: 'wait' }, { uptime: 0.999, mode: 'wait' }]) - 0.998001) < 1e-12);
});

test('chain: a cached or queued call drops out of the product', () => {
  const u = chainUptime([
    { uptime: 0.99, mode: 'cached' },
    { uptime: 0.999, mode: 'wait' },
  ]);
  assert.ok(Math.abs(u - 0.999) < 1e-12);
});

test("chain: Hystrix's example, 30 calls at 99.99% each, gives about 99.7% and 2+ hours a month", () => {
  const u = chainUptime(Array.from({ length: 30 }, () => ({ uptime: 0.9999, mode: 'wait' as const })));
  assert.ok(Math.abs(u - 0.997) < 0.0001);
  const min = downtimeMinutesPerMonth(u);
  assert.ok(min > 120 && min < 135, `got ${min}`);
});

test('chain: downtime uses a 30-day month (43,200 minutes)', () => {
  assert.equal(downtimeMinutesPerMonth(1), 0);
  assert.ok(Math.abs(downtimeMinutesPerMonth(0.999) - 43.2) < 1e-9);
});

test('chain verdict: "downtimes add up" only holds once two or more calls wait', () => {
  assert.equal(chainVerdictKind(0), 'none');
  assert.equal(chainVerdictKind(1), 'single');
  assert.equal(chainVerdictKind(2), 'sum');
  assert.equal(chainVerdictKind(30), 'sum');
});
