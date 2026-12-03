// Models behind the two demos in arch-layered-and-modular-monolith (SwaSliceDemo, SwaSinkholeDemo).
// The post's prose quotes these results (folder counts per change, the 6-of-30 and 25-of-30 logs),
// so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHANGES,
  LAYERS,
  MODULES,
  touchedFolders,
  totalFolders,
  cheaperSlicing,
  sinkholeRatio,
  sinkholeVerdict,
  LOG_ORDERING,
  LOG_LOOKUPS,
  startingMarks,
  canCall,
  skippingCalls,
  skippedLayers,
} from '../components/demos/swa-layered-model.ts';

test('slice: four layers, five modules, four changes', () => {
  assert.equal(LAYERS.length, 4);
  assert.equal(MODULES.length, 5);
  assert.deepEqual(CHANGES.map((c) => c.id), ['loyalty', 'deliveryFee', 'swapScreens', 'swapDatabase']);
  assert.equal(totalFolders('layers'), 4);
  assert.equal(totalFolders('domains'), 5);
});

test('slice: loyalty points touch 4 layers or 1 module', () => {
  assert.equal(touchedFolders('loyalty', 'layers').length, 4);
  assert.deepEqual(touchedFolders('loyalty', 'domains'), ['placeOrder']);
});

test('slice: delivery fee touches 2 layers or 1 module', () => {
  assert.equal(touchedFolders('deliveryFee', 'layers').length, 2);
  assert.deepEqual(touchedFolders('deliveryFee', 'domains'), ['delivery']);
});

test('slice: swapping screens or database touches few layers but every module', () => {
  assert.deepEqual(touchedFolders('swapScreens', 'layers'), ['screens']);
  assert.equal(touchedFolders('swapDatabase', 'layers').length, 2);
  assert.equal(touchedFolders('swapScreens', 'domains').length, 5);
  assert.equal(touchedFolders('swapDatabase', 'domains').length, 5);
});

test('slice: business changes favour domains, technical changes favour layers', () => {
  assert.equal(cheaperSlicing('loyalty'), 'domains');
  assert.equal(cheaperSlicing('deliveryFee'), 'domains');
  assert.equal(cheaperSlicing('swapScreens'), 'layers');
  assert.equal(cheaperSlicing('swapDatabase'), 'layers');
  for (const c of CHANGES) assert.equal(cheaperSlicing(c.id), c.kind === 'business' ? 'domains' : 'layers');
});

test('slice: touched folders are a copy and deterministic', () => {
  const a = touchedFolders('loyalty', 'layers');
  a.pop();
  assert.equal(touchedFolders('loyalty', 'layers').length, 4);
  assert.deepEqual(touchedFolders('swapDatabase', 'domains'), touchedFolders('swapDatabase', 'domains'));
});

test('sinkhole: empty log is 0 and verdict none, no division by zero', () => {
  assert.equal(sinkholeRatio([]), 0);
  assert.equal(sinkholeVerdict([]), 'none');
});

const marks = (passed: number, total = 30) => Array.from({ length: total }, (_, i) => i < passed);

test('sinkhole: 6 of 30 is exactly 0.2 and still fine', () => {
  assert.equal(sinkholeRatio(marks(6)), 0.2);
  assert.equal(sinkholeVerdict(marks(6)), 'fine');
  assert.equal(sinkholeVerdict(marks(7)), 'watch');
});

test('sinkhole: 24 of 30 is exactly 0.8 and already wrong; 23 is only watch', () => {
  assert.equal(sinkholeRatio(marks(24)), 0.8);
  assert.equal(sinkholeVerdict(marks(24)), 'wrong');
  assert.equal(sinkholeVerdict(marks(23)), 'watch');
  assert.equal(sinkholeVerdict(marks(30)), 'wrong');
  assert.equal(sinkholeVerdict(marks(0)), 'fine');
});

test('sinkhole: the two logs have 30 requests with the counts the post quotes', () => {
  assert.equal(LOG_ORDERING.length, 30);
  assert.equal(LOG_LOOKUPS.length, 30);
  assert.equal(startingMarks(LOG_ORDERING).filter(Boolean).length, 6);
  assert.equal(startingMarks(LOG_LOOKUPS).filter(Boolean).length, 25);
  assert.equal(sinkholeVerdict(startingMarks(LOG_ORDERING)), 'fine');
  assert.equal(sinkholeVerdict(startingMarks(LOG_LOOKUPS)), 'wrong');
  assert.deepEqual(startingMarks(LOG_ORDERING), startingMarks(LOG_ORDERING));
  assert.deepEqual(LOG_ORDERING.map((r) => r.id), Array.from({ length: 30 }, (_, i) => i + 1));
});

test('layers: with all closed, only the next layer down can be called', () => {
  assert.equal(canCall('presentation', 'business', []), true);
  assert.equal(canCall('presentation', 'persistence', []), false);
  assert.equal(canCall('business', 'persistence', []), false);
  assert.equal(canCall('business', 'services', []), true);
});

test('layers: opening Services lets Business reach Persistence but not Presentation reach Services', () => {
  assert.equal(canCall('business', 'persistence', ['services']), true);
  assert.equal(canCall('presentation', 'services', ['services']), false);
  assert.equal(canCall('presentation', 'persistence', ['services']), false);
});

test('layers: calls never go up or stay in place', () => {
  assert.equal(canCall('persistence', 'business', ['business', 'services']), false);
  assert.equal(canCall('business', 'business', []), false);
});

test('layers: skipping calls list what opening costs', () => {
  assert.deepEqual(skippingCalls([]), []);
  assert.deepEqual(skippingCalls(['services']), [['business', 'persistence']]);
  assert.deepEqual(skippingCalls(['business']), [['presentation', 'services']]);
  assert.equal(skippingCalls(['business', 'services']).length, 3);
});

test('layers: skipped layers are the open layers that some call really jumps over', () => {
  assert.deepEqual(skippedLayers([]), []);
  assert.deepEqual(skippedLayers(['services']), ['services']);
  assert.deepEqual(skippedLayers(['business']), ['business']);
  assert.deepEqual(skippedLayers(['business', 'services']), ['business', 'services']);
});
