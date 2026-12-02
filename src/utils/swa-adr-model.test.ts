// Models behind the demos in arch-decisions-and-adrs. The post quotes these results (the five areas, day 9,
// ADR 12 replaced by ADR 19), so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AREAS,
  NO_AREAS,
  SAMPLE_DECISIONS,
  isArchitectural,
  compareAreas,
  lastResponsibleDay,
  riskAt,
  costAt,
  adviceForDay,
  lintAdr,
  transition,
  supersede,
  statusLabel,
  EXAMPLE_LOG,
  needsReview,
  type AdrDraft,
  type AdrRecord,
  type CurveParams,
} from '../components/demos/swa-adr-model.ts';

test('isArchitectural: false with no area, true with any one', () => {
  assert.equal(isArchitectural(NO_AREAS), false);
  for (const a of AREAS) assert.equal(isArchitectural({ ...NO_AREAS, [a]: true }), true, a);
  // a technology chosen to serve a quality counts through the characteristics area
  assert.equal(isArchitectural({ ...NO_AREAS, characteristics: true }), true);
});

test('isArchitectural: the eight sample decisions have fixed verdicts', () => {
  const verdicts = Object.fromEntries(SAMPLE_DECISIONS.map((d) => [d.id, isArchitectural(d.areas)]));
  assert.deepEqual(verdicts, {
    screens: true,
    fifo: true,
    label: false,
    video: true,
    gateway: true,
    indent: false,
    review: true,
    datepicker: false,
  });
  assert.equal(SAMPLE_DECISIONS.length, 8);
});

test('compareAreas: lists what was missed and what was ticked too much', () => {
  const fifo = SAMPLE_DECISIONS.find((d) => d.id === 'fifo')!;
  assert.deepEqual(compareAreas(NO_AREAS, fifo.areas), { missed: ['characteristics', 'dependencies', 'interfaces'], extra: [] });
  assert.deepEqual(compareAreas({ ...NO_AREAS, structure: true, dependencies: true }, fifo.areas), {
    missed: ['characteristics', 'interfaces'],
    extra: ['structure'],
  });
  assert.deepEqual(compareAreas(fifo.areas, fifo.areas), { missed: [], extra: [] });
});

const base: CurveParams = { riskStart: 100, riskDropPerDay: 5, costStart: 10, costRisePerDay: 5 };

test('lastResponsibleDay: risk 100 falling 5 a day meets cost 10 rising 5 a day on day 9', () => {
  assert.equal(lastResponsibleDay(base), 9);
  assert.equal(riskAt(base, 9), 55);
  assert.equal(costAt(base, 9), 55);
  // one day earlier the risk is still above the cost
  assert.ok(riskAt(base, 8) > costAt(base, 8));
});

test('lastResponsibleDay: rounds up to a whole day', () => {
  // (100 - 10) / (4 + 5) = 10 exactly; (100 - 10) / (4 + 4) = 11.25 -> 12
  assert.equal(lastResponsibleDay({ ...base, riskDropPerDay: 4 }), 10);
  assert.equal(lastResponsibleDay({ ...base, riskDropPerDay: 4, costRisePerDay: 4 }), 12);
});

test('lastResponsibleDay: 0 when the cost is already at or above the risk', () => {
  assert.equal(lastResponsibleDay({ ...base, costStart: 100 }), 0);
  assert.equal(lastResponsibleDay({ ...base, costStart: 120 }), 0);
});

test('lastResponsibleDay: clear error when the rates cannot make the lines meet', () => {
  assert.throws(() => lastResponsibleDay({ ...base, riskDropPerDay: 0, costRisePerDay: 0 }), /rates/);
  assert.throws(() => lastResponsibleDay({ ...base, riskDropPerDay: -1, costRisePerDay: -2 }), RangeError);
  assert.throws(() => lastResponsibleDay({ ...base, riskDropPerDay: -1 }), RangeError);
  // one rate alone is enough
  assert.equal(lastResponsibleDay({ ...base, riskDropPerDay: 0, costRisePerDay: 10 }), 9);
  assert.equal(lastResponsibleDay({ ...base, riskDropPerDay: 10, costRisePerDay: 0 }), 9);
});

