import { useState } from 'react';
import { T } from './FeText.tsx';

const CHANGES = {
  none: { layout: false, en: 'Pick a change and see which steps run again.', vi: 'Chọn một thay đổi để xem bước nào phải chạy lại.' },
  review: { layout: true, en: 'A new element needs space, so everything below it may move.', vi: 'Có phần tử mới là cần thêm chỗ, những gì ở dưới có thể bị đẩy đi.' },
  hide: { layout: true, en: 'The price leaves the render tree, and the button moves up. It is still in the DOM.', vi: 'Giá rời khỏi render tree nên nút bấm dồn lên. Nó vẫn còn trong DOM.' },
  width: { layout: true, en: 'A new width means new sizes and positions.', vi: 'Chiều rộng mới thì kích thước và vị trí phải tính lại.' },
  color: { layout: false, en: 'Nothing changes size or place, so layout is skipped.', vi: 'Không gì đổi kích thước hay vị trí, nên bỏ qua layout.' },
} as const;
type Change = keyof typeof CHANGES;
const BUTTONS: { id: Change; en: string; vi: string }[] = [
  { id: 'review', en: 'Add a review', vi: 'Thêm đánh giá' },
  { id: 'hide', en: 'Price: display none', vi: 'Giá: display none' },
  { id: 'width', en: 'Make it wider', vi: 'Tăng chiều rộng' },
  { id: 'color', en: 'Change the text colour', vi: 'Đổi màu chữ' },
];

export default function Fe01RenderDemo() {
  const [change, setChange] = useState<Change>('none');
  const c = CHANGES[change];
  const active = change !== 'none';
  const steps = [
    { name: 'render tree', on: active },
    { name: 'layout', on: c.layout },
    { name: 'paint', on: active },
  ];
  return (
    <div className="fek">
      <div className="fek-row">
        {BUTTONS.map((b) => (
          <button key={b.id} type="button" className={b.id === change ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={b.id === change} onClick={() => setChange(b.id === change ? 'none' : b.id)}><T en={b.en} vi={b.vi} /></button>
        ))}
      </div>
      <div className="fek-render">
        <div className={`fek-product ${change}`}>
          <strong><T en="Blue mug" vi="Cốc xanh" /></strong>
          {change !== 'hide' && <span>120.000 ₫</span>}
          {change === 'review' && <em><T en="An: Nice mug!" vi="An: Cốc đẹp lắm!" /></em>}
          <i><T en="Buy" vi="Mua" /></i>
        </div>
        <ol className="fek-steps">
          {steps.map((s) => (
            <li key={s.name} className={s.on ? 'on' : ''}><b>{s.name}</b><small>{s.on ? <T en="runs again" vi="chạy lại" /> : active ? <T en="skipped" vi="bỏ qua" /> : '–'}</small></li>
          ))}
        </ol>
      </div>
      <p className="fek-note" aria-live="polite"><T en={c.en} vi={c.vi} /></p>
    </div>
  );
}
