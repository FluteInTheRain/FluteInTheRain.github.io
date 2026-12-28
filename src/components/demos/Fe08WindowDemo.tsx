import { useLayoutEffect, useRef, useState } from 'react';
import { windowRange } from '../../utils/fe-react-state-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe08.css';

const TOTAL = 1000;
const ROW = 30;
const VIEW = 180;

export default function Fe08WindowDemo() {
  const [mode, setMode] = useState<'window' | 'all'>('window');
  const [top, setTop] = useState(0);
  const [inDom, setInDom] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const { start, end } = mode === 'all' ? { start: 0, end: TOTAL } : windowRange(top, ROW, VIEW, TOTAL, 3);

  // Ask the DOM how many rows it really holds, before the browser paints.
  useLayoutEffect(() => { setInDom(box.current!.querySelectorAll('.fek08-item').length); }, [start, end]);

  return (
    <div className="fek">
      <Choice label="rows" value={mode} onChange={(v) => { setMode(v); setTop(0); box.current!.scrollTop = 0; }} options={[{ value: 'window', en: 'Only the visible ones', vi: 'Chỉ dòng đang thấy' }, { value: 'all', en: 'Render all 1,000', vi: 'Render cả 1.000' }]} />
      <p className="fek08-stat"><T en="Rows in the DOM" vi="Số dòng trong DOM" />: <b>{inDom ?? '…'}</b> / 1000</p>
      <div className="fek08-scroll" ref={box} style={{ height: VIEW }} onScroll={(e) => setTop(e.currentTarget.scrollTop)} tabIndex={0} role="group" aria-label="1000 products">
        <div style={{ height: TOTAL * ROW, position: 'relative' }}>
          {Array.from({ length: end - start }, (_, i) => start + i).map((n) => (
            <div key={n} className="fek08-item" style={{ top: n * ROW, height: ROW }}><T en="Product" vi="Sản phẩm" /> {n + 1}</div>
          ))}
        </div>
      </div>
      <p className={mode === 'all' ? 'fek-note bad' : 'fek-note good'} aria-live="polite">
        {mode === 'window'
          ? <T en="Scroll the box. Row numbers change while the DOM stays small. Then try the browser's find for a product far down." vi="Cuộn khung này. Số dòng đổi liên tục mà DOM vẫn nhỏ. Thử Ctrl+F một sản phẩm ở tít dưới xem." />
          : <T en="All 1,000 rows now exist, seen or not. Find works again, at the price of a much bigger DOM." vi="Cả 1.000 dòng đều đã được tạo, thấy hay không cũng vậy. Ctrl+F tìm lại được, đổi lại DOM to hơn nhiều." />}
      </p>
    </div>
  );
}
