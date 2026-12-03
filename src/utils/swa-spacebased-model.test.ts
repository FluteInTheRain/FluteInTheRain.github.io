// Models behind the three demos in arch-space-based-load-spikes. The post's prose quotes these results
// (400 bids a second through the database, 300 bids behind in the pump, 14.4 collisions an hour), so a
// change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BIDS_PER_SERVER,
  DB_WRITES_PER_SEC,
  dbPathThroughput,
  funnel,
  pumpLag,
  staleSeconds,
  crashLoss,
  collisionsPerHour,
  updatesPerHour,
  placeBid,
  coldStart,
  fmt,
  uid,
} from '../components/demos/swa-spacebased-model.ts';

test('dbPathThroughput: the smaller of the servers and the database', () => {
  assert.equal(dbPathThroughput(2, 100, 400), 200);
  assert.equal(dbPathThroughput(10, 100, 400), 400);
});

test('dbPathThroughput: servers beyond the database limit change nothing', () => {
  assert.equal(dbPathThroughput(20, 100, 400), dbPathThroughput(40, 100, 400));
  assert.equal(dbPathThroughput(5, 100, 400), 400);
});

test('funnel: 1,200 bids a second on 20 servers wait on the database, memory path does not', () => {
  const db = funnel('database', 1200, 20, 60);
  assert.equal(db.served, DB_WRITES_PER_SEC);
  assert.equal(db.waiting, 800 * 60);
  assert.equal(db.limit, 'database');
  assert.equal(db.clearSeconds, 48000 / 400);
  const mem = funnel('memory', 1200, 20, 60);
  assert.equal(mem.served, 1200);
  assert.equal(mem.waiting, 0);
  assert.equal(mem.limit, 'none');
  assert.equal(mem.clearSeconds, 0);
});

test('funnel: with 40 servers the database path is no better than with 20', () => {
  assert.deepEqual(funnel('database', 1200, 40, 60), funnel('database', 1200, 20, 60));
});

test('funnel: few servers are the limit on either path', () => {
  const f = funnel('database', 500, 3, 60);
  assert.equal(f.served, 3 * BIDS_PER_SERVER);
  assert.equal(f.limit, 'servers');
  assert.equal(funnel('memory', 500, 3, 60).limit, 'servers');
  assert.equal(funnel('database', 300, 20, 60).limit, 'none');
});

test('pumpLag: zero when the writer is faster, exact backlog when it is slower', () => {
  assert.equal(pumpLag(80, 100, 60), 0);
  assert.equal(pumpLag(100, 100, 60), 0);
  assert.equal(pumpLag(150, 100, 6), 300);
  assert.equal(pumpLag(150, 100, 60), 3000);
});

test('staleSeconds and crashLoss', () => {
  assert.equal(staleSeconds(3000, 100), 30);
  assert.equal(staleSeconds(0, 100), 0);
  assert.equal(staleSeconds(10, 0), 0);
  assert.equal(crashLoss(3000, false), 3000);
  assert.equal(crashLoss(3000, true), 0);
  assert.equal(crashLoss(0, false), 0);
});

test('collisionsPerHour: the book inputs give about 14.4 an hour', () => {
  assert.ok(Math.abs(collisionsPerHour(5, 20, 50000, 100) - 14.4) < 1e-9);
  assert.equal(updatesPerHour(5, 20), 360000);
});

test('collisionsPerHour: monotone in every input', () => {
  const base = collisionsPerHour(5, 20, 50000, 100);
  assert.ok(collisionsPerHour(6, 20, 50000, 100) > base);
  assert.ok(collisionsPerHour(5, 30, 50000, 100) > base);
  assert.ok(collisionsPerHour(5, 20, 100000, 100) < base);
  assert.ok(collisionsPerHour(5, 20, 50000, 10) < base);
  assert.ok(collisionsPerHour(2, 20, 50000, 100) < base);
});

test('collisionsPerHour: the rest of the book table', () => {
  assert.ok(Math.abs(collisionsPerHour(5, 20, 50000, 1) - 0.144) < 1e-9);
  assert.ok(Math.abs(collisionsPerHour(2, 20, 50000, 100) - 5.76) < 1e-9);
  assert.ok(Math.abs(collisionsPerHour(5, 20, 10000, 100) - 72) < 1e-9);
});

test('collisionsPerHour: inputs that break the formula throw a clear error', () => {
  assert.throws(() => collisionsPerHour(5, 20, 0, 100), /rows/);
  assert.throws(() => collisionsPerHour(5, 20, 50000, 0), /latencyMs/);
  assert.throws(() => collisionsPerHour(0, 20, 50000, 100), /units/);
  assert.throws(() => collisionsPerHour(5, -1, 50000, 100), /updatesPerSec/);
});

test('placeBid: replicated copies swap and disagree, the owner keeps 410 everywhere', () => {
  const bids: [{ unit: 'A'; amount: number }, { unit: 'B'; amount: number }] = [
    { unit: 'A', amount: 410 },
    { unit: 'B', amount: 405 },
  ];
  const rep = placeBid('replicated', bids);
  assert.deepEqual(rep.copies, { A: 405, B: 410 });
  assert.equal(rep.agree, false);
  assert.equal(rep.keepsTopBid, false);
  assert.equal(rep.accepted, 410);
  const own = placeBid('owner', bids);
  assert.deepEqual(own.copies, { A: 410, B: 410 });
  assert.equal(own.agree, true);
  assert.equal(own.keepsTopBid, true);
});

test('coldStart: any live copy feeds the newcomer, none means the reader loads the database', () => {
  assert.equal(coldStart(0), 'fromDatabase');
  assert.equal(coldStart(1), 'fromPeer');
  assert.equal(coldStart(4), 'fromPeer');
});

test('deterministic helpers: same input, same output; ids are unique and have no hyphens', () => {
  assert.equal(fmt(48000, 'en'), '48,000');
  assert.equal(fmt(14.4, 'en', 1), '14.4');
  assert.deepEqual(funnel('database', 900, 12, 30), funnel('database', 900, 12, 30));
  const a = uid('t');
  const b = uid('t');
  assert.notEqual(a, b);
  assert.ok(!a.includes('-'));
});
