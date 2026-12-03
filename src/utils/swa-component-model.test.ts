// Models behind the two demos in arch-component-based-thinking (SwaBucketSortDemo, SwaSplitByNeedsDemo).
// The post's prose quotes these results (the seeded start, the Manager list, the role-statement counts,
// the Bid Capture split), so a change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIONS,
  BUCKETS,
  SEED,
  MANAGER_LIST,
  ROLE_STATEMENTS,
  SPLIT_PRESETS,
  evaluateBuckets,
  hasSmellSuffix,
  roleCheck,
  gaps,
  splitVerdict,
  USERS_MARGIN,
  DROP_MARGIN,
  CHANGE_MARGIN,
  type Assignment,
  type Needs,
} from '../components/demos/swa-component-model.ts';

const needs = (users: number, dropCost: number, changesPerYear: number): Needs => ({ users, dropCost, changesPerYear });

/** the intended answer: every card in the bucket named for its job */
const solved = (): Assignment => {
  const a: Assignment = {};
  for (const c of ACTIONS) a[c.id] = BUCKETS.find((b) => b.job === c.job)!.id;
  return a;
};

test('data: nine actions across three actors, every card has a matching job bucket', () => {
  assert.equal(ACTIONS.length, 9);
  assert.deepEqual([...new Set(ACTIONS.map((c) => c.actor))].sort(), ['auctioneer', 'bidder', 'system']);
  for (const c of ACTIONS) assert.ok(BUCKETS.some((b) => b.job === c.job), c.id);
});

test('sort: seeded start has three cards placed, six orphans, nothing misplaced', () => {
  const r = evaluateBuckets(SEED);
  assert.equal(Object.keys(SEED).length, 3);
  assert.equal(r.orphanIds.length, 6);
  assert.deepEqual(r.misplacedIds, []);
  assert.equal(r.done, false);
});

test('sort: the intended answer is done, with three buckets reused across actors', () => {
  const r = evaluateBuckets(solved());
  assert.equal(r.done, true);
  assert.equal(r.orphanIds.length, 0);
  const reused = r.buckets.filter((b) => b.reused).map((b) => b.id).sort();
  assert.deepEqual(reused, ['auction-session', 'bid-capture', 'bid-feed']);
});

test('sort: place a bid and enter a room bid in one bucket is reuse across two actors', () => {
  const r = evaluateBuckets({ 'place-bid': 'bid-capture', 'enter-room-bid': 'bid-capture' });
  const b = r.buckets.find((x) => x.id === 'bid-capture')!;
  assert.deepEqual(b.actors.sort(), ['auctioneer', 'bidder']);
  assert.equal(b.reused, true);
  assert.equal(b.mixed, false);
});

test('sort: a card in a bucket named for another job is misplaced and the bucket is mixed', () => {
  const r = evaluateBuckets({ 'take-payment': 'live-video', 'watch-video': 'live-video' });
  assert.deepEqual(r.misplacedIds, ['take-payment']);
  assert.equal(r.buckets.find((b) => b.id === 'live-video')!.mixed, true);
  assert.equal(r.done, false);
});

test('sort: the Manager list is vague, never done, and Auction Manager mixes four jobs', () => {
  const r = evaluateBuckets(MANAGER_LIST);
  assert.equal(r.orphanIds.length, 0);
  assert.equal(r.done, false);
  assert.ok(r.buckets.every((b) => b.vague));
  assert.equal(r.buckets.some((b) => b.reused), false, 'vague buckets do not count as reuse');
  const am = r.buckets.find((b) => b.id === 'auction-manager')!;
  assert.equal(am.cardIds.length, 4);
  assert.equal(r.buckets.find((b) => b.id === 'item-manager')!.cardIds.length, 1);
  assert.equal(am.mixed, true);
  const bm = r.buckets.find((b) => b.id === 'bidder-manager')!;
  assert.equal(bm.mixed, true);
});

test('smell suffixes: the six words from the book, only at the end of the name', () => {
  for (const n of ['Order Manager', 'Fee Handler', 'Rules Engine', 'Bid Processor', 'Flow Controller', 'Shift Supervisor']) assert.ok(hasSmellSuffix(n), n);
  for (const n of ['Bid Capture', 'Payment', 'Manager Notes']) assert.equal(hasSmellSuffix(n), false, n);
});

