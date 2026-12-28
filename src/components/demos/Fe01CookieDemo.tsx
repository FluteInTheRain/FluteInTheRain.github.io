import { useState } from 'react';
import { exchange, type CookieAction, type Exchange } from '../../utils/fe-web-demos.ts';
import { T } from './FeText.tsx';

export default function Fe01CookieDemo() {
  const [last, setLast] = useState<Exchange>(() => exchange('open', false));
  const send = (action: CookieAction) => setLast(exchange(action, last.hasCookie));
  return (
    <div className="fek">
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => send('open')}><T en="Open another product" vi="Mở sản phẩm khác" /></button>
        <button type="button" className="sd-btn" onClick={() => send('login')}><T en="Log in" vi="Đăng nhập" /></button>
        <button type="button" className="sd-btn" disabled={!last.hasCookie} onClick={() => setLast(exchange('open', false))}><T en="Delete the cookie and reload" vi="Xóa cookie rồi tải lại" /></button>
      </div>
      <div className="fek-cols">
        <div className="fek-card">
          <b><T en="Kept by the browser" vi="Trình duyệt đang giữ" /></b>
          {last.hasCookie ? <pre>session=k3f9</pre> : <p><T en="No cookie" vi="Chưa có cookie" /></p>}
        </div>
        <div className="fek-card">
          <b><T en="Last request" vi="Request vừa gửi" /></b>
          <pre>{last.request.map((l) => <span key={l} className={l.startsWith('Cookie') ? 'hit' : ''}>{l}{'\n'}</span>)}</pre>
        </div>
        <div className="fek-card">
          <b><T en="Server's reply" vi="Server trả lời" /></b>
          <pre>{last.response.map((l) => <span key={l} className={l.startsWith('Set-Cookie') ? 'hit' : ''}>{l}{'\n'}</span>)}</pre>
        </div>
      </div>
      <p className={last.loggedIn ? 'fek-note good' : 'fek-note'} aria-live="polite">
        {last.loggedIn
          ? <T en="The server sees: user 7." vi="Server nhận ra: đây là user số 7." />
          : <T en="The server sees: a stranger." vi="Server chỉ thấy: một người lạ." />}
      </p>
    </div>
  );
}
