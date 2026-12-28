import { useSyncExternalStore } from 'react';
import type { Log } from '../../utils/fe-react-hooks-demos.ts';
import { T } from './FeText.tsx';

const EMPTY: readonly string[] = [];

/** Subscribes to the log on its own, so a new line re-renders only this panel. */
export default function Fe07LogPanel({ log }: { log: Log }) {
  const lines = useSyncExternalStore(log.subscribe, log.read, () => EMPTY);
  return (
    <div className="fek-card">
      <b><T en="Order of events, newest at the bottom" vi="Thứ tự xảy ra, mới nhất ở dưới cùng" /></b>
      <ol className="fek07-log">{lines.map((line, i) => <li key={i}><code>{line}</code></li>)}</ol>
    </div>
  );
}
