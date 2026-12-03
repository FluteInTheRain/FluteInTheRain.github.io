// Models behind the two demos in arch-characteristics-defining-and-finding
// (SwaCharacteristicsThreeTestsDemo, SwaCharacteristicsTopThreeDemo). The post's prose describes
// these rules, so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  classify,
  CARDS,
  cardMismatches,
  CANDIDATES,
  MAX_SLOTS,
  MAX_TOP,
  addCandidate,
  removeCandidate,
  toggleTop,
  tensionsAmong,
  TENSIONS,
  effort,
  dropFirstHints,
  emptyBoard,
} from '../components/demos/swa-characteristics-model.ts';

const yes = { capability: true, structural: true, critical: true };

test('three tests: all three yes puts the candidate in the architecture', () => {
  assert.deepEqual(classify(yes), { bin: 'architecture', reason: 'structural' });
});

test('three tests: a capability that coding habits can cover is design', () => {
  assert.deepEqual(classify({ ...yes, structural: false }), { bin: 'design', reason: 'coding-hygiene' });
});

test('three tests: a feature is not a characteristic, whatever the other answers', () => {
  assert.deepEqual(classify({ ...yes, capability: false }), { bin: 'leave-out', reason: 'feature' });
  assert.deepEqual(classify({ capability: false, structural: false, critical: false }), { bin: 'leave-out', reason: 'feature' });
});

test('three tests: a capability the system can succeed without is left out', () => {
  assert.deepEqual(classify({ ...yes, critical: false }), { bin: 'leave-out', reason: 'not-critical' });
  assert.deepEqual(classify({ capability: true, structural: false, critical: false }), { bin: 'leave-out', reason: 'not-critical' });
});

test('three tests: every card has a reading that lands in the bin it claims', () => {
  assert.ok(CARDS.length >= 7);
  for (const c of CARDS) assert.equal(classify(c.reading).bin, c.bin, c.id);
});

test('three tests: cards cover all three bins and include cards from outside the kata', () => {
  const bins = new Set(CARDS.map((c) => c.bin));
  assert.deepEqual([...bins].sort(), ['architecture', 'design', 'leave-out']);
  assert.ok(CARDS.filter((c) => !c.kata).length >= 2);
});

test('three tests: mismatches name the questions the reader answered differently', () => {
  const card = CARDS.find((c) => c.id === 'payment-security')!;
  assert.deepEqual(cardMismatches(card, card.reading), []);
  const flipped = { ...card.reading, structural: !card.reading.structural };
  assert.deepEqual(cardMismatches(card, flipped), ['structural']);
});

test('top three: slots fill in order, and an eighth pick goes to others considered', () => {
  let b = emptyBoard();
  const ids = CANDIDATES.map((c) => c.id);
  assert.ok(ids.length > MAX_SLOTS);
  for (const id of ids.slice(0, MAX_SLOTS + 1)) b = addCandidate(b, id);
  assert.equal(MAX_SLOTS, 7);
  assert.deepEqual(b.slots, ids.slice(0, 7));
  assert.deepEqual(b.others, [ids[7]]);
});

test('top three: adding a candidate twice changes nothing', () => {
  const once = addCandidate(emptyBoard(), 'scalability');
  assert.deepEqual(addCandidate(once, 'scalability'), once);
});

test('top three: removing a slot frees it and drops its tick', () => {
  let b = addCandidate(addCandidate(emptyBoard(), 'scalability'), 'elasticity');
  b = toggleTop(b, 'scalability');
  b = removeCandidate(b, 'scalability');
  assert.deepEqual(b.slots, ['elasticity']);
  assert.deepEqual(b.top, []);
});

test('top three: at most three ticks, only on slotted candidates, and a tick toggles off', () => {
  assert.equal(MAX_TOP, 3);
  let b = emptyBoard();
  for (const id of ['scalability', 'elasticity', 'availability', 'performance']) b = addCandidate(b, id);
  for (const id of ['scalability', 'elasticity', 'availability', 'performance']) b = toggleTop(b, id);
  assert.deepEqual(b.top, ['scalability', 'elasticity', 'availability']);
  b = toggleTop(b, 'elasticity');
  assert.deepEqual(b.top, ['scalability', 'availability']);
  assert.deepEqual(toggleTop(b, 'security').top, b.top);
});

test('three tests: a question that cannot change the result is not flagged', () => {
  const pickup = CARDS.find((c) => c.id === 'order-pickup')!;
  assert.deepEqual(cardMismatches(pickup, { capability: false, structural: true, critical: true }), []);
  const zd = CARDS.find((c) => c.id === 'internal-zero-downtime')!;
  assert.deepEqual(cardMismatches(zd, { capability: true, structural: false, critical: false }), []);
  // a different bin still names the decisive question only
  assert.deepEqual(cardMismatches(pickup, { capability: true, structural: true, critical: true }), ['capability']);
});

test('three tests: kata cards the brief never wrote say so', () => {
  const e = CARDS.find((c) => c.id === 'elasticity')!;
  assert.match(e.text.en, /unwritten/);
});

test('top three: removing a slot promotes the oldest other into it', () => {
  let b = emptyBoard();
  const ids = CANDIDATES.map((c) => c.id);
  for (const id of ids.slice(0, 9)) b = addCandidate(b, id);
  assert.deepEqual(b.others, [ids[7], ids[8]]);
  b = removeCandidate(b, ids[0]);
  assert.equal(b.slots.length, MAX_SLOTS);
  assert.ok(b.slots.includes(ids[7]));
  assert.deepEqual(b.others, [ids[8]]);
  // removing an "other" leaves the slots alone
  const c = removeCandidate(b, ids[8]);
  assert.deepEqual(c.slots, b.slots);
  assert.deepEqual(c.others, []);
});

test('top three: tensions appear only when both sides are slotted', () => {
  let b = addCandidate(emptyBoard(), 'security');
  assert.equal(tensionsAmong(b.slots).length, 0);
  b = addCandidate(b, 'performance');
  const t = tensionsAmong(b.slots);
  assert.equal(t.length, 1);
  assert.deepEqual([...t[0].pair].sort(), ['performance', 'security']);
});

test('top three: effort is one per slot plus one per tension', () => {
  let b = emptyBoard();
  assert.equal(effort(b.slots), 0);
  b = addCandidate(addCandidate(b, 'security'), 'performance');
  assert.equal(effort(b.slots), 3);
  b = addCandidate(b, 'i18n');
  assert.equal(effort(b.slots), 4);
});

test('top three: the drop-first hint names customizability and performance when slotted', () => {
  assert.deepEqual(dropFirstHints(['scalability']), []);
  assert.deepEqual(dropFirstHints(['performance', 'scalability', 'customizability']).sort(), ['customizability', 'performance']);
});

test('top three: every tension refers to real candidates', () => {
  const ids = new Set(CANDIDATES.map((c) => c.id));
  assert.ok(TENSIONS.length > 0);
  for (const t of TENSIONS) for (const id of t.pair) assert.ok(ids.has(id), id);
});
