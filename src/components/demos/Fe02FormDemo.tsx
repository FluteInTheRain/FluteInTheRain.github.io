import { useState, type FormEvent } from 'react';
import { submittedLines } from '../../utils/fe-html-demos.ts';
import { Choice, T } from './FeText.tsx';

type YesNo = 'yes' | 'no';

// A real form: the browser itself does the validation, the label clicks and the choice of what to send.
export default function Fe02FormDemo() {
  const [label, setLabel] = useState<YesNo>('yes');
  const [name, setName] = useState<YesNo>('yes');
  const [typed, setTyped] = useState<YesNo>('yes');
  const [shown, setShown] = useState(false);
  const [sent, setSent] = useState<{ lines: string[]; byShow: boolean } | null>(null);
  const change = <V,>(set: (v: V) => void) => (v: V) => { set(v); setSent(null); };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const by = (e.nativeEvent as SubmitEvent).submitter;
    setSent({ lines: submittedLines(new FormData(e.currentTarget).entries()), byShow: by?.dataset.role === 'show' });
  };
  const noEmail = sent !== null && !sent.lines.some((l) => l.startsWith('email='));
  return (
    <div className="fek">
      <Choice label="<label>" value={label} onChange={change(setLabel)} options={[{ value: 'yes', en: 'Yes', vi: 'Có' }, { value: 'no', en: 'Placeholder only', vi: 'Chỉ có placeholder' }]} />
      <Choice label="name=&quot;email&quot;" value={name} onChange={change(setName)} options={[{ value: 'yes', en: 'Yes', vi: 'Có' }, { value: 'no', en: 'Forgotten', vi: 'Quên ghi' }]} />
      <Choice label="type=&quot;button&quot;" value={typed} onChange={change(setTyped)} options={[{ value: 'yes', en: 'Yes', vi: 'Có' }, { value: 'no', en: 'Forgotten', vi: 'Quên ghi' }]} />
      <div className="fek-cols two">
        <form className="fek-card fek-form" onSubmit={submit} autoComplete="off">
          {label === 'yes' && <label htmlFor="fe02-email">Email</label>}
          <input key={`e-${label}`} id="fe02-email" type="email" required defaultValue={label === 'yes' ? 'an@mail.example' : ''} placeholder={label === 'yes' ? undefined : 'Email'} name={name === 'yes' ? 'email' : undefined} />
          {label === 'yes' && <label htmlFor="fe02-pass"><T en="Password" vi="Mật khẩu" /></label>}
          <input id="fe02-pass" type={shown ? 'text' : 'password'} required defaultValue="blue-mug" name="password" autoComplete="off" />
          <div className="fek-row">
            <button type={typed === 'yes' ? 'button' : 'submit'} data-role="show" className="sd-btn" onClick={() => setShown(!shown)}><T en="Show password" vi="Hiện mật khẩu" /></button>
            <button type="submit" className="sd-btn"><T en="Log in" vi="Đăng nhập" /></button>
          </div>
        </form>
        <div className={noEmail || sent?.byShow ? 'fek-card bad' : 'fek-card'}>
          <b><T en="What the server receives" vi="Server nhận được" /></b>
          {sent ? <pre>{['POST /login', '', ...sent.lines].join('\n')}</pre> : <p><T en="Nothing yet" vi="Chưa có gì" /></p>}
        </div>
      </div>
      <p className={noEmail || sent?.byShow ? 'fek-note bad' : sent ? 'fek-note good' : 'fek-note'} aria-live="polite">
        {!sent && label === 'yes' && <T en="Click the word Email, press both buttons, then type an email without @ and send." vi="Bấm thử vào chữ Email, bấm cả hai nút, rồi gõ email thiếu @ và gửi." />}
        {!sent && label === 'no' && <T en="Type something: the only hint about this field disappears." vi="Gõ thử vài chữ: gợi ý duy nhất về ô này biến mất." />}
        {sent && noEmail && <T en="The email never left the page, and nothing complained." vi="Email không hề được gửi đi, mà cũng không có lỗi nào báo lên." />}
        {sent && !noEmail && sent.byShow && <T en="Pressing Show password sent the form, because the button has no type." vi="Bấm Hiện mật khẩu mà form lại gửi đi, vì nút đó không ghi type." />}
        {sent && !noEmail && !sent.byShow && <T en="Both fields arrived, each under its name." vi="Cả hai ô đều tới nơi, ô nào cũng có tên." />}
      </p>
    </div>
  );
}
