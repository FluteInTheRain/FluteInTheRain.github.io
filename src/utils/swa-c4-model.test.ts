// Models behind the demos in arch-diagramming-c4. The post's prose quotes these results (five faults down
// to zero, 6 / 8 / 12 boxes across the zoom levels, how arrows roll up, what survives in greyscale), so a
// change here must be a deliberate one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  insideOneBox,
  ELEMENTS,
  EDGES,
  UNREADABLE,
  FIX_ORDER,
  FIX_FOR_ISSUE,
  diagramIssues,
  applyFix,
  applyFixes,
  zoomView,
  breadcrumb,
  rollUpEdges,
  greyscaleSurvivors,
  type Diagram,
  type LookElement,
} from '../components/demos/swa-c4-model.ts';

test('doctor: the unreadable sample has exactly five faults, in a fixed order', () => {
  assert.deepEqual(diagramIssues(UNREADABLE), ['no-title', 'no-key', 'unlabelled-edge', 'missing-technology', 'colour-only']);
});

test('doctor: applying all five fixes leaves no fault', () => {
  assert.deepEqual(diagramIssues(applyFixes(UNREADABLE, [...FIX_ORDER])), []);
});

test('doctor: each fix removes exactly its own fault', () => {
  const codes = diagramIssues(UNREADABLE);
  for (const fix of FIX_ORDER) {
    const after = diagramIssues(applyFix(UNREADABLE, fix));
    assert.deepEqual(after, codes.filter((c) => FIX_FOR_ISSUE[c] !== fix), `fix ${fix}`);
  }
});

test('doctor: "Uses" is a vague label and "Charges card" is not', () => {
  const base: Diagram = { ...applyFixes(UNREADABLE, [...FIX_ORDER]) };
  const withLabel = (label: string): Diagram => ({ ...base, edges: [{ from: 'Orders', to: 'Pay Co', label }] });
  assert.deepEqual(diagramIssues(withLabel('Uses')), ['vague-label']);
  assert.deepEqual(diagramIssues(withLabel('uses')), ['vague-label']);
  assert.deepEqual(diagramIssues(withLabel('Charges card')), []);
  assert.deepEqual(diagramIssues(withLabel('   ')), ['unlabelled-edge']);
});

test('doctor: a container without technology is flagged, a person without technology is not', () => {
  const clean = applyFixes(UNREADABLE, [...FIX_ORDER]);
  const noTech: Diagram = { ...clean, elements: clean.elements.map((e) => (e.name === 'Site' ? { ...e, technology: '' } : e)) };
  assert.deepEqual(diagramIssues(noTech), ['missing-technology']);
  const person = clean.elements.find((e) => e.type === 'person');
  assert.equal(person?.technology, '');
  assert.deepEqual(diagramIssues(clean), []);
});

test('doctor: the same input gives the same output, and the input is not changed', () => {
  const before = JSON.stringify(UNREADABLE);
  assert.deepEqual(diagramIssues(UNREADABLE), diagramIssues(UNREADABLE));
  applyFix(UNREADABLE, 'labels');
  assert.equal(JSON.stringify(UNREADABLE), before);
});

test('zoom: boxes grow 7, 9, 10 from context to components', () => {
  assert.equal(zoomView('context').elements.length, 7);
  assert.equal(zoomView('container').elements.length, 9);
  assert.equal(zoomView('component').elements.length, 10);
});

test('zoom: no arrow dangles, at any level', () => {
  for (const level of ['context', 'container', 'component'] as const) {
    const v = zoomView(level);
    for (const e of v.edges) {
      assert.ok(v.elements.includes(e.from), `${level}: ${e.from}`);
      assert.ok(v.elements.includes(e.to), `${level}: ${e.to}`);
    }
  }
});

