// Models behind the two demos in arch-service-based (SwaGrainDemo, SwaSchemaDemo). The post's prose quotes
// these results (8 / 4 / 1 features per layout, rollback vs one compensating update, 6 vs 2 services), so a
// change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHANGES,
  FAILURES,
  FEATURES,
  GRAINS,
  AREAS,
  SCHEMA_SERVICES,
  TABLE_CHANGES,
  redeployList,
  collateralFeatures,
  failureOutcome,
  serviceOf,
  serviceCountVerdict,
  affectedServices,
  isLockedArea,
} from '../components/demos/swa-servicebased-model.ts';

test('layouts: every feature lives in exactly one service of every layout', () => {
  assert.equal(FEATURES.length, 8);
  for (const g of GRAINS) {
    const all = g.services.flatMap((s) => s.features).sort();
    assert.deepEqual(all, FEATURES.map((f) => f.id).sort(), g.id);
  }
  assert.deepEqual(GRAINS.map((g) => g.services.length), [1, 3, 6]);
});

test('redeploy: an order-total change redeploys one service in every layout', () => {
  assert.deepEqual(redeployList('orderTotal', 'one'), ['Shop']);
  assert.deepEqual(redeployList('orderTotal', 'three'), ['Ordering']);
  assert.deepEqual(redeployList('orderTotal', 'six'), ['Order']);
});

test('collateral: code that ships again without changing is 7, 3 and 0 for the order-total change', () => {
  assert.equal(collateralFeatures('orderTotal', 'one').length, 7);
  assert.equal(collateralFeatures('orderTotal', 'three').length, 3);
  assert.equal(collateralFeatures('orderTotal', 'six').length, 0);
  assert.ok(collateralFeatures('orderTotal', 'three').includes('pay'));
});

test('redeploy: loyalty points touch two services in the three- and six-service layouts', () => {
  assert.deepEqual(redeployList('points', 'three'), ['Ordering', 'Insights']);
  assert.deepEqual(redeployList('points', 'six'), ['Order', 'Insights']);
  assert.equal(collateralFeatures('points', 'one').length, 6);
  assert.equal(collateralFeatures('points', 'three').length, 4);
  assert.equal(collateralFeatures('points', 'six').length, 1);
});

test('redeploy: the lunch deal is one deploy in three services and three in six', () => {
  assert.deepEqual(redeployList('lunchDeal', 'three'), ['Ordering']);
  assert.deepEqual(redeployList('lunchDeal', 'six'), ['Menu', 'Order', 'Payment']);
});

test('redeploy: unknown ids throw a clear error', () => {
  assert.throws(() => redeployList('nope' as never, 'one'), /unknown change: nope/);
  assert.throws(() => redeployList('points', 'ten' as never), /unknown grain: ten/);
  assert.throws(() => failureOutcome('nope' as never, 'one'), /unknown failure: nope/);
});

test('failure: declined card is a rollback in one program and in three services, a compensation in six', () => {
  assert.deepEqual(failureOutcome('payFails', 'one'), { kind: 'rollback' });
  assert.deepEqual(failureOutcome('payFails', 'three'), { kind: 'rollback' });
  assert.deepEqual(failureOutcome('payFails', 'six'), { kind: 'compensate', count: 1 });
});

test('failure: a kitchen refusal needs 1 compensation in three services and 2 in six', () => {
  assert.deepEqual(failureOutcome('kitchenRefuses', 'one'), { kind: 'rollback' });
  assert.deepEqual(failureOutcome('kitchenRefuses', 'three'), { kind: 'compensate', count: 1 });
  assert.deepEqual(failureOutcome('kitchenRefuses', 'six'), { kind: 'compensate', count: 2 });
});

test('failure: a failure at the first step leaves nothing to undo in any layout', () => {
  for (const g of GRAINS) assert.deepEqual(failureOutcome('menuDown', g.id), { kind: 'nothing' });
});

test('service: serviceOf follows the layout', () => {
  assert.equal(serviceOf('pay', 'one'), 'Shop');
  assert.equal(serviceOf('pay', 'three'), 'Ordering');
  assert.equal(serviceOf('pay', 'six'), 'Payment');
});

test('count verdict: 12 is within, 13 is too many, 0 and negatives are rejected', () => {
  assert.equal(serviceCountVerdict(1), 'within');
  assert.equal(serviceCountVerdict(12), 'within');
  assert.equal(serviceCountVerdict(13), 'too-many');
  assert.throws(() => serviceCountVerdict(0), /at least 1/);
  assert.throws(() => serviceCountVerdict(-3), /at least 1/);
  assert.throws(() => serviceCountVerdict(2.5), /whole number/);
});

test('schema: one shared library redeploys every service for every table change', () => {
  for (const c of TABLE_CHANGES) assert.equal(affectedServices(c.area, 'one').length, SCHEMA_SERVICES.length);
});

test('schema: per-area libraries redeploy only the users of that area', () => {
  assert.deepEqual(affectedServices('billing', 'perArea'), ['Payment', 'Reports']);
  assert.deepEqual(affectedServices('kitchen', 'perArea'), ['Kitchen', 'Menu']);
  assert.equal(affectedServices('customer', 'perArea').length, 3);
  assert.equal(affectedServices('order', 'perArea').length, 4);
});

test('schema: the common area reaches every service in both modes and is locked', () => {
  assert.equal(affectedServices('common', 'perArea').length, 6);
  assert.equal(isLockedArea('common'), true);
  assert.equal(AREAS.filter((a) => isLockedArea(a.id)).length, 1);
});

test('schema: an area nobody uses returns an empty list in per-area mode', () => {
  assert.deepEqual(affectedServices('kitchen', 'perArea', [{ id: 'A', areas: ['common'] }]), []);
});

test('determinism: same input, same output, and the lists are copies', () => {
  assert.deepEqual(redeployList('points', 'six'), redeployList('points', 'six'));
  const a = affectedServices('billing', 'perArea');
  a.pop();
  assert.equal(affectedServices('billing', 'perArea').length, 2);
  assert.equal(CHANGES.length, 5);
  assert.equal(FAILURES.length, 3);
});
