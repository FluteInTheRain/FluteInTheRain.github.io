// Plain models behind the two demos in arch-big-picture, kept out of the .tsx files so
// `node --test` can import them (src/utils/swa-demo-model.test.ts).

/** seconds `Payment` needs per call (the book's auction example, ch. 7) */
export const SERVICE_S = 0.5;

export type Mode = 'sync' | 'async';
export type Row = { start: number; end: number; ok: boolean };

/** n auctions end at t = 0. Sync: `Auction` waits `timeout` seconds for an answer, then gives up
 *  (Payment never works on a call that gave up). Async: calls wait in a queue, none fails. */
export function simulate(n: number, mode: Mode, timeout: number): Row[] {
  const rows: Row[] = [];
  let free = 0; // when Payment is next free
  for (let i = 0; i < n; i++) {
    const start = free;
    const end = start + SERVICE_S;
    if (mode === 'async' || end <= timeout + 1e-9) {
      rows.push({ start, end, ok: true });
      free = end;
    } else {
      rows.push({ start: timeout, end: timeout, ok: false });
    }
  }
  return rows;
}

export type SpectrumFeedback = 'close' | 'toward-design' | 'toward-architecture';

/** scale positions run 0 (design) … 4 (architecture); within one step counts as close */
export function spectrumFeedback(pick: number, answer: number): SpectrumFeedback {
  const diff = pick - answer;
  if (Math.abs(diff) <= 1) return 'close';
  return diff > 0 ? 'toward-design' : 'toward-architecture';
}

/** score from each decision's first pick only, so re-picking after the answer shows does not count */
export function countClose(firstPicks: (number | null)[], answers: number[]): number {
  return firstPicks.filter((p, i) => p !== null && spectrumFeedback(p, answers[i]) === 'close').length;
}
