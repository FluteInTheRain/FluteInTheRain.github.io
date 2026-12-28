import { useEffect, useRef, useState } from 'react';
import '../../styles/fe03.css';
import { gridTracks } from '../../utils/fe-css-demos.ts';
import { Choice, T } from './FeText.tsx';

type Repeat = 'auto-fit' | 'auto-fill';
const MIN = 80;
const GAP = 8;
const ITEMS = 2;

export default function Fe03GridDemo() {
  const [repeat, setRepeat] = useState<Repeat>('auto-fit');
  const [percent, setPercent] = useState(100);
  const [width, setWidth] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  // contentRect is the width inside the padding, which is what the tracks share.
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const seen = new ResizeObserver(([entry]) => { if (entry.contentRect.width) setWidth(Math.round(entry.contentRect.width)); });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const tracks = width === null ? null : gridTracks(width, MIN, GAP);
  const empty = tracks === null ? 0 : Math.max(0, tracks - ITEMS);
  return (
    <div className="fek">
      <Choice label="repeat()" value={repeat} onChange={setRepeat} options={[{ value: 'auto-fit', en: 'auto-fit', vi: 'auto-fit' }, { value: 'auto-fill', en: 'auto-fill', vi: 'auto-fill' }]} />
      <label className="fek03-range">
        <code>width</code>
        <input type="range" min={35} max={100} value={percent} onChange={(e) => setPercent(Number(e.target.value))} />
        <span>{percent}%</span>
      </label>
      <div ref={grid} className="fek03-grid" style={{ width: `${percent}%`, gridTemplateColumns: `repeat(${repeat}, minmax(min(100%, ${MIN}px), 1fr))`, gap: GAP }}>
        {Array.from({ length: ITEMS }, (_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <p className="fek-note" aria-live="polite">
        {tracks === null
          ? <T en="Drag the width and compare the two keywords." vi="Kéo chiều rộng rồi so hai từ khóa." />
          : <T en={`Columns of at least ${MIN}px that fit in ${width}px: ${tracks}. `} vi={`Số cột (mỗi cột ít nhất ${MIN}px) đặt vừa ${width}px: ${tracks}. `} />}
        {tracks !== null && empty > 0 && repeat === 'auto-fit' && <T en={`Empty columns: ${empty}. They collapse, so the two items stretch.`} vi={`Cột trống: ${empty}. Chúng bị dẹp đi nên hai item giãn ra.`} />}
        {tracks !== null && empty > 0 && repeat === 'auto-fill' && <T en={`Empty columns: ${empty}. They are kept, so space stays on the right.`} vi={`Cột trống: ${empty}. Chúng vẫn được giữ nên bên phải còn chỗ hở.`} />}
        {tracks !== null && empty === 0 && <T en="No column is empty here, so both keywords look the same. Widen the grid." vi="Ở đây không cột nào trống nên hai từ khóa trông như nhau. Kéo rộng ra xem." />}
      </p>
    </div>
  );
}
