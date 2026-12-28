import { useState } from 'react';
import { CONTROLS, type Control } from '../../utils/fe-html-demos.ts';
import { T } from './FeText.tsx';

const KINDS: { id: Control; en: string; vi: string }[] = [
  { id: 'div', en: 'div', vi: 'div' },
  { id: 'role', en: '+ role', vi: '+ role' },
  { id: 'tabindex', en: '+ tabindex', vi: '+ tabindex' },
  { id: 'button', en: 'a real button', vi: 'button thật' },
];

export default function Fe02KeyboardDemo() {
  const [kind, setKind] = useState<Control>('div');
  const [presses, setPresses] = useState(0);
  const facts = CONTROLS[kind];
  const press = () => setPresses((n) => n + 1);
  const text = <T en="Show" vi="Hiện" />;
  const checks = [
    { ok: true, en: 'Works with a mouse', vi: 'Bấm chuột được' },
    { ok: facts.announced, en: 'Announced as a button', vi: 'Được đọc là nút' },
    { ok: facts.inTabOrder, en: 'Reached with Tab', vi: 'Tab tới được' },
    { ok: facts.keysWork, en: 'Pressed with Enter or Space', vi: 'Nhấn Enter, Space được' },
  ];
  return (
    <div className="fek">
      <div className="fek-row">
        {KINDS.map((k) => (
          <button key={k.id} type="button" className={k.id === kind ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={k.id === kind} onClick={() => { setKind(k.id); setPresses(0); }}><T en={k.en} vi={k.vi} /></button>
        ))}
      </div>
      <div className="fek-cols two">
        <div className="fek-card">
          <b><code>{facts.code}</code></b>
          <div className="fek-try">
            <input aria-label="1" placeholder="1" size={3} />
            {/* deliberately incomplete controls: this demo is about what each one lacks */}
            {kind === 'div' && <div className="fek-ctl" onClick={press}>{text}</div>}
            {kind === 'role' && <div className="fek-ctl" role="button" onClick={press}>{text}</div>}
            {kind === 'tabindex' && <div className="fek-ctl" role="button" tabIndex={0} onClick={press}>{text}</div>}
            {kind === 'button' && <button type="button" className="fek-ctl" onClick={press}>{text}</button>}
            <input aria-label="2" placeholder="2" size={3} />
          </div>
          <p aria-live="polite"><T en={`Pressed: ${presses}`} vi={`Số lần bấm: ${presses}`} /></p>
        </div>
        <div className={facts.keysWork ? 'fek-card good' : 'fek-card'}>
          <ul className="fek-checks">
            {checks.map((c) => <li key={c.en} className={c.ok ? 'ok' : 'no'}><span aria-hidden="true">{c.ok ? '✓' : '✕'}</span> <T en={c.en} vi={c.vi} /></li>)}
          </ul>
        </div>
      </div>
      <p className="fek-note"><T en="Click into box 1, press Tab, then Enter. See whether you land on Show and whether the count goes up." vi="Bấm vào ô 1, nhấn Tab rồi Enter. Xem có dừng ở nút Hiện không, và số đếm có tăng không." /></p>
    </div>
  );
}
