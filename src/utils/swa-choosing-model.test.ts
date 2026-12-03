// Models behind the demos and figures in arch-choosing-a-style-and-patterns. The post's prose quotes these
// results (the recommendations of the two katas, the 40-payment queue, the CQRS cases), so a change here
// must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STYLES,
  DEMANDS,
  GIVES_UP,
  GIVES_UP_TEXT,
  STYLE_NAME,
  PRESETS,
  rank,
  recommend,
  findConflicts,
  warnings,
  allowed,
  lastWaitSeconds,
  needsQueue,
  queueSeries,
  skew,
  cqrsAdvice,
  type Answers,
  type Demand,
} from '../components/demos/swa-choosing-model.ts';

const ans = (quanta: Answers['quanta'], data: Answers['data'], comm: Answers['comm'], demands: Demand[]): Answers => ({ quanta, data, comm, demands });

test('one quantum, cost and simplicity: a modular monolith, layered as runner-up', () => {
  const r = recommend(ans('one', 'shared', 'sync', ['cheap']));
  assert.equal(r.style, 'modular-monolith');
  assert.equal(r.runnerUp, 'layered');
});

test('one quantum, cost and customizability: microkernel', () => {
  const r = recommend(ans('one', 'shared', 'sync', ['cheap', 'custom']));
  assert.equal(r.style, 'microkernel');
  assert.equal(r.runnerUp, 'modular-monolith');
});

test('one quantum, shared database, several teams: service-based', () => {
  assert.equal(recommend(ans('one', 'shared', 'sync', ['teams'])).style, 'service-based');
});

test('many quanta, different needs per part: microservices, with event-driven as runner-up', () => {
  const r = recommend(ans('many', 'per-service', 'async', ['bursts', 'varied', 'faults']));
  assert.equal(r.style, 'microservices');
  assert.equal(r.runnerUp, 'event-driven');
});

test('many quanta, bursts of traffic: space-based', () => {
  assert.equal(recommend(ans('many', 'shared', 'sync', ['bursts'])).style, 'space-based');
});

test('many quanta, reacting to events: event-driven', () => {
  assert.equal(recommend(ans('many', 'per-service', 'async', ['events'])).style, 'event-driven');
});

test('the two katas of the post land where the post says', () => {
  assert.equal(recommend(PRESETS.sandwiches.answers).style, 'microkernel');
  assert.equal(recommend(PRESETS.auction.answers).style, 'microservices');
  assert.deepEqual(recommend(PRESETS.auction.answers).warnings, []);
});

test('fork 1 limits the candidates', () => {
  assert.deepEqual(allowed('one'), ['modular-monolith', 'layered', 'microkernel', 'service-based']);
  assert.deepEqual(allowed('many'), ['service-based', 'event-driven', 'space-based', 'microservices']);
  for (const d of DEMANDS) {
    assert.ok(allowed('one').includes(recommend(ans('one', 'shared', 'sync', [d])).style));
    assert.ok(allowed('many').includes(recommend(ans('many', 'per-service', 'sync', [d])).style));
  }
});

test('rank is a pure function with an exact order', () => {
  const a = ans('one', 'shared', 'sync', ['cheap', 'custom']);
  assert.deepEqual(rank(a).map((r) => `${r.style}:${r.score}`), ['microkernel:4', 'modular-monolith:3', 'layered:2', 'service-based:1']);
  const b = ans('many', 'per-service', 'async', ['events', 'faults']);
  assert.deepEqual(rank(b).map((r) => `${r.style}:${r.score}`), ['event-driven:5', 'microservices:4', 'space-based:3', 'service-based:0']);
  assert.deepEqual(rank(a), rank({ ...a, demands: [...a.demands] }));
  assert.deepEqual(recommend(b), recommend({ ...b }));
});

test('ties go to the cheaper style, then to the listing order', () => {
  const r = rank(ans('one', 'shared', 'sync', ['cheap']));
  assert.deepEqual(r.map((x) => x.style), ['modular-monolith', 'layered', 'microkernel', 'service-based']);
  assert.equal(r[0].score, r[2].score);
});

test('every style gives up at least one thing, with text in both languages', () => {
  for (const s of STYLES) {
    assert.ok(GIVES_UP[s].length >= 1, s);
    assert.ok(STYLE_NAME[s].en && STYLE_NAME[s].vi);
    for (const g of GIVES_UP[s]) assert.ok(GIVES_UP_TEXT[g].en && GIVES_UP_TEXT[g].vi, g);
  }
});

