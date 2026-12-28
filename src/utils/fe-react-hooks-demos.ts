// Pure logic of the demos in the fe-react-hooks post.

export interface SlotRead { name: string; slot: number; value: string | null }
export interface SlotRun { slots: string[]; reads: SlotRead[]; error: 'fewer' | 'more' | null }

const calls = (discount: boolean, inside: boolean) => [
  { name: 'name', initial: 'An' },
  ...(discount || !inside ? [{ name: 'code', initial: 'SALE' }] : []),
  { name: 'qty', initial: '2' },
];

/** A model of how state is matched to hook calls: by position. The first render fills the slots, the next one reads them in call order. */
export function readSlots(first: boolean, next: boolean, inside: boolean): SlotRun {
  const slots = calls(first, inside).map((c) => c.initial);
  const reads = calls(next, inside).map((c, slot) => ({ name: c.name, slot, value: slots[slot] ?? null }));
  return { slots, reads, error: reads.length < slots.length ? 'fewer' : reads.length > slots.length ? 'more' : null };
}

/**
 * A log that is written while React works and shown afterwards. `push` only collects, so it cannot
 * cause a render; `flush` (called from an effect) publishes the lines to the panel that subscribed.
 */
export function createLog(limit = 12) {
  let buffer: string[] = [];
  let shown: readonly string[] = [];
  const listeners = new Set<() => void>();
  const publish = (next: readonly string[]) => { shown = next; listeners.forEach((l) => l()); };
  return {
    push: (line: string) => { buffer.push(line); },
    flush: () => {
      if (!buffer.length) return;
      const next = [...shown, ...buffer].slice(-limit);
      buffer = [];
      publish(next);
    },
    clear: () => { buffer = []; publish([]); },
    read: () => shown,
    subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; },
  };
}
export type Log = ReturnType<typeof createLog>;

/** Counts the intervals that are still running, and can stop all of them when the demo goes away. */
export function createIntervals(set: (fn: () => void, ms: number) => unknown, clear: (id: unknown) => void) {
  const live = new Set<unknown>();
  let ticks = 0;
  return {
    start(ms: number) {
      const id = set(() => { ticks++; }, ms);
      live.add(id);
      return () => { clear(id); live.delete(id); };
    },
    stopAll() { live.forEach(clear); live.clear(); ticks = 0; },
    running: () => live.size,
    ticks: () => ticks,
  };
}

export const PEOPLE = {
  an: { name: 'An', ms: 1800 },
  binh: { name: 'Binh', ms: 1000 },
  chi: { name: 'Chi', ms: 300 },
} as const;
export type PersonId = keyof typeof PEOPLE;