test('role check: counts and, also, in addition, as well as, and commas', () => {
  assert.deepEqual(roleCheck('Starts auctions, takes payment, sends emails and ranks bidders.'), { conjunctions: 1, commas: 2, tooBig: true });
  assert.deepEqual(roleCheck('Opens each auction and moves on to the next item.'), { conjunctions: 1, commas: 0, tooBig: false });
  assert.equal(roleCheck('Charges the winner of an item.').tooBig, false);
  assert.equal(roleCheck('Takes bids. Also tells bidders. In addition it emails.').conjunctions, 2);
  assert.equal(roleCheck('Reads Android and Handy items').conjunctions, 1, 'whole words only');
});

test('role check: only the second of the three demo statements is too big', () => {
  assert.deepEqual(ROLE_STATEMENTS.map((s) => roleCheck(s.en).tooBig), [false, true, false]);
});

test('split: identical needs give "same"', () => {
  const v = splitVerdict(needs(100, 3, 4), needs(100, 3, 4));
  assert.equal(v.kind, 'same');
  assert.deepEqual(v.differing, []);
});

test('split: a 1000x user gap with a high drop cost on the small side gives "split"', () => {
  const v = splitVerdict(needs(1000, 2, 2), needs(1, 5, 2));
  assert.equal(v.kind, 'split');
  assert.deepEqual(v.pullsA, ['users']);
  assert.deepEqual(v.pullsB, ['dropCost']);
});

test('split: a 1000x user gap alone is not enough, build for the bigger side', () => {
  const v = splitVerdict(needs(1000, 2, 2), needs(1, 2, 2));
  assert.equal(v.kind, 'harder-side');
  assert.equal(v.harderSide, 'a');
  assert.deepEqual(v.differing, ['users']);
});

test('split: when one side needs more of everything, one component for that side covers both', () => {
  const v = splitVerdict(needs(1, 5, 12), needs(1000, 5, 1));
  assert.equal(v.kind, 'split', 'users favour B, changes favour A: opposite');
  const w = splitVerdict(needs(1000, 5, 12), needs(1, 1, 1));
  assert.equal(w.kind, 'harder-side');
  assert.equal(w.harderSide, 'a');
  assert.deepEqual(w.differing, ['users', 'dropCost', 'changes']);
});

test('split: margins are inclusive at the edge and quiet just below it', () => {
  assert.equal(gaps(needs(100, 3, 4), needs(1, 3, 4))[0].direction, 1, 'exactly 100x differs');
  assert.equal(gaps(needs(99, 3, 4), needs(1, 3, 4))[0].direction, 0, '99x does not');
  assert.equal(gaps(needs(10, 5, 4), needs(10, 3, 4))[1].direction, 1, 'exactly 2 steps differs');
  assert.equal(gaps(needs(10, 4, 4), needs(10, 3, 4))[1].direction, 0, '1 step does not');
  assert.equal(gaps(needs(10, 3, 4), needs(10, 3, 1))[2].direction, 1, 'exactly 4x differs');
  assert.equal(gaps(needs(10, 3, 3), needs(10, 3, 1))[2].direction, 0, '3x does not');
  assert.equal([USERS_MARGIN, DROP_MARGIN, CHANGE_MARGIN].join(','), '100,2,4');
});

test('split: direction does not depend on which side is A or B, only the labels swap', () => {
  const x = splitVerdict(needs(1000, 2, 2), needs(1, 5, 2));
  const y = splitVerdict(needs(1, 5, 2), needs(1000, 2, 2));
  assert.equal(x.kind, y.kind);
  assert.deepEqual(x.pullsA, y.pullsB);
  assert.deepEqual(x.pullsB, y.pullsA);
});

test('split presets: Bid Capture splits, Bid Feed builds for the bigger side, Bidding rules splits', () => {
  const kinds = Object.fromEntries(SPLIT_PRESETS.map((p) => [p.id, splitVerdict(p.bidders, p.auctioneer).kind]));
  assert.deepEqual(kinds, { 'bid-capture': 'split', 'bid-feed': 'harder-side', rules: 'split' });
});
