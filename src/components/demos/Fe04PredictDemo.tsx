import { useState } from 'react';
import { CARDS, show } from '../../utils/fe-js-language-demos.ts';
import { T } from './FeText.tsx';
import '../../styles/fe04.css';

export default function Fe04PredictDemo() {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const card = CARDS[at];
  const real = picked === null ? null : show(card.run());
  const go = (step: number) => { setAt((at + step + CARDS.length) % CARDS.length); setPicked(null); };
  return (
    <div className="fek">
      <pre className="fek04-code"><code>{card.code}</code></pre>
      <div className="fek-row" role="group" aria-label={card.code}>
        {card.options.map((o) => (
          <button key={o} type="button" className={o === picked ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={o === picked} onClick={() => setPicked(o)}>
            <code>{o}</code>
          </button>
        ))}
      </div>
      <p className={real === null ? 'fek-note' : real === picked ? 'fek-note good' : 'fek-note bad'} aria-live="polite">
        {real === null ? (
          <T en="Say the answer to yourself first, then pick it." vi="Tự nhẩm đáp án trước, rồi mới bấm chọn." />
        ) : (
          <>
            {real === picked ? <T en="Right. " vi="Đúng rồi. " /> : <T en="Not quite. " vi="Chưa đúng. " />}
            <T en={`The result is ${real}. ${card.why.en}`} vi={`Kết quả là ${real}. ${card.why.vi}`} />
          </>
        )}
      </p>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => go(-1)}><T en="Previous" vi="Câu trước" /></button>
        <button type="button" className="sd-btn" onClick={() => go(1)}><T en="Next" vi="Câu sau" /></button>
        <span className="fek04-count">{at + 1} / {CARDS.length}</span>
      </div>
    </div>
  );
}
