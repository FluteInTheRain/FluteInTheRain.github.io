import { useEffect, useState } from 'react';
import { createLog, type Log } from '../../utils/fe-react-hooks-demos.ts';
import { Choice, T } from './FeText.tsx';
import Fe07LogPanel from './Fe07LogPanel.tsx';
import '../../styles/fe07.css';

const PRICE = 40;
interface CartProps { quantity: number; log: Log }

const Line = ({ quantity, total }: { quantity: number; total: number }) => (
  <p className={total === quantity * PRICE ? undefined : 'fek07-wrong'}>{quantity} × {PRICE} = <strong>{total}</strong></p>
);

function WithEffect({ quantity, log }: CartProps) {
  const [total, setTotal] = useState(0);
  log.push(`render quantity=${quantity} total=${total}`); // on purpose, to show each render
  useEffect(() => { setTotal(quantity * PRICE); }, [quantity]);
  useEffect(() => log.flush());
  return <Line quantity={quantity} total={total} />;
}

function InRender({ quantity, log }: CartProps) {
  const total = quantity * PRICE;
  log.push(`render quantity=${quantity} total=${total}`);
  useEffect(() => log.flush());
  return <Line quantity={quantity} total={total} />;
}

export default function Fe07DerivedDemo() {
  const [log] = useState(() => createLog(8));
  const [mode, setMode] = useState<'effect' | 'render'>('effect');
  const [quantity, setQuantity] = useState(1);
  const restart = (m: 'effect' | 'render') => { setMode(m); setQuantity(1); log.clear(); };
  return (
    <div className="fek">
      <Choice label="total" value={mode} onChange={restart} options={[{ value: 'effect', en: 'State set in an effect', vi: 'State, set trong effect' }, { value: 'render', en: 'Computed in render', vi: 'Tính ngay khi render' }]} />
      <div className="fek-card"><pre>{mode === 'effect' ? `const [total, setTotal] = useState(0);
useEffect(() => {
  setTotal(quantity * 40);
}, [quantity]);` : 'const total = quantity * 40;'}</pre></div>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => setQuantity(quantity + 1)}><T en="Add one" vi="Thêm một cái" /></button>
        <button type="button" className="sd-btn" onClick={log.clear}><T en="Clear log" vi="Xóa log" /></button>
      </div>
      <div className="fek-cols two">
        <div className="fek-card">{mode === 'effect' ? <WithEffect key="e" quantity={quantity} log={log} /> : <InRender key="r" quantity={quantity} log={log} />}</div>
        <Fe07LogPanel log={log} />
      </div>
      <p className={mode === 'effect' ? 'fek-note bad' : 'fek-note good'} aria-live="polite">
        {mode === 'effect' ? <T en="One click, two renders. The first one puts the new quantity next to the old total into the DOM." vi="Một lần bấm, hai lần render. Lần đầu đưa vào DOM số lượng mới đi kèm tổng tiền cũ." /> : <T en="One click, one render, and the two numbers can never disagree." vi="Một lần bấm, một lần render, và hai con số không bao giờ lệch nhau được." />}
      </p>
    </div>
  );
}
