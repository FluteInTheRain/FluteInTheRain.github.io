import { useEffect, useRef, useState } from 'react';
import { debounce, throttle } from '../../utils/fe-js-browser-demos.ts';
import { T } from './FeText.tsx';
import '../../styles/fe05.css';

const WINDOW = 6000;
const WAIT = 500;
interface Marks { keys: number[]; debounce: number[]; throttle: number[] }
const EMPTY: Marks = { keys: [], debounce: [], throttle: [] };

// The same debounce and throttle as in the post, called from your own key strokes.
export default function Fe05RateDemo() {
  const [marks, setMarks] = useState(EMPTY);
  const [text, setText] = useState('');
  const start = useRef<number | null>(null);
  const calls = useRef<{ key: () => void; cancel: () => void } | null>(null);

  const make = () => {
    const add = (lane: keyof Marks) => {
      const at = performance.now() - start.current!;
      setMarks((m) => ({ ...m, [lane]: [...m[lane], at] }));
    };
    const later = debounce(() => add('debounce'), WAIT);
    const steady = throttle(() => add('throttle'), WAIT);
    return { key: () => { add('keys'); later(); steady(); }, cancel: later.cancel };
  };
  useEffect(() => () => calls.current?.cancel(), []);

  const reset = () => { calls.current?.cancel(); calls.current = null; start.current = null; setMarks(EMPTY); setText(''); };
  const type = (value: string) => {
    const now = performance.now();
    if (start.current !== null && now - start.current > WINDOW - WAIT) { reset(); }
    start.current ??= now;
    calls.current ??= make();
    setText(value);
    calls.current.key();
  };
  const lane = (label: string, times: number[], cls: string) => (
    <div className="fek05-lane">
      <span><code>{label}</code> {times.length}</span>
      <div className="fek05-track">{times.map((t, i) => <span key={i} className={`fek05-tick ${cls}`} style={{ left: `${Math.min(99, (t / WINDOW) * 100)}%` }} />)}</div>
    </div>
  );
  return (
    <div className="fek">
      <div className="fek-row">
        <label className="fek-input"><T en="Type here, with a pause now and then" vi="Gõ vào đây, thỉnh thoảng ngừng một chút" /><input value={text} onChange={(e) => type(e.target.value)} autoComplete="off" spellCheck={false} /></label>
        <button type="button" className="sd-btn" onClick={reset}><T en="Clear" vi="Xóa" /></button>
      </div>
      <div className="fek05-lanes">
        {lane('input', marks.keys, '')}
        {lane('debounce', marks.debounce, 'd')}
        {lane('throttle', marks.throttle, 't')}
      </div>
      <p className="fek-note" aria-live="polite">
        {!marks.keys.length && <T en="The wait is 500 ms and the lanes show 6 seconds. Each mark is one call." vi="Khoảng chờ là 500 ms, mỗi hàng dài 6 giây. Mỗi vạch là một lần gọi." />}
        {marks.keys.length > 0 && !marks.debounce.length && <T en="Debounce has not run yet: you have not paused for 500 ms. Throttle already has." vi="Debounce chưa chạy lần nào: bạn chưa ngừng đủ 500 ms. Throttle thì chạy rồi." />}
        {marks.debounce.length > 0 && <><T en="Calls so far. Key strokes:" vi="Số lần gọi tới giờ. Phím gõ:" /> {marks.keys.length}, debounce: {marks.debounce.length}, throttle: {marks.throttle.length}.</>}
      </p>
    </div>
  );
}