test('every input combination gives a style that fits fork 1 and gives up something', () => {
  let n = 0;
  for (const quanta of ['one', 'many'] as const)
    for (const data of ['shared', 'per-service'] as const)
      for (const comm of ['sync', 'async'] as const)
        for (let mask = 0; mask < 1 << DEMANDS.length; mask++) {
          const demands = DEMANDS.filter((_, i) => mask & (1 << i));
          const r = recommend({ quanta, data, comm, demands });
          assert.ok(allowed(quanta).includes(r.style));
          assert.notEqual(r.style, r.runnerUp);
          assert.ok(r.gives_up.length >= 1);
          n++;
        }
  assert.equal(n, 2 * 2 * 2 * 128);
});

test('no demand ticked: cheapest style that fits fork 1, and a warning', () => {
  const one = recommend(ans('one', 'shared', 'sync', []));
  assert.equal(one.style, 'modular-monolith');
  assert.deepEqual(one.warnings, ['no-demands']);
  const many = recommend(ans('many', 'per-service', 'async', []));
  assert.equal(many.style, 'service-based');
  assert.deepEqual(many.why, []);
});

test('lowest cost together with bursts, uptime or variety is flagged as a conflict naming the pair', () => {
  assert.deepEqual(findConflicts(['cheap', 'bursts']), [{ a: 'cheap', b: 'bursts' }]);
  assert.deepEqual(recommend(ans('many', 'per-service', 'sync', ['cheap', 'bursts'])).conflict, { a: 'cheap', b: 'bursts' });
  assert.deepEqual(findConflicts(['cheap', 'custom']), []);
  assert.equal(recommend(ans('one', 'shared', 'sync', ['cheap', 'custom'])).conflict, null);
});

test('many quanta over a shared database warns that the quanta merge', () => {
  assert.deepEqual(warnings(ans('many', 'shared', 'sync', ['teams'])), ['shared-merges-quanta']);
  assert.deepEqual(warnings(ans('many', 'per-service', 'sync', ['teams'])), []);
});

test('one quantum with demands that differ per part warns that the answers disagree', () => {
  assert.deepEqual(warnings(ans('one', 'shared', 'sync', ['varied'])), ['one-set-but-varied']);
  assert.deepEqual(warnings(ans('one', 'shared', 'sync', ['bursts'])), ['one-set-but-bursts']);
});

test('queue: 40 payments at half a second each against a 5 second timeout', () => {
  assert.equal(lastWaitSeconds(40, 0.5), 20);
  assert.equal(needsQueue(40, 0.5, 5), true);
  assert.equal(needsQueue(5, 0.5, 5), false);
  assert.equal(needsQueue(10, 0.5, 5), false);
  assert.equal(needsQueue(11, 0.5, 5), true);
});

test('queue series: 40 payments over 10 seconds peak at 20 waiting and are gone after 20 seconds', () => {
  const s = queueSeries(40, 10, 0.5);
  const peak = Math.max(...s.map((p) => p.waiting));
  assert.equal(peak, 20);
  assert.equal(s.find((p) => p.waiting === peak)?.t, 10);
  assert.equal(s.find((p) => p.t === 20)?.waiting, 0);
  assert.equal(s.find((p) => p.t === 0)?.waiting, 0);
  assert.ok(s.every((p) => p.waiting >= 0));
});

test('queue series: a step fast enough to keep up never builds a line', () => {
  assert.equal(Math.max(...queueSeries(5, 10, 0.5).map((p) => p.waiting)), 0);
});

test('cqrs: close volumes keep one store', () => {
  assert.equal(skew(100, 40), 2.5);
  assert.deepEqual(cqrsAdvice(100, 40, 2), { verdict: 'single', reason: 'balanced', skew: 2.5 });
  assert.equal(cqrsAdvice(400, 100, 2).verdict, 'single');
  assert.equal(cqrsAdvice(500, 100, 2).verdict, 'split');
});

test('cqrs: 1000 reads against 10 writes with a 2 second lag budget splits', () => {
  assert.deepEqual(cqrsAdvice(1000, 10, 2), { verdict: 'split', reason: 'read-heavy', skew: 100 });
});

test('cqrs: a zero lag budget keeps one store at any volume', () => {
  for (const [r, w] of [[1000, 10], [10, 1000], [50, 50], [0, 0]]) {
    const a = cqrsAdvice(r, w, 0);
    assert.equal(a.verdict, 'single');
    assert.equal(a.reason, 'must-see-write');
  }
});

test('cqrs: heavy writing splits too, and zero writes does not divide by zero', () => {
  assert.equal(cqrsAdvice(10, 1000, 5).reason, 'write-heavy');
  const z = cqrsAdvice(100, 0, 5);
  assert.equal(z.verdict, 'split');
  assert.equal(z.skew, 100);
  assert.equal(cqrsAdvice(0, 0, 5).verdict, 'single');
});
