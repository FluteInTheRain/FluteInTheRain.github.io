import { useEffect, useState } from 'react';
import { createIntervals } from '../../utils/fe-react-hooks-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe07.css';

type Box = ReturnType<typeof createIntervals>;

function Ticker({ box, cleanup }: { box: Box; cleanup: boolean }) {
  useEffect(() => {
    const stop = box.start(1000);
    return cleanup ? stop : undefined;
  }, [box, cleanup]);
  return <p><T en="Ticker is on screen" vi="Ticker đang trên màn hình" /></p>;
}

export default function Fe07LeakDemo() {
  const [box] = useState(() => createIntervals((fn, ms) => setInterval(fn, ms), (id) => clearInterval(id as ReturnType<typeof setInterval>)));
  const [mode, setMode] = useState<'no' | 'yes'>('no');
  const [shown, setShown] = useState(false);
  const [seen, setSeen] = useState({ running: 0, ticks: 0 });
  useEffect(() => {
    const read = () => setSeen({ running: box.running(), ticks: box.ticks() });
    const id = setInterval(read, 250);
    return () => { clearInterval(id); box.stopAll(); };
  }, [box]);
  const restart = (next: 'no' | 'yes') => { box.stopAll(); setMode(next); setShown(false); setSeen({ running: 0, ticks: 0 }); };
  const leaked = seen.running - (shown ? 1 : 0) > 0;
  return (
    <div className="fek">
      <Choice label="cleanup" value={mode} onChange={restart} options={[{ value: 'no', en: 'Missing', vi: 'Thiếu' }, { value: 'yes', en: 'Returned', vi: 'Có return' }]} />
      <div className="fek-card"><pre>{`useEffect(() => {
  const id = setInterval(tick, 1000);
${mode === 'yes' ? '  return () => clearInterval(id);' : '  // nothing returned'}
}, []);`}</pre></div>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => setShown(!shown)}>{shown ? <T en="Remove Ticker" vi="Gỡ Ticker" /> : <T en="Show Ticker" vi="Hiện Ticker" />}</button>
        <button type="button" className="sd-btn" onClick={() => restart(mode)}><T en="Stop all and reset" vi="Dừng hết, làm lại" /></button>
      </div>
      <div className="fek-cols two">
        <div className="fek-card">{shown ? <Ticker box={box} cleanup={mode === 'yes'} /> : <p><T en="No Ticker on screen" vi="Không có Ticker nào" /></p>}</div>
        <div className={leaked ? 'fek-card bad' : 'fek-card'}>
          <p><T en="Intervals running" vi="Số interval đang chạy" />: <strong>{seen.running}</strong></p>
          <p><T en="Ticks so far" vi="Tổng số tick" />: <strong>{seen.ticks}</strong></p>
        </div>
      </div>
      <p className={leaked ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {leaked && <T en="There are more intervals than tickers on screen. The removed ones were never stopped and keep working." vi="Số interval nhiều hơn số Ticker trên màn hình. Mấy cái đã gỡ chưa hề được dừng và vẫn chạy tiếp." />}
        {!leaked && mode === 'no' && <T en="Show, remove and show the Ticker a few times, then count the intervals." vi="Hiện, gỡ rồi hiện Ticker vài lần, sau đó đếm số interval." />}
        {!leaked && mode === 'yes' && <T en="However often you show and remove it, there is one interval while it is on screen and none after." vi="Gỡ rồi hiện bao nhiêu lần cũng vậy: còn trên màn hình thì có đúng một interval, gỡ đi là hết." />}
      </p>
    </div>
  );
}
