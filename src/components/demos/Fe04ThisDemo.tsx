import { useState } from 'react';
import { callCode, callGreet, type CallForm, type FnKind } from '../../utils/fe-js-language-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe04.css';

const CLASSES: Record<FnKind, string> = {
  regular: 'class Person {\n  greet() { return this.name; }\n}',
  arrow: 'class Person {\n  greetArrow = () => this.name;\n}',
};
const NOTES: Record<CallForm, { en: string; vi: string }> = {
  method: { en: 'an is left of the dot, so this is an.', vi: 'an đứng trước dấu chấm nên this là an.' },
  detached: { en: 'Nothing is left of the dot, so this is undefined and reading name throws.', vi: 'Trước lời gọi không có object nào nên this là undefined, đọc name là văng lỗi.' },
  borrowed: { en: 'The same function, called through binh: this is binh.', vi: 'Vẫn là hàm đó nhưng gọi qua binh: this là binh.' },
  call: { en: 'call sets this to the object you pass, here chi.', vi: 'call gán this là object bạn truyền vào, ở đây là chi.' },
  bind: { en: 'bind fixed this to an. A later call cannot change it.', vi: 'bind đã cố định this là an. Sau đó call cũng không đổi được.' },
};

export default function Fe04ThisDemo() {
  const [kind, setKind] = useState<FnKind>('regular');
  const [form, setForm] = useState<CallForm>('method');
  const out = callGreet(form, kind);
  return (
    <div className="fek">
      <Choice label="function" value={kind} onChange={setKind} options={[{ value: 'regular', en: 'Method', vi: 'Method thường' }, { value: 'arrow', en: 'Arrow', vi: 'Arrow' }]} />
      <Choice label="call" value={form} onChange={setForm} options={[
        { value: 'method', en: 'obj.f()', vi: 'obj.f()' }, { value: 'detached', en: 'f()', vi: 'f()' }, { value: 'borrowed', en: 'other.f()', vi: 'obj khác' },
        { value: 'call', en: 'f.call()', vi: 'f.call()' }, { value: 'bind', en: 'bind', vi: 'bind' },
      ]} />
      <pre className="fek04-code"><code>{`${CLASSES[kind]}\n// an, binh, chi: name 'An', 'Binh', 'Chi'\n${callCode(form, kind)}`}</code></pre>
      <div className={out.threw ? 'fek-card bad' : 'fek-card good'}>
        <b><T en="Result" vi="Kết quả" /></b>
        <pre>{out.result}</pre>
      </div>
      <p className={out.threw ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {kind === 'arrow'
          ? <T en="The arrow took this from the constructor that created it, so every way of calling gives the same object." vi="Arrow lấy this từ constructor đã tạo ra nó, nên gọi kiểu nào cũng ra cùng một object." />
          : <T en={NOTES[form].en} vi={NOTES[form].vi} />}
      </p>
    </div>
  );
}
