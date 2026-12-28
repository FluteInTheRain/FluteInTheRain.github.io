import { useEffect, useState } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe07.css';

type Mode = 'stale' | 'updater' | 'deps';
const CODE: Record<Mode, string> = {
  stale: `useEffect(() => {
  const id = setInterval(() => {
    setCount(count + 1);
  }, 1000);
  return () => clearInterval(id);
}, []);`,
  updater: `useEffect(() => {
  const id = setInterval(() => {
    setCount((c) => c + 1);
  }, 1000);
  return () => clearInterval(id);
}, []);`,
  deps: `useEffect(() => {
  const id = setInterval(() => {
    setCount(count + 1);
  }, 1000);
  return () => clearInterval(id);
}, [count]);`,
};

function Counter({ mode }: { mode: Mode }) {
  const [count, setCount] = useState(0);
  const [info, setInfo] = useState({ ticks: 0, seen: 0, intervals: 0 });
  const done = info.ticks >= 8;
  const deps = mode === 'deps' ? [count, done] : [done];
  useEffect(() => {
    if (done) return; // the demo stops after 8 ticks
    setInfo((i) => ({ ...i, intervals: i.intervals + 1 }));
    const id = setInterval(() => {
      // `count` here is the value of the render that created this interval
      setInfo((i) => ({ ...i, ticks: i.ticks + 1, seen: count }));
      if (mode === 'updater') setCount((c) => c + 1);
      else setCount(count + 1);
    }, 1000);
    return () => clearInterval(id);
  }, deps); // the parent gives a new key when `mode` changes
  return (
    <div className={mode === 'stale' && info.ticks > 1 ? 'fek-card bad' : 'fek-card'}>
      <p><T en="count on screen" vi="count trên màn hình" />: <strong>{count}</strong></p>
      <p><T en="Ticks" vi="Số tick" />: {info.ticks} / 8</p>
      <p><T en="count as the last callback saw it" vi="count mà callback gần nhất nhìn thấy" />: {info.seen}</p>
      <p><T en="Intervals created" vi="Số interval đã tạo" />: {info.intervals}</p>
    </div>
  );
}

export default function Fe07StaleDemo() {
  const [mode, setMode] = useState<Mode>('stale');
  const [run, setRun] = useState(0); // 0 = not started
  return (
    <div className="fek">
      <Choice label="interval" value={mode} onChange={(m) => { setMode(m); setRun(0); }} options={[{ value: 'stale', en: '[] and count + 1', vi: '[] và count + 1' }, { value: 'updater', en: 'Updater function', vi: 'Updater function' }, { value: 'deps', en: '[count]', vi: '[count]' }]} />
      <div className="fek-card"><pre>{CODE[mode]}</pre></div>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => setRun(run + 1)}>{run ? <T en="Start again" vi="Chạy lại" /> : <T en="Start" vi="Chạy" />}</button>
      </div>
      {run > 0 && <Counter key={`${mode}-${run}`} mode={mode} />}
      <p className={mode === 'stale' ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {!run && <T en="Guess what count will show after five seconds, then press Start." vi="Đoán xem sau năm giây count hiện số mấy, rồi bấm Chạy." />}
        {run > 0 && mode === 'stale' && <T en="The one interval was created by the first render, where count is 0. Every tick asks for 0 + 1, so the screen stops at 1." vi="Chỉ có một interval, tạo từ lần render đầu, lúc count bằng 0. Tick nào cũng đòi 0 + 1, nên màn hình đứng ở 1." />}
        {run > 0 && mode === 'updater' && <T en="The callback still sees 0, and it does not matter: the updater receives the current value from React." vi="Callback vẫn nhìn thấy 0, nhưng không sao: updater function được React đưa cho giá trị mới nhất." />}
        {run > 0 && mode === 'deps' && <T en="The number is right because each change of count removes the interval and creates a new one that sees the new value." vi="Số đúng, vì count đổi lần nào thì interval cũ bị hủy và một interval mới được tạo, thấy giá trị mới." />}
      </p>
    </div>
  );
}
