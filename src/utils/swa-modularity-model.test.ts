// Models behind the figures and demos in arch-modularity-cohesion-coupling-connascence
// (SwaModularityMetricsDemo, SwaModularityConnascenceDemo and the Swa* figures that import the model).
// The post's prose and its worked-numbers table quote these values, so a change here must be deliberate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MODULES,
  ARROWS,
  DEFAULT_ON,
  couplingCounts,
  instability,
  abstractness,
  distance,
  zoneOf,
  moduleMetrics,
  twoWayPairs,
  STRENGTH,
  strengthRank,
  isDynamic,
  connascenceVerdict,
  labelSlots,
} from '../components/demos/swa-modularity-model.ts';

const on = (ids: string[]) => ARROWS.filter((a) => ids.includes(a.id));
const row = (rows: ReturnType<typeof moduleMetrics>, m: string) => rows.find((r) => r.module === m)!;

test('kata: five modules and the default arrows', () => {
  assert.deepEqual(MODULES.map((m) => m.id), ['orders', 'promotions', 'payment', 'delivery', 'menu']);
  assert.deepEqual(DEFAULT_ON, ['orders-menu', 'orders-promotions', 'promotions-menu', 'orders-payment', 'delivery-payment', 'delivery-orders']);
});

test('coupling: Ca counts incoming arrows, Ce counts outgoing ones', () => {
  const c = couplingCounts(on(DEFAULT_ON));
  assert.deepEqual(c.orders, { ca: 1, ce: 3 });
  assert.deepEqual(c.promotions, { ca: 1, ce: 1 });
  assert.deepEqual(c.payment, { ca: 2, ce: 0 });
  assert.deepEqual(c.delivery, { ca: 0, ce: 2 });
  assert.deepEqual(c.menu, { ca: 2, ce: 0 });
});

test('instability: I = Ce / (Ce + Ca), and no arrows at all gives null', () => {
  assert.equal(instability(1, 3), 0.75);
  assert.equal(instability(2, 0), 0);
  assert.equal(instability(0, 2), 1);
  assert.equal(instability(0, 0), null);
});

test('abstractness: abstract / (abstract + concrete), 0 for an empty module', () => {
  assert.equal(abstractness(1, 4), 0.2);
  assert.equal(abstractness(0, 6), 0);
  assert.equal(abstractness(0, 0), 0);
});

test('distance: D = |A + I - 1|', () => {
  assert.equal(distance(0, 1), 0);
  assert.equal(distance(0, 0), 1);
  assert.equal(distance(1, 1), 1);
  assert.ok(Math.abs(distance(0.2, 0) - 0.8) < 1e-9);
});

test('zones: far below the line is pain, far above is uselessness, near it is balanced', () => {
  assert.equal(zoneOf(0, 0), 'pain');
  assert.equal(zoneOf(0.2, 0), 'pain');
  assert.equal(zoneOf(1, 1), 'useless');
  assert.equal(zoneOf(0, 1), 'balanced');
  assert.equal(zoneOf(0.25, 0.5), 'balanced');
  assert.equal(zoneOf(0, 0.5), 'balanced'); // D = 0.5 is the edge, still counted as near
});

test('metrics: the default kata map gives the numbers the post quotes', () => {
  const rows = moduleMetrics(on(DEFAULT_ON), false);
  assert.deepEqual(
    rows.map((r) => [r.module, r.ca, r.ce, r.i, r.a, Number(r.d!.toFixed(2)), r.zone]),
    [
      ['orders', 1, 3, 0.75, 0, 0.25, 'balanced'],
      ['promotions', 1, 1, 0.5, 0, 0.5, 'balanced'],
      ['payment', 2, 0, 0, 0.2, 0.8, 'pain'],
      ['delivery', 0, 2, 1, 0, 0, 'balanced'],
      ['menu', 2, 0, 0, 0, 1, 'pain'],
    ],
  );
});

