// Models behind the two demos in arch-big-picture (SwaPaymentTradeoffDemo, SwaSpectrumDemo).
// The post's prose quotes these numbers, so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulate, SERVICE_S, spectrumFeedback, countClose } from '../components/demos/swa-demo-model.ts';

const okCount = (rows: { ok: boolean }[]) => rows.filter((r) => r.ok).length;

test('payment: Payment takes 0.5 s per call', () => {
  assert.equal(SERVICE_S, 0.5);
});

test('payment sync: Payment serves exactly timeout / 0.5 calls before Auction gives up', () => {
  assert.equal(okCount(simulate(10, 'sync', 0.5)), 1);
  assert.equal(okCount(simulate(10, 'sync', 1)), 2);
  assert.equal(okCount(simulate(10, 'sync', 2)), 4);
  for (const r of simulate(10, 'sync', 1).filter((x) => !x.ok)) {
    assert.equal(r.start, 1);
    assert.equal(r.end, 1);
  }
});

test('payment sync: nothing fails while the burst fits inside the wait', () => {
  assert.equal(okCount(simulate(2, 'sync', 1)), 2);
  assert.equal(simulate(3, 'sync', 1).filter((r) => !r.ok).length, 1);
});

test('payment sync: served calls run back to back from t = 0, failures only after them', () => {
  const rows = simulate(10, 'sync', 2);
  rows.filter((r) => r.ok).forEach((r, i) => {
    assert.equal(r.start, i * SERVICE_S);
    assert.equal(r.end, r.start + SERVICE_S);
  });
  const firstFail = rows.findIndex((r) => !r.ok);
  assert.ok(rows.slice(firstFail).every((r) => !r.ok));
});

test('payment async: no call fails and the last payment ends at n * 0.5 s, whatever the wait', () => {
  for (const timeout of [0.5, 1, 2]) {
    const rows = simulate(20, 'async', timeout);
    assert.equal(okCount(rows), 20);
    assert.equal(rows[rows.length - 1].end, 10);
  }
  assert.equal(simulate(40, 'async', 1).at(-1)!.end, 20);
});

test('payment: a single auction never fails', () => {
  for (const timeout of [0.5, 1, 2]) assert.equal(okCount(simulate(1, 'sync', timeout)), 1);
});

test('spectrum: within one step of the answer counts as close', () => {
  assert.equal(spectrumFeedback(3, 3), 'close');
  assert.equal(spectrumFeedback(2, 3), 'close');
  assert.equal(spectrumFeedback(4, 3), 'close');
});

test('spectrum: too far toward architecture points back toward design, and the reverse', () => {
  assert.equal(spectrumFeedback(4, 0), 'toward-design');
  assert.equal(spectrumFeedback(0, 4), 'toward-architecture');
  assert.equal(spectrumFeedback(1, 3), 'toward-architecture');
});

test('spectrum: the score counts first picks only, so re-picking the shown answer does not raise it', () => {
  const answers = [0, 4, 2];
  assert.equal(countClose([4, 4, null], answers), 1);
  assert.equal(countClose([null, null, null], answers), 0);
  assert.equal(countClose([0, 3, 2], answers), 3);
});
