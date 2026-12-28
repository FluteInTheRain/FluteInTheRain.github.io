import { useState } from 'react';
import { arraySteps, ITEMS, METHOD_CODE, type Method } from '../../utils/fe-js-language-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe04.css';

export default function Fe04ArrayDemo() {
  const [method, setMethod] = useState<Method>('map');
  const [done, setDone] = useState(0);
  const { start, steps, result } = arraySteps(method);
  const now = done ? steps[done - 1] : null;
  const end = done === steps.length;
  return (
    <div className="fek">
      <Choice label="method" value={method} onChange={(m) => { setMethod(m); setDone(0); }} options={[{ value: 'map', en: 'map', vi: 'map' }, { value: 'filter', en: 'filter', vi: 'filter' }, { value: 'reduce', en: 'reduce', vi: 'reduce' }]} />
      <pre className="fek04-code"><code>{METHOD_CODE[method]}</code></pre>
      <div className="fek04-boxes">
        {ITEMS.map((it, i) => (
          <span key={it.name} className={now?.index === i ? 'fek04-var on' : 'fek04-var'}>
            <strong>{it.name}</strong>price {it.price} · qty {it.qty}
          </span>
        ))}
      </div>
      <div className="fek-cols two">
        <div className="fek-card"><b><T en="The callback returned" vi="Callback trả về" /></b><p><code>{now?.returned ?? '—'}</code></p></div>
        <div className={end ? 'fek-card good' : 'fek-card'}><b>{method === 'reduce' ? <code>sum</code> : <T en="New array" vi="Mảng mới" />}</b><p><code>{end ? result : now?.soFar ?? start}</code></p></div>
      </div>
      <p className={end ? 'fek-note good' : 'fek-note'} aria-live="polite">
        {!done && <T en="Press the step button and watch what one call of the callback adds." vi="Bấm từng bước để xem mỗi lần gọi callback thêm gì vào kết quả." />}
        {done > 0 && !end && method === 'map' && <T en="map keeps whatever the callback returns, one result per element." vi="map giữ lại đúng thứ callback trả về, mỗi phần tử một kết quả." />}
        {done > 0 && !end && method === 'filter' && <T en="filter keeps the element itself when the callback returns something truthy." vi="Callback trả về truthy thì filter giữ lại chính phần tử đó." />}
        {done > 0 && !end && method === 'reduce' && <T en="What the callback returns becomes sum in the next call." vi="Callback trả về gì thì lần gọi sau sum bằng cái đó." />}
        {end && <T en="Done. items itself has not changed." vi="Xong. Mảng items vẫn y nguyên." />}
      </p>
      <div className="fek-row">
        <button type="button" className="sd-btn" disabled={end} onClick={() => setDone(done + 1)}><T en="Next element" vi="Phần tử tiếp" /></button>
        <button type="button" className="sd-btn" onClick={() => setDone(0)}><T en="Reset" vi="Làm lại" /></button>
      </div>
    </div>
  );
}
