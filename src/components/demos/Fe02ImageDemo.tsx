import { useEffect, useState } from 'react';
import { Choice, T } from './FeText.tsx';

export default function Fe02ImageDemo() {
  const [sized, setSized] = useState<'no' | 'yes'>('no');
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done'>('idle');
  useEffect(() => {
    if (phase !== 'loading') return;
    const timer = setTimeout(() => setPhase('done'), 1500);
    return () => clearTimeout(timer);
  }, [phase]);
  const done = phase === 'done';
  return (
    <div className="fek">
      <Choice label="width, height" value={sized} onChange={(v) => { setSized(v); setPhase('idle'); }} options={[{ value: 'no', en: 'Missing', vi: 'Không ghi' }, { value: 'yes', en: 'Written', vi: 'Có ghi' }]} />
      <div className="fek-row"><button type="button" className="sd-btn" disabled={phase === 'loading'} onClick={() => setPhase('loading')}><T en="Load the page" vi="Tải trang" /></button></div>
      <div className="fek-load">
        <div className="fek-page">
          {done
            ? <div className="fek-banner"><T en="Free delivery this week" vi="Tuần này miễn phí giao hàng" /></div>
            : sized === 'yes' && <div className="fek-banner empty"><T en="space kept" vi="chỗ chừa sẵn" /></div>}
          <strong><T en="Log in" vi="Đăng nhập" /></strong>
          <span>Email</span>
          <span className="fek-ctl"><T en="Log in" vi="Đăng nhập" /></span>
        </div>
      </div>
      <p className={done ? (sized === 'yes' ? 'fek-note good' : 'fek-note bad') : 'fek-note'} aria-live="polite">
        {phase === 'idle' && <T en="Load the page and keep your eyes on the button." vi="Bấm tải trang và để mắt vào cái nút." />}
        {phase === 'loading' && <T en="The text is here. The image is still on its way." vi="Chữ đã hiện. Ảnh vẫn đang tải." />}
        {done && sized === 'no' && <T en="The image arrived and pushed the button down." vi="Ảnh vừa về và đẩy cái nút xuống." />}
        {done && sized === 'yes' && <T en="The image filled the space kept for it. Nothing moved." vi="Ảnh lấp vào chỗ đã chừa. Không có gì bị xê dịch." />}
      </p>
    </div>
  );
}
