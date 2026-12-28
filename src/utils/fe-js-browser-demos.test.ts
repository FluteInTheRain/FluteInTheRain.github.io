import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import {
  CLONE_SAMPLES, COMBINATORS, combine, createEmitter, createSearch, debounce, deepClone, LOOP_SAMPLES,
  promiseAll, runLoop, throttle, tryCopy, type Copier, type Input,
} from './fe-js-browser-demos.ts';

test('debounce runs once, after the calls stop, with the last argument', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const seen: string[] = [];
  const run = debounce((q: string) => seen.push(q), 300);
  run('m'); t.mock.timers.tick(200); run('mu'); t.mock.timers.tick(299);
  assert.deepEqual(seen, []);
  t.mock.timers.tick(1);
  assert.deepEqual(seen, ['mu']);
});

test('throttle runs the first call of each period and drops the rest', (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const seen: number[] = [];
  const run = throttle((n: number) => seen.push(n), 100);
  for (let n = 0; n <= 250; n += 50) { run(n); t.mock.timers.tick(50); }
  assert.deepEqual(seen, [0, 100, 200]);
});

test('promiseAll keeps input order, takes plain values, rejects on the first error', async () => {
  assert.deepEqual(await promiseAll<unknown>([sleep(20, 'slow'), 'plain', sleep(1, 'fast')]), ['slow', 'plain', 'fast']);
  assert.deepEqual(await promiseAll([]), []);
  await assert.rejects(promiseAll([sleep(20, 1), Promise.reject(new Error('no'))]), /no/);
});

test('deepClone copies nested data and survives a cycle', () => {
  const a: { list: { n: number }[]; self?: unknown } = { list: [{ n: 1 }] };
  a.self = a;
  const b = deepClone(a);
  assert.notEqual(b.list[0], a.list[0]);
  assert.equal(b.self, b);
});

test('emitter: unsubscribe, and a handler removing itself does not skip the next', () => {
  const bus = createEmitter();
  const seen: string[] = [];
  const off = bus.on('x', () => { seen.push('first'); off(); });
  bus.on('x', () => seen.push('second'));
  bus.emit('x', null);
  bus.emit('x', null);
  assert.deepEqual(seen, ['first', 'second', 'second']);
});

test('loop stepper prints in the same order as the real engine', async (t) => {
  const real: Record<string, (log: (s: string) => void) => void> = {
    classic: (log) => { log('A'); setTimeout(() => log('B'), 0); Promise.resolve().then(() => log('C')); log('D'); },
    await: (log) => { const load = async () => { log('2'); await null; log('4'); }; log('1'); load(); log('3'); },
    two: (log) => { setTimeout(() => { log('T1'); Promise.resolve().then(() => log('M')); }, 0); setTimeout(() => log('T2'), 0); },
  };
  for (const sample of LOOP_SAMPLES) {
    const out: string[] = [];
    real[sample.id]((s) => out.push(s));
    await sleep(20);
    assert.deepEqual(runLoop(sample.script).at(-1)!.out, out, sample.id);
  }
});

test('combine agrees with the real Promise methods for every mix of success and failure', async () => {
  const ms = [20, 5, 35];
  for (let mask = 0; mask < 8; mask++) {
    const inputs: Input[] = ms.map((m, i) => ({ name: 'abc'[i], ms: m, ok: !(mask & (1 << i)) }));
    for (const kind of COMBINATORS) {
      const run = inputs.map((i) => sleep(i.ms).then(() => { if (!i.ok) throw new Error(i.name); return i.name; }));
      const settled = await (Promise[kind] as (p: Promise<string>[]) => Promise<unknown>).call(Promise, run)
        .then(() => 'fulfilled', () => 'rejected');
      assert.equal(combine(kind, inputs).status, settled, `${kind} ${mask}`);
    }
  }
});

test('search: without abort the old answer wins, with abort only the newest is shown', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  for (const abort of [false, true]) {
    const shown: string[] = [];
    const search = createSearch(() => abort, (_, q, state) => { if (state === 'shown') shown.push(q); });
    for (const q of ['m', 'mu', 'mug']) { search.type(q); t.mock.timers.tick(100); }
    for (let i = 0; i < 30; i++) { t.mock.timers.tick(100); await Promise.resolve(); }
    assert.deepEqual(shown, abort ? ['mug'] : ['mug', 'mu', 'm']);
  }
});

test('copy table: what each way keeps, loses, shares or refuses', () => {
  const at = (id: string, c: Copier) => tryCopy(c, CLONE_SAMPLES.find((s) => s.id === id)!.make);
  assert.equal(at('nested', 'spread').shared, true);
  assert.equal(at('nested', 'deepClone').shared, false);
  assert.equal(at('date', 'json').text, "{ at: '1970-01-01T00:00:00.000Z' }");
  assert.equal(at('map', 'deepClone').text, '{ stock: {} }');
  assert.equal(at('map', 'structuredClone').text, '{ stock: Map(1) }');
  assert.equal(at('undef', 'json').text, '{}');
  assert.equal(at('fn', 'structuredClone').text, 'DataCloneError');
  assert.equal(at('fn', 'deepClone').shared, true);
  assert.equal(at('class', 'structuredClone').text, '{ price: { amount: 5 } }');
  assert.equal(at('cycle', 'json').text, 'TypeError');
  assert.equal(at('cycle', 'structuredClone').text, '{ self: (back to the start) }');
});
