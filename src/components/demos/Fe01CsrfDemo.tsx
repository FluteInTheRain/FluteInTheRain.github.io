import { useState } from 'react';
import { cookieSent, csrf, type CsrfCase, type CsrfResult } from '../../utils/fe-web-demos.ts';
import { Choice, T } from './FeText.tsx';

const NOTE: Record<CsrfResult, { en: string; vi: string }> = {
  changed: { en: 'The email is changed. The shop saw a valid cookie and asked for nothing else.', vi: 'Email bị đổi. Shop thấy cookie hợp lệ và không đòi thêm gì.' },
  'no-token': { en: 'Refused. The cookie arrived, but evil.example does not know the token.', vi: 'Bị từ chối. Cookie có tới, nhưng evil.example không biết token.' },
  'no-cookie': { en: 'Refused. The browser kept the cookie back, so the shop sees a stranger.', vi: 'Bị từ chối. Trình duyệt giữ cookie lại, nên shop chỉ thấy một người lạ.' },
  'page-opened': { en: 'The shop opens with you logged in. Nothing changes, as long as a GET never changes data.', vi: 'Shop mở ra và bạn vẫn đăng nhập. Không có gì thay đổi, miễn là GET không làm thay đổi dữ liệu.' },
};

export default function Fe01CsrfDemo() {
  const [c, setC] = useState<CsrfCase>({ trigger: 'form', sameSite: 'None', token: false });
  const result = csrf(c);
  const sent = cookieSent(c);
  return (
    <div className="fek">
      <Choice label="evil.example" value={c.trigger} onChange={(trigger) => setC({ ...c, trigger })} options={[{ value: 'form', en: 'sends a hidden form (POST)', vi: 'tự gửi form ẩn (POST)' }, { value: 'link', en: 'shows a link (GET)', vi: 'đặt một link (GET)' }]} />
      <Choice label="SameSite" value={c.sameSite} onChange={(sameSite) => setC({ ...c, sameSite })} options={[{ value: 'None', en: 'None', vi: 'None' }, { value: 'Lax', en: 'Lax', vi: 'Lax' }]} />
      <Choice label="CSRF token" value={c.token ? 'yes' : 'no'} onChange={(v) => setC({ ...c, token: v === 'yes' })} options={[{ value: 'no', en: 'Not checked', vi: 'Không kiểm tra' }, { value: 'yes', en: 'Checked', vi: 'Có kiểm tra' }]} />
      <div className="fek-cols two">
        <div className="fek-card">
          <b><T en="Request that reaches the shop" vi="Request tới shop" /></b>
          <pre>{c.trigger === 'form' ? 'POST /change-email' : 'GET /products/42'}{'\n'}<span className={sent ? 'hit' : 'miss'}>{sent ? 'Cookie: session=k3f9' : '(no cookie)'}</span></pre>
        </div>
        <div className={result === 'changed' ? 'fek-card bad' : 'fek-card good'}>
          <b><T en="Your account email" vi="Email tài khoản của bạn" /></b>
          <pre>{result === 'changed' ? 'attacker@evil.example' : 'you@mail.example'}</pre>
        </div>
      </div>
      <p className={result === 'changed' ? 'fek-note bad' : 'fek-note good'} aria-live="polite"><T {...NOTE[result]} /></p>
    </div>
  );
}
