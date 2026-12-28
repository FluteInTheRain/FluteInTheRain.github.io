import { useState } from 'react';
import { Choice, T } from './FeText.tsx';

const CODE = {
  div: '<div class="top">\n  <div class="links">…</div>\n</div>\n<div class="content">\n  <div class="title">Log in</div>\n  …\n</div>',
  tags: '<header>\n  <nav>…</nav>\n</header>\n<main>\n  <h1>Log in</h1>\n  …\n</main>',
};

export default function Fe02MeaningDemo() {
  const [kind, setKind] = useState<'div' | 'tags'>('div');
  return (
    <div className="fek">
      <Choice label="HTML" value={kind} onChange={setKind} options={[{ value: 'div', en: 'Only div', vi: 'Toàn div' }, { value: 'tags', en: 'Semantic tags', vi: 'Thẻ đúng nghĩa' }]} />
      <div className="fek-cols">
        <div className="fek-card"><b><T en="The code" vi="Code" /></b><pre>{CODE[kind]}</pre></div>
        <div className="fek-card">
          <b><T en="On the screen" vi="Trên màn hình" /></b>
          <div className="fek-page"><span><T en="Shop · Mugs · Plates" vi="Shop · Cốc · Đĩa" /></span><strong><T en="Log in" vi="Đăng nhập" /></strong></div>
        </div>
        <div className={kind === 'div' ? 'fek-card bad' : 'fek-card good'}>
          <b><T en="A screen reader can jump to" vi="Screen reader nhảy tới được" /></b>
          {kind === 'div'
            ? <p><T en="Nothing. It can only read from the top." vi="Không có gì. Chỉ đọc được từ trên xuống." /></p>
            : <ul><li><code>navigation</code></li><li><code>main</code></li><li><T en="heading level 1: Log in" vi="tiêu đề cấp 1: Đăng nhập" /></li></ul>}
        </div>
      </div>
      <p className={kind === 'div' ? 'fek-note bad' : 'fek-note good'} aria-live="polite">
        {kind === 'div'
          ? <T en="It looks right, but the page tells nothing about its parts." vi="Trông thì đúng, nhưng trang không cho biết phần nào là gì." />
          : <T en="Same screen, and now every part has a meaning." vi="Màn hình y hệt, nhưng giờ phần nào cũng có ý nghĩa." />}
      </p>
    </div>
  );
}