test('zoom: the outside systems are the same at every level; the people appear until the component level', () => {
  const kinds = (level: 'context' | 'container' | 'component', kind: string) =>
    zoomView(level).elements.filter((id) => ELEMENTS.find((e) => e.id === id)?.kind === kind);
  assert.deepEqual(kinds('context', 'external'), ['payment-provider', 'map-service', 'text-service']);
  assert.deepEqual(kinds('container', 'external'), kinds('context', 'external'));
  assert.deepEqual(kinds('component', 'external'), kinds('context', 'external'));
  assert.deepEqual(kinds('container', 'person'), kinds('context', 'person'));
  assert.deepEqual(kinds('component', 'person'), []);
});

test('zoom: the component level shows the container being opened as its parts, never as one box beside them', () => {
  const v = zoomView('component');
  assert.equal(v.elements.includes('order-api'), false);
  assert.deepEqual(v.elements.filter((id) => ELEMENTS.find((e) => e.id === id)?.parent === 'order-api'), ['place-order', 'payment', 'kitchen', 'delivery', 'menu']);
  assert.equal(v.elements.includes('web-app'), true);
  assert.equal(v.elements.includes('database'), true);
});

test('zoom: arrow counts are 6, 8 and 10', () => {
  assert.equal(zoomView('context').edges.length, 6);
  assert.equal(zoomView('container').edges.length, 8);
  assert.equal(zoomView('component').edges.length, 10);
});

test('zoom: asking for the code level, or an unknown level, throws a clear error', () => {
  assert.throws(() => zoomView('code' as never), /code level is not drawn/);
  assert.throws(() => zoomView('street' as never), /unknown zoom level "street"/);
  assert.throws(() => rollUpEdges(EDGES, 'code' as never), /code level is not drawn/);
  assert.throws(() => breadcrumb('code' as never), /code level is not drawn/);
});

test('breadcrumb: one entry at context, three at components, ending with the container', () => {
  assert.deepEqual(breadcrumb('context'), ['Silicon Sandwiches']);
  assert.deepEqual(breadcrumb('container'), ['Silicon Sandwiches', 'Ordering site']);
  assert.deepEqual(breadcrumb('component'), ['Silicon Sandwiches', 'Ordering site', 'Order API']);
});

test('roll up: place-order to payment disappears at container level and stays at component level', () => {
  const pair = (level: 'container' | 'component') => rollUpEdges(EDGES, level).some((e) => e.from === 'place-order' && e.to === 'payment');
  assert.equal(pair('container'), false);
  assert.equal(pair('component'), true);
});

test('roll up: payment to the provider becomes the Order API at container level, the ordering site at context', () => {
  const find = (level: 'container' | 'context') => rollUpEdges(EDGES, level).filter((e) => e.to === 'payment-provider');
  assert.deepEqual(find('container'), [{ from: 'order-api', to: 'payment-provider', label: 'Charges the card', async: false, count: 1 }]);
  assert.deepEqual(find('context'), [{ from: 'ordering-site', to: 'payment-provider', label: 'Charges the card', async: false, count: 1 }]);
});

test('roll up: two component arrows to the database make one container arrow with a higher-level label', () => {
  assert.deepEqual(
    rollUpEdges(EDGES, 'container').filter((e) => e.to === 'database'),
    [{ from: 'order-api', to: 'database', label: 'Reads and writes data', async: false, count: 2 }],
  );
  assert.equal(rollUpEdges(EDGES, 'component').filter((e) => e.to === 'database').length, 2);
});

test('roll up: exact container-level output', () => {
  assert.deepEqual(
    rollUpEdges(EDGES, 'container').map((e) => `${e.from} > ${e.to} (${e.count}${e.async ? ', dotted' : ''}): ${e.label}`),
    [
      'customer > web-app (1): Orders sandwiches',
      'shop-staff > web-app (1): Sees tickets and jobs',
      'promo-manager > web-app (1): Sets promotions',
      'web-app > order-api (1): Sends orders',
      'order-api > payment-provider (1): Charges the card',
      'order-api > map-service (1): Asks for route and time',
      'order-api > text-service (1, dotted): Sends a ready text',
      'order-api > database (2): Reads and writes data',
    ],
  );
});

