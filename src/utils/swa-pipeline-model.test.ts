// Models behind the two demos in arch-pipeline-and-microkernel (SwaPipelineDemo, SwaPluginDemo).
// The post's prose quotes these results (counts per pipe, totals, edit counts), so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TILL,
  START_ROW,
  TRAY,
  FIXED_FIRST,
  FIXED_LAST,
  tillRecords,
  checkRow,
  runPipeline,
  pipeCounts,
  dollars,
  initialState,
  assess,
  addByCoreEdit,
  registerPlugin,
  pluginFor,
  findClashes,
  coreChurn,
  ifElseLines,
  START_BRANCHES,
  INCOMING,
  LINES_PER_BRANCH,
  CHURN_SETTLED,
  CHURN_VOLATILE,
  type ErrorMode,
  type FilterId,
} from '../components/demos/swa-pipeline-model.ts';

const run = (row: FilterId[], poison = false, mode: ErrorMode = 'stop') => runPipeline(row, tillRecords(poison), mode);

test('till: 12 records, 2 voided, 3 under $5 among the others', () => {
  assert.equal(TILL.length, 12);
  assert.equal(TILL.filter((r) => r.voided).length, 2);
  assert.equal(TILL.filter((r) => !r.voided && (r.cents as number) < 500).length, 3);
});

test('starting row: counts on each pipe and the report', () => {
  const r = run(START_ROW);
  assert.equal(r.valid, true);
  assert.deepEqual(pipeCounts(r), [12, 10, 7, 7, 7]);
  assert.equal(r.report?.total, 8190);
  assert.equal(dollars(r.report!.total), '$81.90');
  assert.deepEqual(r.report?.perShop, { 'Harbor St': 3290, 'Market Sq': 3600, 'Station Rd': 1300 });
  assert.equal(r.tally.dropped, 5);
  assert.equal(r.tally.delivered, 7);
});

test('a tester that drops 2 of 12 changes every count downstream', () => {
  const r = run(['dropVoided']);
  assert.deepEqual(pipeCounts(r), [12, 10, 10]);
  const without = run([]);
  assert.deepEqual(pipeCounts(without), [12, 12]);
  assert.notEqual(r.report?.total, without.report?.total);
});

test('order matters: fee before the $5 test keeps orders the other order drops', () => {
  const testThenFee = run(['dropVoided', 'dropSmall', 'addFee']);
  const feeThenTest = run(['dropVoided', 'addFee', 'dropSmall']);
  assert.deepEqual(pipeCounts(testThenFee), [12, 10, 7, 7, 7]);
  assert.deepEqual(pipeCounts(feeThenTest), [12, 10, 10, 10, 10]);
  assert.equal(testThenFee.report?.total, 8190);
  assert.equal(feeThenTest.report?.total, 9930);
});

test('empty input returns zero counts and an empty report, no error', () => {
  const r = runPipeline(START_ROW, [], 'stop');
  assert.equal(r.valid, true);
  assert.deepEqual(pipeCounts(r), [0, 0, 0, 0, 0]);
  assert.equal(r.report?.total, 0);
  assert.equal(r.report?.orders, 0);
  assert.equal(r.halted, null);
});

test('same input twice gives the same output, and the input is not changed', () => {
  const records = tillRecords(false);
  const a = runPipeline(START_ROW, records, 'stop');
  const b = runPipeline(START_ROW, records, 'stop');
  assert.deepEqual(a, b);
  assert.deepEqual(records, tillRecords(false));
});

test('poison record, stop: halts at the first filter that reads the price, with the counts so far', () => {
  const r = run(START_ROW, true, 'stop');
  assert.deepEqual(r.halted, { at: 'dropSmall', recordId: 7 });
  assert.deepEqual(pipeCounts(r), [12, 10, 0]);
  assert.equal(r.report, null);
  assert.equal(r.tally.unprocessed, 10);
});

test('poison record, stop: with only a tester that ignores price, the consumer halts', () => {
  const r = run(['dropVoided'], true, 'stop');
  assert.deepEqual(r.halted, { at: 'writeReport', recordId: 7 });
});

test('poison record, skip: drops only that record and counts it', () => {
  const r = run(START_ROW, true, 'skip');
  assert.equal(r.halted, null);
  assert.deepEqual(pipeCounts(r), [12, 10, 6, 6, 6]);
  assert.equal(r.tally.skipped, 1);
  assert.equal(r.deadLetters.length, 0);
  assert.equal(r.report?.total, 7010);
});

test('poison record, dead letter: keeps it in a separate list', () => {
  const r = run(START_ROW, true, 'deadLetter');
  assert.equal(r.halted, null);
  assert.equal(r.deadLetters.length, 1);
  assert.equal(r.deadLetters[0].id, 7);
  assert.equal(r.tally.deadLettered, 1);
  assert.equal(r.report?.total, 7010);
});

test('no error policy loses a record silently: the tally always adds up to the input', () => {
  const rows: FilterId[][] = [[], START_ROW, ['dropVoided'], ['addFee', 'dropSmall']];
  for (const row of rows) {
    for (const poison of [false, true]) {
      for (const mode of ['stop', 'skip', 'deadLetter'] as ErrorMode[]) {
        const t = run(row, poison, mode).tally;
        assert.equal(t.delivered + t.dropped + t.skipped + t.deadLettered + t.unprocessed, t.total, `${row.join(',')} poison=${poison} ${mode}`);
      }
    }
  }
});

