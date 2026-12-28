import { useLayoutEffect, useRef, useState } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe06.css';

type Mode = 'controlled' | 'uncontrolled' | 'stuck';

const Field = ({ mode }: { mode: Mode }) => {
  const [code, setCode] = useState('SALE');
  const [read, setRead] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const out = useRef<HTMLElement>(null);
  const renders = useRef(0);
  // Counts commits without causing one.
  useLayoutEffect(() => { renders.current++; if (out.current) out.current.textContent = String(renders.current); });
  return (
    <>
      <label className="fek-input">
        <T en="Discount code" vi="Mã giảm giá" />
        {mode === 'uncontrolled'
          ? <input ref={input} className="fek06-field" defaultValue="SALE" autoComplete="off" spellCheck={false} />
          : <input ref={input} className="fek06-field" value={code} onChange={mode === 'controlled' ? (e) => setCode(e.target.value.toUpperCase()) : () => {}} autoComplete="off" spellCheck={false} />}
      </label>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => setRead(input.current?.value ?? '')}><T en="Read the field" vi="Đọc giá trị ô" /></button>
        <span className="fek06-count"><T en="renders:" vi="số lần render:" /> <b ref={out}>1</b></span>
      </div>
      <div className="fek-cols two">
        <div className="fek-card">
          <b><T en="React state" vi="State của React" /></b>
          {mode === 'uncontrolled' ? <T en="none for this field" vi="không có cho ô này" /> : <code className="fek06-code">code = "{code}"</code>}
        </div>
        <div className="fek-card">
          <b><T en="Last read from the DOM" vi="Lần đọc DOM gần nhất" /></b>
          {read === null ? <T en="not read yet" vi="chưa đọc" /> : <code className="fek06-code">"{read}"</code>}
        </div>
      </div>
    </>
  );
};

const NOTE: Record<Mode, { en: string; vi: string }> = {
  controlled: { en: 'Type small letters. They come out as capitals, and each change renders once: state decides what the field shows.', vi: 'Gõ chữ thường thử. Ra toàn chữ hoa, mỗi lần đổi là một lần render: ô hiện gì do state quyết định.' },
  uncontrolled: { en: 'Type, and the count of renders stays still. React learns the value only when you read the field.', vi: 'Gõ vào mà số lần render đứng yên. React chỉ biết giá trị khi bạn đọc ô.' },
  stuck: { en: 'Try to type. The handler never sets state, so React puts the old value back every time.', vi: 'Thử gõ xem. Handler không set state nên lần nào React cũng trả ô về giá trị cũ.' },
};

export default function Fe06InputDemo() {
  const [mode, setMode] = useState<Mode>('controlled');
  return (
    <div className="fek">
      <Choice label="input" value={mode} onChange={setMode} options={[{ value: 'controlled', en: 'Controlled', vi: 'Controlled' }, { value: 'uncontrolled', en: 'Uncontrolled', vi: 'Uncontrolled' }, { value: 'stuck', en: 'value, state never set', vi: 'value, không set state' }]} />
      <Field key={mode} mode={mode} />
      <p className={mode === 'stuck' ? 'fek-note bad' : 'fek-note'} aria-live="polite"><T {...NOTE[mode]} /></p>
    </div>
  );
}
