import { useState } from 'react';
import { compareOrigins, type OriginPart } from '../../utils/fe-web-demos.ts';
import { T } from './FeText.tsx';

const BASE = 'https://shop.example';
const SAMPLES = ['https://shop.example/cart', 'http://shop.example', 'https://api.shop.example', 'https://shop.example:8443', 'https://shop.example:443'];
const show = (p: OriginPart, v: string) => (p.part === 'port' && v === '' ? <T en="default" vi="mặc định" /> : v);

export default function Fe01OriginDemo() {
  const [url, setUrl] = useState(SAMPLES[2]);
  const parts = compareOrigins(BASE, url.trim());
  const same = parts?.every((p) => p.same);
  return (
    <div className="fek">
      <div className="fek-row">
        {SAMPLES.map((s) => (
          <button key={s} type="button" className={s === url ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={s === url} onClick={() => setUrl(s)}><code>{s.replace('https://shop.example', '…')}</code></button>
        ))}
      </div>
      <label className="fek-input">
        <T en="Or type a URL" vi="Hoặc tự gõ một URL" />
        <input type="url" value={url} spellCheck={false} onChange={(e) => setUrl(e.target.value)} />
      </label>
      {parts && (
        <div className="fek-cols">
          {parts.map((p) => (
            <div key={p.part} className={p.same ? 'fek-card good' : 'fek-card bad'}>
              <b>{p.part} {p.same ? '✓' : '✕'}</b>
              <p><code>{show(p, p.base)}</code></p>
              <p><code>{show(p, p.other)}</code></p>
            </div>
          ))}
        </div>
      )}
      <p className={parts === null ? 'fek-note' : same ? 'fek-note good' : 'fek-note bad'} aria-live="polite">
        {parts === null
          ? <T en="Type a full URL that starts with http:// or https://." vi="Hãy gõ URL đầy đủ, bắt đầu bằng http:// hoặc https://." />
          : same
            ? <T en="Same origin as https://shop.example: the script may read the response." vi="Cùng origin với https://shop.example: script được đọc response." />
            : <T en="Different origin: the script may read the response only if CORS allows it." vi="Khác origin: script chỉ được đọc response khi CORS cho phép." />}
      </p>
    </div>
  );
}
