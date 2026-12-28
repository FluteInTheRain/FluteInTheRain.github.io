import { useEffect, useRef, useState } from 'react';
import '../../styles/fe03.css';
import { boxParts, type BoxSizing } from '../../utils/fe-css-demos.ts';
import { Choice, T } from './FeText.tsx';

const WIDTH = 180;

export default function Fe03BoxDemo() {
  const [sizing, setSizing] = useState<BoxSizing>('content-box');
  const [padding, setPadding] = useState(20);
  const [border, setBorder] = useState(5);
  const [measured, setMeasured] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const { content, total } = boxParts(sizing, WIDTH, padding, border);

  // The observer also fires when the hidden language half becomes visible.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const seen = new ResizeObserver(() => { if (el.offsetWidth) setMeasured(el.offsetWidth); });
    seen.observe(el, { box: 'border-box' });
    return () => seen.disconnect();
  }, []);

  const range = (label: string, value: number, max: number, set: (n: number) => void) => (
    <label className="fek03-range">
      <code>{label}</code>
      <input type="range" min={0} max={max} value={value} onChange={(e) => set(Number(e.target.value))} />
      <span>{value}px</span>
    </label>
  );
  return (
    <div className="fek">
      <Choice label="box-sizing" value={sizing} onChange={setSizing} options={[{ value: 'content-box', en: 'content-box', vi: 'content-box' }, { value: 'border-box', en: 'border-box', vi: 'border-box' }]} />
      {range('padding', padding, 32, setPadding)}
      {range('border', border, 10, setBorder)}
      <div className="fek03-floor">
        <div ref={box} className="fek03-box" style={{ boxSizing: sizing, width: WIDTH, padding, borderWidth: border }}>
          <span className="fek03-content">content {content}px</span>
        </div>
      </div>
      <p className={sizing === 'border-box' ? 'fek-note good' : 'fek-note'} aria-live="polite">
        <code>width: {WIDTH}px</code>.{' '}
        <T en={`Measured on screen: ${measured ?? total}px.`} vi={`Đo trên màn hình: ${measured ?? total}px.`} />{' '}
        {sizing === 'content-box'
          ? <T en={`Padding and border are added outside: ${content} + 2×${padding} + 2×${border} = ${total}. Switch to border-box.`} vi={`Padding và border cộng thêm bên ngoài: ${content} + 2×${padding} + 2×${border} = ${total}. Đổi sang border-box xem.`} />
          : <T en={`The outer size stays put and the content shrinks to ${content}px.`} vi={`Kích thước ngoài giữ nguyên, content co lại còn ${content}px.`} />}
      </p>
    </div>
  );
}