test('metrics: a DiscountPolicy interface makes Promotions more abstract and moves it toward the line', () => {
  const before = row(moduleMetrics(on(DEFAULT_ON), false), 'promotions');
  const after = row(moduleMetrics(on(DEFAULT_ON), true), 'promotions');
  assert.equal(before.a, 0);
  assert.equal(after.a, 0.25);
  assert.equal(after.d, 0.25);
  assert.ok(after.d! < before.d!);
  // the interface changes no other module
  assert.equal(row(moduleMetrics(on(DEFAULT_ON), true), 'orders').a, 0);
});

test('metrics: a module with no arrows has no I, no D and no zone', () => {
  const rows = moduleMetrics([], false);
  for (const r of rows) {
    assert.equal(r.i, null);
    assert.equal(r.d, null);
    assert.equal(r.zone, null);
  }
});

test('metrics: flipping Orders -> Promotions to Promotions -> Orders changes both modules', () => {
  const ids = DEFAULT_ON.filter((id) => id !== 'orders-promotions').concat('promotions-orders');
  const rows = moduleMetrics(on(ids), false);
  assert.deepEqual([row(rows, 'orders').ca, row(rows, 'orders').ce], [2, 2]);
  assert.equal(row(rows, 'orders').i, 0.5);
  assert.deepEqual([row(rows, 'promotions').ca, row(rows, 'promotions').ce], [0, 2]);
  assert.equal(row(rows, 'promotions').i, 1);
});

test('two-way pairs: both directions on is flagged, one direction is not', () => {
  assert.deepEqual(twoWayPairs(on(DEFAULT_ON)), []);
  assert.deepEqual(twoWayPairs(on([...DEFAULT_ON, 'promotions-orders'])), [['orders', 'promotions']]);
});

test('connascence: strength runs from Name (weakest) to Identity (strongest), static before dynamic', () => {
  assert.deepEqual(STRENGTH, ['name', 'type', 'meaning', 'position', 'algorithm', 'execution', 'timing', 'values', 'identity']);
  assert.ok(strengthRank('name') < strengthRank('meaning'));
  assert.ok(strengthRank('algorithm') < strengthRank('execution'));
  assert.equal(isDynamic('position'), false);
  assert.equal(isDynamic('timing'), true);
});

test('connascence verdict: Name and Type are fine anywhere', () => {
  for (const loc of ['same', 'across'] as const) {
    assert.equal(connascenceVerdict('name', loc), 'fine');
    assert.equal(connascenceVerdict('type', loc), 'fine');
  }
});

test('connascence verdict: stronger forms are tolerable inside one module and a fix-first item across modules', () => {
  assert.equal(connascenceVerdict('meaning', 'same'), 'fine');
  assert.equal(connascenceVerdict('position', 'same'), 'fine');
  assert.equal(connascenceVerdict('meaning', 'across'), 'fix-first');
  assert.equal(connascenceVerdict('algorithm', 'across'), 'fix-first');
});

test('connascence verdict: dynamic forms need watching even inside one module', () => {
  assert.equal(connascenceVerdict('execution', 'same'), 'watch');
  assert.equal(connascenceVerdict('execution', 'across'), 'fix-first');
});

test('metrics: adding Promotions -> Orders on the default map turns no new number red', () => {
  const before = moduleMetrics(on(DEFAULT_ON), false);
  const after = moduleMetrics(on([...DEFAULT_ON, 'promotions-orders']), false);
  for (const m of ['orders', 'promotions']) {
    assert.equal(row(after, m).zone, 'balanced', m);
    assert.equal(row(after, m).zone, row(before, m).zone, m);
  }
});

test('labelSlots: dots that sit close together get different label slots; far apart ones all get slot 0', () => {
  const near = labelSlots([
    { id: 'orders', i: 0.6, a: 0 },
    { id: 'promotions', i: 0.67, a: 0 },
  ]);
  assert.notEqual(near.orders, near.promotions);
  const same = labelSlots([
    { id: 'orders', i: 1, a: 0 },
    { id: 'delivery', i: 1, a: 0 },
  ]);
  assert.notEqual(same.orders, same.delivery);
  const far = labelSlots([
    { id: 'orders', i: 0.1, a: 0 },
    { id: 'menu', i: 0.9, a: 0 },
  ]);
  assert.deepEqual(far, { orders: 0, menu: 0 });
});
