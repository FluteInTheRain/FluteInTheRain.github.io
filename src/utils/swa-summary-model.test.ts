// Models behind the demos and figures of arch-summary (post 21). The post's prose quotes these results
// (which decisions a change reopens, the ADR it supersedes, the payment queue), so a change here must be deliberate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LOOP_STEPS,
  STEP_IDS,
  STEP_DEPS,
  KATAS,
  KATA_PLANS,
  CHANGES,
  POSTS,
  walk,
  compare,
  affected,
  watchList,
  states,
  supersedes,
  rereadPosts,
  changesFor,
  needsQueue,
  servedInTime,
} from '../components/demos/swa-summary-model.ts';

const series = readFileSync(new URL('../data/series.ts', import.meta.url), 'utf8');

test('the loop has nine steps in a fixed order, each owned by a post of the series', () => {
  assert.equal(LOOP_STEPS.length, 9);
  assert.deepEqual(STEP_IDS, ['characteristics', 'quanta', 'components', 'cut', 'style', 'talk', 'checks', 'risks', 'record']);
  LOOP_STEPS.forEach((s, i) => {
    assert.equal(s.n, i + 1);
    assert.ok(s.post >= 1 && s.post <= 20, `${s.id} post ${s.post}`);
    assert.ok(series.includes(`'${s.slug}'`), `${s.slug} is in series.ts`);
    assert.ok(s.name.en && s.name.vi);
  });
});

test('every post slug the model links to is in series.ts', () => {
  for (const slug of Object.values(POSTS)) assert.ok(series.includes(`'${slug}'`), slug);
});

test('every kata has exactly one bilingual decision per step, each with an owner post', () => {
  for (const k of KATAS) {
    const p = KATA_PLANS[k];
    assert.deepEqual(p.map((x) => x.step), STEP_IDS, k);
    for (const x of p) {
      assert.equal(x.kata, k);
      assert.ok(x.decision.en && x.decision.vi && x.why.en && x.why.vi, `${k}/${x.step}`);
      assert.ok(POSTS[x.post], `${k}/${x.step} post ${x.post}`);
      assert.ok(x.decision.en.length <= 64 && x.decision.vi.length <= 68, `${k}/${x.step} fits a strip row`);
    }
  }
});

test('the quanta step agrees with posts 6, 11 and 15', () => {
  assert.match(walk('sandwiches', 2).decision.en, /^One quantum/);
  assert.match(walk('green', 2).decision.en, /Three clusters/);
  assert.match(walk('auction', 2).decision.en, /^Several quanta/);
});

test('walk returns one cell and rejects steps outside 1-9; compare lines up the three katas', () => {
  assert.equal(walk('auction', 3).step, 'components');
  assert.throws(() => walk('auction', 0), /step must be 1 to 9/);
  assert.throws(() => walk('auction', 10), /step must be 1 to 9/);
  // @ts-expect-error unknown kata
  assert.throws(() => walk('bakery', 1), /unknown kata/);
  assert.deepEqual(compare(2).map((x) => x.kata), ['sandwiches', 'green', 'auction']);
  assert.deepEqual(compare(2).map((x) => x.step), ['quanta', 'quanta', 'quanta']);
});

test('one auction at a time reopens the payment queue and nothing upstream of it', () => {
  const a = affected('auction', 'one-auction');
  assert.deepEqual(a, ['talk', 'record']);
  for (const up of ['characteristics', 'quanta', 'components', 'cut', 'style']) assert.ok(!a.includes(up as never));
  assert.deepEqual(supersedes('auction', 'one-auction'), []);
});

test('a second hall supersedes ADR 12, as in post 16', () => {
  assert.deepEqual(affected('auction', 'second-hall'), ['talk', 'record']);
  assert.deepEqual(supersedes('auction', 'second-hall'), [12]);
});

test('a new model every week touches only the assessment cells of Going Green', () => {
  const touched = [...affected('green', 'weekly-models'), ...watchList('green', 'weekly-models')];
  assert.ok(touched.length > 0);
  const assess = KATA_PLANS.green.filter((x) => x.assess).map((x) => x.step);
  for (const s of touched) assert.ok(assess.includes(s), `${s} is an assessment cell`);
  assert.deepEqual(affected('green', 'weekly-models'), ['record']);
  assert.deepEqual(supersedes('green', 'weekly-models'), []);
});

test('millions of users in three countries reopens characteristics, quanta and style', () => {
  const a = affected('sandwiches', 'millions');
  for (const s of ['characteristics', 'quanta', 'style'] as const) assert.ok(a.includes(s), s);
  assert.ok(!a.includes('components'));
  assert.deepEqual(rereadPosts('sandwiches', 'millions').slice(0, 2), [4, 15]);
});

test('reopening the quanta reopens the style and how parts talk', () => {
  assert.ok(STEP_DEPS.quanta.includes('style') && STEP_DEPS.quanta.includes('talk'));
  const a = affected('sandwiches', 'millions');
  assert.ok(a.includes('talk'));
});

test('the team tripling: a style to revisit for the sandwich chain, only watch items elsewhere', () => {
  assert.deepEqual(affected('sandwiches', 'team-triples'), ['style', 'record']);
  assert.deepEqual(watchList('sandwiches', 'team-triples'), ['checks']);
  assert.deepEqual(affected('green', 'team-triples'), []);
  assert.deepEqual(affected('auction', 'team-triples'), []);
  assert.deepEqual(watchList('auction', 'team-triples'), ['style']);
  const st = states('green', 'team-triples');
  assert.equal(st.style, 'watch');
  assert.equal(st.quanta, 'holds');
});

test('unknown or foreign change ids throw', () => {
  assert.throws(() => affected('auction', 'nope'), /unknown change/);
  assert.throws(() => affected('green', 'second-hall'), /does not apply/);
  assert.equal(changesFor('auction').length, 3);
  assert.equal(changesFor('green').length, 2);
  for (const ch of CHANGES) assert.ok(ch.name.en && ch.name.vi);
});

test('the step dependency graph has no cycles and only points forward', () => {
  const seen = new Set<string>();
  const onPath = new Set<string>();
  const dfs = (s: keyof typeof STEP_DEPS) => {
    assert.ok(!onPath.has(s), `cycle at ${s}`);
    if (seen.has(s)) return;
    onPath.add(s);
    STEP_DEPS[s].forEach(dfs);
    onPath.delete(s);
    seen.add(s);
  };
  STEP_IDS.forEach(dfs);
});

test('post 15 payment numbers: 40 payments need a queue, one does not', () => {
  assert.equal(needsQueue(40, 0.5, 5), true);
  assert.equal(needsQueue(1, 0.5, 5), false);
  assert.equal(servedInTime(0.5, 5), 10);
  assert.throws(() => needsQueue(1, 0, 5));
});

test('same input, same output', () => {
  assert.deepEqual(affected('sandwiches', 'millions'), affected('sandwiches', 'millions'));
  assert.deepEqual(states('auction', 'second-hall'), states('auction', 'second-hall'));
});
