import { useState } from 'react';
import { makeInLoop, type LoopKind } from '../../utils/fe-js-language-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe04.css';

export default function Fe04LoopDemo() {
  const [kind, setKind] = useState<LoopKind>('var');
  const [called, setCalled] = useState<number | null>(null);
  const fns = makeInLoop(kind);
  const value = called === null ? null : fns[called]();
  return (
    <div className="fek">
      <Choice label="for (… i …)" value={kind} onChange={(k) => { setKind(k); setCalled(null); }} options={[{ value: 'var', en: 'var', vi: 'var' }, { value: 'let', en: 'let', vi: 'let' }]} />
      <pre className="fek04-code"><code>{`const fns = [];\nfor (${kind} i = 0; i < 3; i++) {\n  fns.push(() => i);\n}`}</code></pre>
      <div className="fek04-boxes">
        {kind === 'var'
          ? <span className={called === null ? 'fek04-var' : 'fek04-var on'}><T en="one i, shared" vi="một i dùng chung" /><strong>{fns[0]()}</strong></span>
          : fns.map((f, i) => <span key={i} className={called === i ? 'fek04-var on' : 'fek04-var'}><T en={`i of turn ${i}`} vi={`i của vòng ${i}`} /><strong>{f()}</strong></span>)}
      </div>
      <div className="fek-row">
        {fns.map((_, i) => (
          <button key={i} type="button" className={called === i ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={called === i} onClick={() => setCalled(i)}><code>fns[{i}]()</code></button>
        ))}
      </div>
      <p className={called === null ? 'fek-note' : kind === 'var' ? 'fek-note bad' : 'fek-note good'} aria-live="polite">
        {called === null && <T en="The loop has finished. Call the three functions one by one." vi="Vòng lặp chạy xong rồi. Giờ gọi thử từng hàm trong ba hàm." />}
        {called !== null && kind === 'var' && <T en={`Returns ${value}. All three read the same i, which the loop left at 3.`} vi={`Trả về ${value}. Cả ba cùng đọc một biến i, mà vòng lặp đã để nó ở 3.`} />}
        {called !== null && kind === 'let' && <T en={`Returns ${value}. let made a new i for each turn, and each function kept its own.`} vi={`Trả về ${value}. let tạo một i mới cho mỗi vòng, hàm nào giữ i của hàm đó.`} />}
      </p>
    </div>
  );
}
