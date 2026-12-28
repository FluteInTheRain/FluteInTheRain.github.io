// Pure logic behind the demos of fe-react-state-performance.

// A small model of one query-cache entry (TanStack Query behaviour), stepped one second at a time.
export const FETCH_SECONDS = 2;
export const GC_SECONDS = 8; // the library's default is 5 minutes; shortened so the reader can watch it

export type Who = 'header' | 'page';

export interface CacheState {
  server: number;            // the price the server holds now
  data: number | null;       // the price in the cache
  cached: boolean;           // is there an entry at all
  age: number;               // seconds since the last response
  fetchLeft: number;         // seconds until the response; 0 = nothing in flight
  idle: number;              // seconds with no component using the entry
  invalidated: boolean;
  requests: number;
  staleTime: number;
  mounted: Record<Who, boolean>;
}

export type CacheEvent =
  | { type: 'toggle'; who: Who }
  | { type: 'focus' | 'invalidate' | 'server' | 'tick' }
  | { type: 'reset'; staleTime: number };

export const initialCache = (staleTime: number): CacheState => ({
  server: 12, data: null, cached: false, age: 0, fetchLeft: 0, idle: 0, invalidated: false, requests: 0, staleTime,
  mounted: { header: false, page: false },
});

export const isStale = (s: CacheState): boolean => s.data === null || s.invalidated || s.age >= s.staleTime;
export const observers = (s: CacheState): number => Number(s.mounted.header) + Number(s.mounted.page);

// A request already in flight is shared, never doubled.
const request = (s: CacheState): CacheState => (s.fetchLeft ? s : { ...s, fetchLeft: FETCH_SECONDS, requests: s.requests + 1 });

export function cacheStep(s: CacheState, e: CacheEvent): CacheState {
  switch (e.type) {
    case 'reset': return initialCache(e.staleTime);
    case 'server': return { ...s, server: s.server + 1 };
    case 'toggle': {
      const mounted = { ...s.mounted, [e.who]: !s.mounted[e.who] };
      const next = { ...s, mounted, idle: 0 };
      if (!mounted[e.who]) return next;
      const withEntry = { ...next, cached: true };
      return isStale(withEntry) ? request(withEntry) : withEntry;
    }
    case 'focus': return observers(s) && isStale(s) ? request(s) : s;
    case 'invalidate': {
      if (!s.cached) return s;
      const next = { ...s, invalidated: true };
      if (!observers(s)) return next;
      // invalidation restarts a request that was already running
      return { ...next, fetchLeft: FETCH_SECONDS, requests: s.requests + 1 };
    }
    case 'tick': {
      if (!s.cached) return s;
      const next = { ...s, age: s.data === null ? 0 : s.age + 1, idle: observers(s) ? 0 : s.idle + 1 };
      if (s.fetchLeft) {
        next.fetchLeft = s.fetchLeft - 1;
        if (!next.fetchLeft) { next.data = s.server; next.age = 0; next.invalidated = false; }
      }
      if (next.idle >= GC_SECONDS) return { ...next, cached: false, data: null, age: 0, fetchLeft: 0, idle: 0, invalidated: false };
      return next;
    }
  }
}

// True while time still changes something, so the demo can stop its timer otherwise.
export const cacheTicking = (s: CacheState): boolean =>
  s.cached && (s.fetchLeft > 0 || observers(s) === 0 || (s.data !== null && s.age < s.staleTime));

// Which rows a windowed list renders: the ones in view plus `extra` on each side. `end` is exclusive.
export function windowRange(scrollTop: number, rowHeight: number, viewHeight: number, total: number, extra: number): { start: number; end: number } {
  const first = Math.min(Math.floor(Math.max(0, scrollTop) / rowHeight), Math.max(0, total - 1));
  const last = Math.ceil((Math.max(0, scrollTop) + viewHeight) / rowHeight);
  return { start: Math.max(0, first - extra), end: Math.min(total, last + extra) };
}
