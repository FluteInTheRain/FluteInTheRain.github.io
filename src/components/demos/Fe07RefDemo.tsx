import { useRef, useState } from 'react';
import { T } from './FeText.tsx';
import '../../styles/fe07.css';

export default function Fe07RefDemo() {
  const [state, setState] = useState(0);
  const box = useRef(0);
  const live = useRef<HTMLElement>(null);
  const [touched, setTouched] = useState(false);
  const addRef = () => {
    box.current += 1;
    if (live.current) live.current.textContent = String(box.current); // writes to the DOM without a render
  };
  // Reading a ref while rendering breaks the rules. It is done here on purpose, to show what goes wrong.
  const painted = box.current;
  return (
    <div className="fek">
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={addRef}>ref.current += 1</button>
        <button type="button" className="sd-btn" onClick={() => { setState(state + 1); setTouched(true); }}>setState(state + 1)</button>
      </div>
      <div className="fek-cols two">
        <div className="fek-card">
          <b><T en="Drawn by the last render" vi="Do lần render gần nhất vẽ ra" /></b>
          <p><code>state</code>: <strong>{state}</strong></p>
          <p><code>ref.current</code>: <strong>{painted}</strong></p>
        </div>
        <div className="fek-card">
          <b><T en="What the ref holds right now" vi="Giá trị ref đang giữ lúc này" /></b>
          <p><code>ref.current</code>: <strong ref={live}>0</strong></p>
        </div>
      </div>
      <p className="fek-note" aria-live="polite">
        {!touched && <T en="Press the ref button three times. The left card does not move. Then press setState." vi="Bấm nút ref ba lần. Thẻ bên trái không nhúc nhích. Sau đó bấm setState." />}
        {touched && <T en="setState caused a render, and only then did the left card catch up with the ref. A ref never asks React to draw." vi="setState làm component render, lúc đó thẻ bên trái mới bắt kịp ref. Ref thì không bao giờ bảo React vẽ lại." />}
      </p>
    </div>
  );
}