test('lastResponsibleDay: monotone in each input', () => {
  assert.ok(lastResponsibleDay({ ...base, costRisePerDay: 10 }) < lastResponsibleDay(base));
  assert.ok(lastResponsibleDay({ ...base, riskDropPerDay: 10 }) < lastResponsibleDay(base));
  assert.ok(lastResponsibleDay({ ...base, riskStart: 150 }) > lastResponsibleDay(base));
});

test('riskAt never goes below 0', () => {
  assert.equal(riskAt(base, 20), 0);
  assert.equal(riskAt(base, 40), 0);
});

test('adviceForDay: researching before the crossing, decide up to the build start, late after', () => {
  assert.equal(adviceForDay(0, 9, 14), 'researching');
  assert.equal(adviceForDay(8, 9, 14), 'researching');
  assert.equal(adviceForDay(9, 9, 14), 'decide');
  assert.equal(adviceForDay(14, 9, 14), 'decide');
  assert.equal(adviceForDay(15, 9, 14), 'late');
  // the crossing falls after the build start: the build start still makes later days late
  assert.equal(adviceForDay(15, 20, 14), 'late');
  assert.equal(adviceForDay(14, 20, 14), 'researching');
});

const complete: AdrDraft = {
  title: '12. Separate queues for bid streaming and bidder tracking',
  status: 'accepted',
  context: 'Bid Capture must pass every bid to two parts.',
  decision: 'We will use separate queues, because order matters for one part.',
  consequences: [
    { text: 'Each part gets its own backpressure point.', kind: 'good' },
    { text: 'The queues need clustering.', kind: 'bad' },
  ],
  businessReason: 'users',
};

test('lintAdr: a complete record has no issues', () => {
  assert.deepEqual(lintAdr(complete), []);
});

test('lintAdr: missing-section for an empty title, context, decision or consequence list', () => {
  assert.deepEqual(lintAdr({ ...complete, title: '  ' }), ['missing-section']);
  assert.deepEqual(lintAdr({ ...complete, context: '' }), ['missing-section']);
  assert.deepEqual(lintAdr({ ...complete, decision: '' }), ['missing-section']);
  assert.deepEqual(lintAdr({ ...complete, consequences: [] }), ['missing-section']);
  assert.deepEqual(lintAdr({ ...complete, consequences: [{ text: ' ', kind: 'good' }] }), ['missing-section']);
});

test('lintAdr: passive-decision when the decision does not start with "We will"', () => {
  assert.deepEqual(lintAdr({ ...complete, decision: 'I think messaging would be best.' }), ['passive-decision']);
  assert.deepEqual(lintAdr({ ...complete, decision: '  We will use queues.' }), []);
});

test('lintAdr: only-good-consequences', () => {
  assert.deepEqual(lintAdr({ ...complete, consequences: [{ text: 'Fast.', kind: 'good' }] }), ['only-good-consequences']);
  assert.deepEqual(lintAdr({ ...complete, consequences: [{ text: 'Slow.', kind: 'bad' }] }), []);
});

test('lintAdr: no-business-reason and bad-status', () => {
  assert.deepEqual(lintAdr({ ...complete, businessReason: null }), ['no-business-reason']);
  assert.deepEqual(lintAdr({ ...complete, status: 'draft' }), ['bad-status']);
  assert.deepEqual(lintAdr({ ...complete, status: '' }), ['bad-status']);
});

test('lintAdr: issues come in a fixed order', () => {
  const worst: AdrDraft = { title: '', status: 'draft', context: '', decision: '', consequences: [], businessReason: null };
  assert.deepEqual(lintAdr(worst), ['missing-section', 'bad-status', 'no-business-reason']);
  const weak: AdrDraft = { ...complete, status: 'nope', decision: 'Messaging is best.', consequences: [{ text: 'Fast.', kind: 'good' }], businessReason: null };
  assert.deepEqual(lintAdr(weak), ['bad-status', 'passive-decision', 'only-good-consequences', 'no-business-reason']);
});

test('transition: proposed to accepted, accepted to superseded, superseded is final', () => {
  assert.equal(transition('proposed', 'accept'), 'accepted');
  assert.equal(transition('accepted', 'supersede'), 'superseded');
  for (const a of ['propose', 'accept', 'supersede'] as const) assert.throws(() => transition('superseded', a));
});