test('roll up: at context level every arrow inside the system is gone and the dotted arrow stays dotted', () => {
  const edges = rollUpEdges(EDGES, 'context');
  assert.equal(edges.some((e) => e.from === 'web-app' || e.to === 'web-app' || e.to === 'database'), false);
  assert.equal(edges.find((e) => e.to === 'text-service')?.async, true);
});

const same = (name: string, hue: string, shape = 'box', icon?: string): LookElement => ({ name, hue, shape, icon });

test('greyscale: three coloured boxes of one shape are 3 in colour and 1 in greyscale', () => {
  const boxes = [same('a', 'red'), same('b', 'gold'), same('c', 'grey')];
  assert.equal(greyscaleSurvivors(boxes, 'colour'), 3);
  assert.equal(greyscaleSurvivors(boxes, 'greyscale'), 1);
});

test('greyscale: distinct shapes (or distinct icons) survive in both modes', () => {
  const shapes = [same('a', 'red', 'box'), same('b', 'gold', 'cylinder'), same('c', 'grey', 'dashed')];
  assert.equal(greyscaleSurvivors(shapes, 'colour'), 3);
  assert.equal(greyscaleSurvivors(shapes, 'greyscale'), 3);
  const icons = [same('a', 'red', 'box', 'person'), same('b', 'gold', 'box', 'server'), same('c', 'grey', 'box')];
  assert.equal(greyscaleSurvivors(icons, 'greyscale'), 3);
});

test('greyscale: an empty list is 0 and an unknown mode throws', () => {
  assert.equal(greyscaleSurvivors([], 'colour'), 0);
  assert.equal(greyscaleSurvivors([], 'greyscale'), 0);
  assert.throws(() => greyscaleSurvivors([], 'sepia' as never), /unknown mode "sepia"/);
});

import { LAYOUT, LABEL_VI, EDGE_TECH } from '../components/demos/swa-c4-layout.ts';

test('layout: every box and arrow the model draws at a level has a place and a Vietnamese label', () => {
  for (const level of ['context', 'container', 'component'] as const) {
    const view = zoomView(level);
    const layout = LAYOUT[level];
    assert.deepEqual(Object.keys(layout.boxes).sort(), [...view.elements].sort(), `${level} boxes`);
    assert.deepEqual(Object.keys(layout.edges).sort(), view.edges.map((e) => `${e.from}>${e.to}`).sort(), `${level} arrows`);
    for (const e of view.edges) assert.ok(LABEL_VI[e.label], `${level}: no Vietnamese for "${e.label}"`);
  }
});

test('layout: arrows start and end on the boxes they join, and protocols belong to real arrows', () => {
  const near = (p: [number, number], b: { x: number; y: number; w: number; h: number }) =>
    p[0] >= b.x - 1 && p[0] <= b.x + b.w + 1 && p[1] >= b.y - 1 && p[1] <= b.y + b.h + 1;
  for (const level of ['context', 'container', 'component'] as const) {
    const { boxes, edges } = LAYOUT[level];
    for (const [key, geom] of Object.entries(edges)) {
      const [from, to] = key.split('>');
      assert.ok(near(geom.pts[0], boxes[from]), `${level} ${key} starts off its box`);
      assert.ok(near(geom.pts[geom.pts.length - 1], boxes[to]), `${level} ${key} ends off its box`);
    }
  }
  const all = new Set((['context', 'container', 'component'] as const).flatMap((l) => Object.keys(LAYOUT[l].edges)));
  for (const k of Object.keys(EDGE_TECH)) assert.ok(all.has(k), `protocol for unknown arrow ${k}`);
});

test('roll up: 7, 4 and 0 arrows run inside one box at context, container and component level', () => {
  assert.equal(insideOneBox('context'), 7);
  assert.equal(insideOneBox('container'), 4);
  assert.equal(insideOneBox('component'), 0);
  assert.throws(() => insideOneBox('code' as never), /code level is not drawn/);
});
