import { useState } from 'react';
import { scopeCode, scopeSteps, type Kind } from '../../utils/fe-js-language-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe04.css';

// Index in scopeCode() of the line each step is standing on.
const AT = [1, 2, 3, 4];

export default function Fe04ScopeDemo() {
  const [kind, setKind] = useState<Kind>('let');
  const [step, setStep] = useState(0);
  const steps = scopeSteps(kind);
  const now = steps[step];
  const failed = now.printed.includes('ReferenceError');
  return (
    <div className="fek">
      <Choice label="inner size" value={kind} onChange={(k) => { setKind(k); setStep(0); }} options={[{ value: 'var', en: 'var', vi: 'var' }, { value: 'let', en: 'let', vi: 'let' }, { value: 'none', en: 'none', vi: 'không khai báo' }]} />
      <pre className="fek04-code">
        {scopeCode(kind).map((l, i) => <span key={i} className={i === AT[now.line - 1] ? 'line on' : 'line'}>{l}</span>)}
      </pre>
      <div className="fek-cols two">
        <div className="fek-card">
          <b><T en="size inside show()" vi="size bên trong show()" /></b>
          <p><code>{now.inner === 'tdz' ? 'TDZ' : now.inner ?? '—'}</code></p>
        </div>
        <div className={failed ? 'fek-card bad' : 'fek-card'}>
          <b><T en="Console" vi="Console" /></b>
          <pre>{now.printed.join('\n') || ' '}</pre>
        </div>
      </div>
      <p className={failed ? 'fek-note bad' : 'fek-note'} aria-live="polite"><T en={now.note.en} vi={now.note.vi} /></p>
      <div className="fek-row">
        <button type="button" className="sd-btn" disabled={step === 0} onClick={() => setStep(step - 1)}><T en="Back" vi="Lùi" /></button>
        <button type="button" className="sd-btn" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}><T en="Next step" vi="Bước tiếp" /></button>
        <span className="fek04-count">{step + 1} / {steps.length}</span>
      </div>
    </div>
  );
}
