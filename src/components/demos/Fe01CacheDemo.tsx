import { useState } from 'react';
import { cssName, visit, type CachePolicy, type Source, type Version, type Visit } from '../../utils/fe-web-demos.ts';
import { Choice, T } from './FeText.tsx';

const SOURCE: Record<Source, { en: string; vi: string }> = {
  download: { en: '200, downloaded', vi: '200, tải về' },
  'not-modified': { en: '304, asked, then used the copy', vi: '304, hỏi lại rồi dùng bản sao' },
  cache: { en: 'from cache, no request', vi: 'lấy từ cache, không gửi request' },
};

export default function Fe01CacheDemo() {
  const [policy, setPolicy] = useState<CachePolicy>('long');
  const [server, setServer] = useState<Version>(1);
  const [last, setLast] = useState<Visit | null>(null);
  const reset = (p: CachePolicy) => { setPolicy(p); setServer(1); setLast(null); };
  const stale = last !== null && last.seen !== server;
  return (
    <div className="fek">
      <Choice label="CSS" value={policy} onChange={reset} options={[
        { value: 'long', en: 'app.css, one year', vi: 'app.css, một năm' },
        { value: 'ask', en: 'app.css, no-cache', vi: 'app.css, no-cache' },
        { value: 'hash', en: 'hash in the name, one year', vi: 'tên có hash, một năm' },
      ]} />
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => setLast(visit(policy, server, last?.seen ?? null))}><T en="Visit the page" vi="Mở trang" /></button>
        <button type="button" className="sd-btn" disabled={server === 2} onClick={() => setServer(2)}><T en="Release new CSS" vi="Ra bản CSS mới" /></button>
        <button type="button" className="sd-btn" onClick={() => reset(policy)}><T en="Start again" vi="Làm lại" /></button>
      </div>
      <div className="fek-cols">
        <div className="fek-card">
          <b><T en="On the server" vi="Trên server" /></b>
          <pre>{cssName(policy, server)}</pre>
          <span className={`fek-chip v${server}`}><T en={`version ${server}`} vi={`bản ${server}`} /></span>
        </div>
        <div className="fek-card">
          <b><T en="The last visit" vi="Lần mở gần nhất" /></b>
          {last ? (
            <dl>
              <dt>HTML</dt><dd><T {...SOURCE[last.html]} /></dd>
              <dt>CSS</dt><dd><T {...SOURCE[last.css]} /></dd>
            </dl>
          ) : <p><T en="Not visited yet" vi="Chưa mở lần nào" /></p>}
        </div>
        <div className="fek-card">
          <b><T en="The visitor sees" vi="Người dùng thấy" /></b>
          {last ? <span className={`fek-shop v${last.seen}`}><T en={`Buy (version ${last.seen})`} vi={`Mua (bản ${last.seen})`} /></span> : <p>–</p>}
        </div>
      </div>
      <p className={stale ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {last === null
          ? <T en="Visit the page, release new CSS, then visit again." vi="Mở trang, ra bản CSS mới, rồi mở lại." />
          : !stale
            ? <T en="The visitor has the current version." vi="Người dùng đang thấy bản mới nhất." />
            : policy === 'long'
              ? <T en="The visitor still has the old version. Visiting again does not help: the browser does not ask." vi="Người dùng vẫn thấy bản cũ. Mở lại cũng vậy, vì trình duyệt không hỏi server." />
              : <T en="New CSS is out. Visit again to see what happens." vi="Đã có CSS mới. Mở lại trang xem sao." />}
      </p>
    </div>
  );
}
