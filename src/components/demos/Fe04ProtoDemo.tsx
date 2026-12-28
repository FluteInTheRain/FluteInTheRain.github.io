import { useState } from 'react';
import { LOOKUPS, lookup } from '../../utils/fe-js-language-demos.ts';
import { T } from './FeText.tsx';
import '../../styles/fe04.css';

export default function Fe04ProtoDemo() {
  const [prop, setProp] = useState<string>('name');
  const chain = lookup(prop);
  const hit = chain.find((l) => l.found);
  return (
    <div className="fek">
      <pre className="fek04-code"><code>{"class Animal { eat() {} }          // name is set in the constructor\nclass Dog extends Animal { bark() {} }\nconst rex = new Dog('Rex');"}</code></pre>
      <div className="fek-row" role="group" aria-label="property">
        {LOOKUPS.map((p) => (
          <button key={p} type="button" className={p === prop ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={p === prop} onClick={() => setProp(p)}><code>rex.{p}</code></button>
        ))}
      </div>
      <div className="fek04-boxes">
        {chain.map((l) => (
          <span key={l.label} className={l.found ? 'fek04-var on' : l.visited ? 'fek04-var' : 'fek04-var off'}>
            <strong>{l.label}</strong>
            {l.own.join(', ')}
          </span>
        ))}
        <span className={hit ? 'fek04-var off' : 'fek04-var'}><strong>null</strong><T en="end" vi="hết chuỗi" /></span>
      </div>
      <p className={hit ? 'fek-note good' : 'fek-note bad'} aria-live="polite">
        {hit
          ? <T en={`Read from left to right and found on ${hit.label}. The search stops there.`} vi={`Tìm từ trái sang phải, thấy ở ${hit.label}. Tới đó là dừng.`} />
          : <T en="No object in the chain has it, so the value is undefined. No error." vi="Không object nào trong chuỗi có nó, nên giá trị là undefined. Không có lỗi nào." />}
      </p>
    </div>
  );
}
