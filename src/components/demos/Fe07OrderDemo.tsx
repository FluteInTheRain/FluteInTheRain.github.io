import { useState } from 'react';
import { readSlots } from '../../utils/fe-react-hooks-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe07.css';

type YesNo = 'true' | 'false';
const CODE = {
  inside: `const [name] = useState('An');
if (discount) {
  const [code] = useState('SALE');
}
const [qty] = useState(2);`,
  top: `const [name] = useState('An');
const [code] = useState('SALE');
const [qty] = useState(2);`,
};

export default function Fe07OrderDemo() {
  const [place, setPlace] = useState<'inside' | 'top'>('inside');
  const [first, setFirst] = useState<YesNo>('true');
  const [next, setNext] = useState<YesNo>('true');
  const run = readSlots(first === 'true', next === 'true', place === 'inside');
  const bool = [{ value: 'true' as const, en: 'true', vi: 'true' }, { value: 'false' as const, en: 'false', vi: 'false' }];
  return (
    <div className="fek">
      <Choice label="useState" value={place} onChange={setPlace} options={[{ value: 'inside', en: 'One call inside if', vi: 'Một lời gọi nằm trong if' }, { value: 'top', en: 'All at top level', vi: 'Tất cả ở cấp ngoài cùng' }]} />
      <Choice label="discount #1" value={first} onChange={setFirst} options={bool} />
      <Choice label="discount #2" value={next} onChange={setNext} options={bool} />
      <div className="fek-card"><pre>{CODE[place]}</pre></div>
      <div className="fek-cols two">
        <div className="fek-card">
          <b><T en="Kept by React after render 1" vi="React giữ lại sau lần render 1" /></b>
          <ol className="fek07-slots">{run.slots.map((v, i) => <li key={i}><code>slot {i}: {v}</code></li>)}</ol>
        </div>
        <div className={run.error ? 'fek-card bad' : 'fek-card good'}>
          <b><T en="What render 2 receives" vi="Lần render 2 nhận được gì" /></b>
          <ol className="fek07-slots">{run.reads.map((r) => <li key={r.name}><code>{r.name} = {r.value ?? '?'}</code></li>)}</ol>
        </div>
      </div>
      <p className={run.error ? 'fek-note bad' : 'fek-note good'} aria-live="polite">
        {run.error === 'fewer' && <T en="The call for code was skipped, so qty was handed the slot of code. React stops here with “Rendered fewer hooks than expected”." vi="Lời gọi của code bị bỏ qua, nên qty nhận nhầm slot của code. Tới đây React dừng và báo “Rendered fewer hooks than expected”." />}
        {run.error === 'more' && <T en="A call appeared that had no place in render 1, so every call after name is shifted. React stops with “Rendered more hooks than during the previous render”." vi="Xuất hiện một lời gọi mà lần render 1 không có, nên mọi lời gọi sau name đều bị lệch. React dừng và báo “Rendered more hooks than during the previous render”." />}
        {!run.error && <T en="Every call found its own slot. Now change only one of the two discount values." vi="Lời gọi nào cũng tìm đúng slot của mình. Giờ thử đổi riêng một trong hai giá trị discount." />}
      </p>
    </div>
  );
}
