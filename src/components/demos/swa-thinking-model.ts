// Plain models behind the two demos in arch-thinking-like-an-architect, kept out of the .tsx
// files so `node --test` can import them (src/utils/swa-thinking-model.test.ts).

// ---------------------------------------------------------------------------------------------
// Demo 1: a new Silicon Sandwiches order has to reach the kitchen screen, driver dispatch and the
// customer SMS. Three ways to send it:
//   topic  - one broadcast channel; every receiver subscribes to it
//   queues - one queue per receiver; the order service sends to each queue itself
//   both   - one topic with a queue per receiver subscribed to it (the AWS SNS-to-SQS fan-out)
// Three events then happen in a fixed order, and we count what each option pays.
// The costs follow Richards & Ford ch. 2 (extensibility, who can read the data, one shared
// message format, per-receiver monitoring) moved into this post's own sandwich-shop terms.
// ---------------------------------------------------------------------------------------------

export type NotifyOption = 'topic' | 'queues' | 'both';
export type NotifyEvent = 'new-receiver' | 'private-field' | 'lunch-rush';
export type CostKey = 'order-service-change' | 'address-leak' | 'format-change-all' | 'backlog-hidden' | 'many-channels';

export const EVENTS: NotifyEvent[] = ['new-receiver', 'private-field', 'lunch-rush'];

export type NotifyState = {
  receivers: number;
  channels: number; // topics + queues the team has to run and watch
  orderServiceChanges: number; // times the order service's code had to change
  addressReaders: number | null; // receivers that get the customer's address (null: not asked yet)
  formatChangedFor: number; // receivers whose message format changed
  backlogVisible: boolean | null; // can you see the SMS sender's backlog? (null: not asked yet)
  costs: CostKey[]; // the costs paid so far, in order
};

/** State after the first `n` events (clamped to 0..3). */
export function notifyState(option: NotifyOption, n: number): NotifyState {
  const k = Math.max(0, Math.min(EVENTS.length, Math.floor(n)));
  const fired = EVENTS.slice(0, k);
  const receivers = fired.includes('new-receiver') ? 4 : 3; // Promotions joins at event 1
  const channels = option === 'topic' ? 1 : option === 'queues' ? receivers : receivers + 1;
  let orderServiceChanges = 0;
  // event 1, Promotions wants every order: with plain queues the order service must learn about
  // the new queue; with a topic (or fan-out) Promotions just subscribes
  if (fired.includes('new-receiver') && option === 'queues') orderServiceChanges += 1;
  // event 2, Dispatch needs the address and Promotions must not see it: every option changes the
  // order service once to add the field, but only separate messages keep it to Dispatch
  let addressReaders: number | null = null;
  let formatChangedFor = 0;
  if (fired.includes('private-field')) {
    orderServiceChanges += 1;
    addressReaders = option === 'queues' ? 1 : receivers;
    formatChangedFor = option === 'queues' ? 1 : receivers;
  }
  // event 3, lunch rush: is the SMS sender's backlog visible on its own?
  const backlogVisible = fired.includes('lunch-rush') ? option !== 'topic' : null;

  const costs: CostKey[] = [];
  if (fired.includes('new-receiver') && option === 'queues') costs.push('order-service-change');
  if (fired.includes('new-receiver') && option !== 'topic') costs.push('many-channels');
  if (addressReaders !== null && addressReaders > 1) costs.push('address-leak');
  if (formatChangedFor > 1) costs.push('format-change-all');
  if (backlogVisible === false) costs.push('backlog-hidden');

  return { receivers, channels, orderServiceChanges, addressReaders, formatChangedFor, backlogVisible, costs };
}

// ---------------------------------------------------------------------------------------------
// Demo 2: where do Silicon Sandwiches' local promotions live? Each option gets a score of 1..5 on
// four things the business might care about. The scores are this post's judgement from the kata's
// context (franchises with different owners, low-cost staff, plans to go overseas), not the book's.
// ---------------------------------------------------------------------------------------------

export type Criterion = { id: string; en: string; vi: string };
export const CRITERIA: Criterion[] = [
  { id: 'speed', en: 'Launch soon', vi: 'Ra mắt sớm' },
  { id: 'cost', en: 'Low running cost', vi: 'Chi phí vận hành thấp' },
  { id: 'freedom', en: 'Freedom for each shop', vi: 'Mỗi cửa hàng được tự quyết' },
  { id: 'safety', en: 'Customer data kept safe', vi: 'Giữ an toàn dữ liệu khách hàng' },
];

export type LwOption = { id: 'A' | 'B' | 'C'; scores: number[] };
export const OPTIONS_LW: LwOption[] = [
  { id: 'A', scores: [2, 4, 4, 4] }, // one shared promotions engine that shop owners configure
  { id: 'B', scores: [2, 1, 5, 1] }, // each franchise runs its own promotions add-on
  { id: 'C', scores: [5, 2, 2, 5] }, // head office enters each shop's deals by hand
];

export const DEFAULT_WEIGHTS = [3, 3, 3, 3];
export const CLOSE_MARGIN = 0.25;

/** weighted mean of an option's scores; 0 when every weight is 0 */
export function score(o: LwOption, weights: number[]): number {
  const total = weights.reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  return o.scores.reduce((sum, s, i) => sum + s * weights[i], 0) / total;
}

/** options sorted high to low; ties keep A, B, C order */
export function rank(weights: number[]): { id: LwOption['id']; score: number }[] {
  return OPTIONS_LW.map((o, i) => ({ id: o.id, score: score(o, weights), i }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map(({ id, score: s }) => ({ id, score: s }));
}

export function isClose(a: number, b: number): boolean {
  return Math.abs(a - b) <= CLOSE_MARGIN + 1e-9;
}
