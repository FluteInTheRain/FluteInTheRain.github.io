import { useState } from 'react';
import '../../styles/fe03.css';
import { renderSteps, type Animated, type Step } from '../../utils/fe-css-demos.ts';
import { Choice, T } from './FeText.tsx';

const stepText: Record<Step, { name: string; en: string; vi: string }> = {
  layout: { name: 'Layout', en: 'sizes and positions', vi: 'kích thước, vị trí' },
  paint: { name: 'Paint', en: 'pixels of each layer', vi: 'pixel của từng lớp' },
  composite: { name: 'Composite', en: 'layers put together', vi: 'ghép các lớp' },
};

const notes: Record<Animated, { en: string; vi: string }> = {
  transform: { en: 'Only the drawn box moves. The neighbour stays, and may be covered.', vi: 'Chỉ cái box đã vẽ di chuyển. Hàng xóm đứng yên và có thể bị che.' },
  'margin-left': { en: 'The neighbour is pushed along, so positions are recalculated on every frame.', vi: 'Hàng xóm bị đẩy theo, nên khung hình nào cũng phải tính lại vị trí.' },
  background: { en: 'Nothing moves, so layout is skipped, but the box has to be painted again.', vi: 'Không gì di chuyển nên bỏ qua layout, nhưng box phải được vẽ lại.' },
};

export default function Fe03MoveDemo() {
  const [property, setProperty] = useState<Animated>('transform');
  const [moved, setMoved] = useState(false);
  const redo = renderSteps(property);
  return (
    <div className="fek">
      <Choice label="transition" value={property} onChange={(p) => { setProperty(p); setMoved(false); }} options={(Object.keys(notes) as Animated[]).map((p) => ({ value: p, en: p, vi: p }))} />
      <div className="fek-row">
        <button type="button" className="sd-btn" aria-pressed={moved} onClick={() => setMoved(!moved)}>
          {moved ? <T en="Change it back" vi="Đổi lại" /> : <T en="Change it" vi="Đổi giá trị" />}
        </button>
      </div>
      <div className={moved ? `fek03-lane on-${property}` : 'fek03-lane'}>
        <span className="mover">A</span>
        <span>B</span>
      </div>
      <ol className="fek-steps">
        {(Object.keys(stepText) as Step[]).map((s) => (
          <li key={s} className={redo.includes(s) ? 'on' : undefined}>
            <b>{stepText[s].name}</b>
            <small><T en={redo.includes(s) ? stepText[s].en : 'usually skipped'} vi={redo.includes(s) ? stepText[s].vi : 'thường được bỏ qua'} /></small>
          </li>
        ))}
      </ol>
      <p className="fek-note" aria-live="polite"><T en={notes[property].en} vi={notes[property].vi} /></p>
    </div>
  );
}