test('transition: superseding a proposed record throws', () => {
  assert.throws(() => transition('proposed', 'supersede'), /proposed/);
  assert.throws(() => transition('rfc', 'supersede'), /rfc/);
  assert.throws(() => transition('accepted', 'accept'));
});

test('transition: a comment period ends only after its deadline', () => {
  const open = { deadline: '2026-01-09', today: '2026-01-09' };
  assert.throws(() => transition('rfc', 'propose', open), /still open/);
  assert.throws(() => transition('rfc', 'accept', { deadline: '2026-01-09', today: '2026-01-08' }), /still open/);
  assert.throws(() => transition('rfc', 'propose'), /still open/);
  const closed = { deadline: '2026-01-09', today: '2026-01-10' };
  assert.equal(transition('rfc', 'propose', closed), 'proposed');
  assert.equal(transition('rfc', 'accept', closed), 'accepted');
});

test('supersede: ADR 12 is replaced by ADR 19 and both carry the trail', () => {
  const next = supersede(EXAMPLE_LOG, 12, 'Separate queues for each hall');
  const old = next.find((r) => r.id === 12)!;
  const fresh = next.find((r) => r.id === 19)!;
  assert.equal(statusLabel(old), 'Superseded by 19');
  assert.equal(statusLabel(fresh), 'Accepted, supersedes 12');
  assert.equal(next.length, EXAMPLE_LOG.length + 1);
  assert.equal(old.title, EXAMPLE_LOG[0].title, 'the old record stays in the log');
});

test('supersede: does not change its input', () => {
  const before = JSON.parse(JSON.stringify(EXAMPLE_LOG));
  supersede(EXAMPLE_LOG, 12, 'x');
  assert.deepEqual(EXAMPLE_LOG, before);
});

test('supersede: numbers are never reused, even after a record is superseded', () => {
  const one = supersede(EXAMPLE_LOG, 12, 'A');
  const two = supersede(one, 19, 'B');
  assert.deepEqual(two.map((r) => r.id), [12, 14, 18, 19, 20]);
  assert.equal(statusLabel(two.find((r) => r.id === 19)!), 'Superseded by 20');
  // superseding the oldest record still takes the next free number, not the freed one
  const three = supersede(two, 14, 'C');
  assert.equal(Math.max(...three.map((r) => r.id)), 21);
});

test('supersede: throws and leaves the log alone when the old record is not accepted or missing', () => {
  const log: AdrRecord[] = [...EXAMPLE_LOG, { id: 19, title: 'Draft', status: 'proposed' }];
  const copy = JSON.parse(JSON.stringify(log));
  assert.throws(() => supersede(log, 19, 'x'), /proposed/);
  assert.throws(() => supersede(log, 99, 'x'), /no record 99/);
  const done = supersede(log, 12, 'y');
  assert.throws(() => supersede(done, 12, 'z'), /superseded/);
  assert.deepEqual(log, copy);
});

test('statusLabel: the four plain labels', () => {
  assert.equal(statusLabel({ id: 1, title: 't', status: 'proposed' }), 'Proposed');
  assert.equal(statusLabel({ id: 1, title: 't', status: 'accepted' }), 'Accepted');
  assert.equal(statusLabel({ id: 1, title: 't', status: 'rfc' }), 'Request For Comments');
});

test('needsReview: strictly above the cost limit, or either flag', () => {
  const limits = { maxCostUsd: 4000 };
  assert.equal(needsReview(4000, false, false, limits), false);
  assert.equal(needsReview(4001, false, false, limits), true);
  assert.equal(needsReview(0, true, false, limits), true);
  assert.equal(needsReview(0, false, true, limits), true);
  assert.equal(needsReview(0, true, true, limits), true);
});

test('the same input always gives the same output', () => {
  assert.deepEqual(lintAdr(complete), lintAdr(complete));
  assert.equal(lastResponsibleDay(base), lastResponsibleDay(base));
  assert.deepEqual(supersede(EXAMPLE_LOG, 12, 'q'), supersede(EXAMPLE_LOG, 12, 'q'));
});
