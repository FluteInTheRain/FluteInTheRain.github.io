import { useState } from 'react';
import { combine, COMBINATORS, type Combinator, type Input } from '../../utils/fe-js-browser-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe05.css';

const START: Input[] = [{ name: 'product', ms: 2000, ok: true }, { name: 'reviews', ms: 1000, ok: false }, { name: 'stock', ms: 3000, ok: true }];
const MAX = 3000;

export default function Fe05PromiseDemo() {
  const [kind, setKind] = useState<Combinator>('all');
  const [inputs, setInputs] = useState(START);
  const set = (i: number, patch: Partial<Input>) => setInputs(inputs.map((x, n) => (n === i ? { ...x, ...patch } : x)));
  const result = combine(kind, inputs);
  const running = inputs.filter((i) => i.ms > result.at).map((i) => i.name);
  return (
    <div className="fek">
      <Choice label="Promise" value={kind} onChange={setKind} options={COMBINATORS.map((c) => ({ value: c, en: c, vi: c }))} />
      {inputs.map((input, i) => (
        <div key={input.name} className="fek05-req" role="group" aria-label={input.name}>
          <code>{input.name}</code>
          {[1000, 2000, 3000].map((ms) => (
            <button key={ms} type="button" className={input.ms === ms ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={input.ms === ms} onClick={() => set(i, { ms })}>{ms / 1000}s</button>
          ))}
          <button type="button" className="sd-btn" onClick={() => set(i, { ok: !input.ok })}>{input.ok ? <T en="succeeds" vi="thành công" /> : <T en="fails" vi="bị lỗi" />}</button>
        </div>
      ))}
      <div className="fek05-lanes">
        {inputs.map((input) => (
          <div key={input.name} className="fek05-lane">
            <code>{input.name}</code>
            <div className="fek05-track">
              <span className={input.ok ? 'fek05-bar' : 'fek05-bar bad'} style={{ width: `${(input.ms / MAX) * 100}%` }} />
              <span className="fek05-mark" style={{ left: `${(result.at / MAX) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className={result.status === 'fulfilled' ? 'fek-card good' : 'fek-card bad'}>
        <b><code>{`Promise.${kind}`}</code> <T en="settles at" vi="settle ở giây" /> {result.at / 1000}{' '}<span data-lang-en>s</span></b>
        <pre>{`${result.status}: ${result.value}`}</pre>
      </div>
      <p className="fek-note" aria-live="polite">
        {running.length
          ? <><T en="The line marks the answer. Still running after it, with the result ignored:" vi="Vạch đứng là lúc có kết quả. Vẫn chạy tiếp sau đó, kết quả bị bỏ qua:" /> <code>{running.join(', ')}</code></>
          : <T en="This answer comes only when the slowest request has finished. Make the requests fail or change their speed." vi="Kết quả chỉ có khi request chậm nhất đã xong. Thử cho request bị lỗi hoặc đổi tốc độ." />}
      </p>
    </div>
  );
}