test('back-pipe: a filter that needs the grand total before it exists is reported and never run', () => {
  assert.deepEqual(checkRow(['dropVoided', 'percentOfTotal']), [{ filter: 'percentOfTotal', kind: 'backPipe', needs: 'grandTotal' }]);
  const r = run(['dropVoided', 'percentOfTotal']);
  assert.equal(r.valid, false);
  assert.deepEqual(r.steps, []);
  assert.equal(r.report, null);
  assert.equal(r.tally.unprocessed, 12);
});

test('valid rows: every tray filter except the back-pipe one passes the check, in any order', () => {
  const ok = TRAY.filter((id) => id !== 'percentOfTotal');
  assert.deepEqual(checkRow(ok), []);
  assert.deepEqual(checkRow([...ok].reverse()), []);
  assert.equal(FIXED_FIRST, 'readExport');
  assert.equal(FIXED_LAST, 'writeReport');
});

// ---------- plug-in demo ----------

test('start: three models in the core chain, no plug-ins, nothing edited yet', () => {
  const s = initialState();
  assert.deepEqual(s.branches, START_BRANCHES);
  assert.equal(s.plugins.length, 0);
  assert.deepEqual(coreChurn(s), { edits: 0, lines: 0, modelsSharingTheFile: 3 });
});

test('assess: a new device with no handler gets a clear refusal, not a default', () => {
  const s = initialState();
  assert.deepEqual(assess(s, 'asterA2'), { ok: false, reason: 'no-handler', device: 'asterA2' });
  assert.deepEqual(assess(s, 'asterA1'), { ok: true, handledBy: 'core', device: 'asterA1' });
});

test('core edit way: one branch per device, and every model in the chain shares the file', () => {
  let s = initialState();
  const a = addByCoreEdit(s, 'asterA2');
  assert.equal(a.ok, true);
  if (!a.ok) return;
  s = a.state;
  assert.equal(a.modelsTouched, 4);
  assert.deepEqual(coreChurn(s), { edits: 1, lines: LINES_PER_BRANCH, modelsSharingTheFile: 4 });
  const b = addByCoreEdit(s, 'brioTab10');
  assert.equal(b.ok && b.modelsTouched, 5);
  assert.equal(ifElseLines(INCOMING.length), 16);
  assert.equal(ifElseLines(2), 8);
});

test('plug-in way: the core is not edited and only the new model is touched', () => {
  let s = initialState();
  const r = registerPlugin(s, pluginFor('brioTab10', false));
  assert.equal(r.ok, true);
  if (!r.ok) return;
  s = r.state;
  assert.equal(r.modelsTouched, 1);
  assert.deepEqual(coreChurn(s), { edits: 0, lines: 0, modelsSharingTheFile: 3 });
  assert.deepEqual(assess(s, 'brioTab10'), { ok: true, handledBy: 'plugin', device: 'brioTab10' });
});

test('plug-ins after one core edit leave the edit count at 1', () => {
  const a = addByCoreEdit(initialState(), 'asterA2');
  assert.ok(a.ok);
  if (!a.ok) return;
  const b = registerPlugin(a.state, pluginFor('reedly3', false));
  assert.ok(b.ok);
  if (!b.ok) return;
  assert.equal(coreChurn(b.state).edits, 1);
  assert.equal(b.state.plugins.length, 1);
});

test('dependency clash: a plug-in that needs screen-check 2 while 1 is installed is rejected and reported', () => {
  const p = pluginFor('reedly3', true);
  assert.deepEqual(findClashes([], p), [{ plugin: 'assess-reedly3', needs: { name: 'screen-check', version: 2 }, found: 1 }]);
  const r = registerPlugin(initialState(), p);
  assert.equal(r.ok, false);
  if (r.ok) return;
  assert.equal(r.reason, 'dependency-clash');
  assert.equal(r.detail, 'assess-reedly3 needs screen-check 2, found 1');
});

test('registry: duplicate plug-in names and already-handled models are rejected', () => {
  const first = registerPlugin(initialState(), pluginFor('novaFold', false));
  assert.ok(first.ok);
  if (!first.ok) return;
  const dup = registerPlugin(first.state, { ...pluginFor('reedly3', false), name: 'assess-novaFold' });
  assert.deepEqual(dup, { ok: false, reason: 'duplicate-name', detail: 'assess-novaFold' });
  assert.deepEqual(registerPlugin(first.state, pluginFor('novaFold', false)), { ok: false, reason: 'already-handled' });
  assert.deepEqual(addByCoreEdit(initialState(), 'asterA1'), { ok: false, reason: 'already-handled' });
});

// ---------- figure data ----------

test('churn charts: the settled core quiets down, the volatile one does not', () => {
  assert.equal(CHURN_SETTLED.core.length, 6);
  assert.ok(CHURN_SETTLED.core[5] < CHURN_SETTLED.core[0] / 4);
  assert.ok(CHURN_SETTLED.plugins[5] > CHURN_SETTLED.plugins[0]);
  const avg = (a: number[]) => a.reduce((n, x) => n + x, 0) / a.length;
  assert.ok(avg(CHURN_VOLATILE.core) > avg(CHURN_VOLATILE.plugins));
});
