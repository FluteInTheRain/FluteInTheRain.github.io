import { useState } from 'react';
import { copyAndChange, type CopyMode, type User } from '../../utils/fe-js-language-demos.ts';
import { T } from './FeText.tsx';
import '../../styles/fe04.css';

const MODES: { value: CopyMode; code: string }[] = [
  { value: 'assign', code: 'const copy = user;' },
  { value: 'spread', code: 'const copy = { ...user };' },
  { value: 'clone', code: 'const copy = structuredClone(user);' },
];

const print = (u: User) => `{\n  name: '${u.name}',\n  tags: [${u.tags.map((t) => `'${t}'`).join(', ')}]\n}`;

export default function Fe04CopyDemo() {
  const [mode, setMode] = useState<CopyMode>('spread');
  const [rename, setRename] = useState(false);
  const [push, setPush] = useState(false);
  const s = copyAndChange(mode, rename, push);
  const leaked = (rename && s.original.name !== 'An') || s.original.tags.length > 1;
  const pick = (m: CopyMode) => { setMode(m); setRename(false); setPush(false); };
  return (
    <div className="fek">
      <div className="fek-row" role="group" aria-label="copy">
        {MODES.map((m) => (
          <button key={m.value} type="button" className={m.value === mode ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={m.value === mode} onClick={() => pick(m.value)}>
            <code>{m.code}</code>
          </button>
        ))}
      </div>
      <div className="fek-row">
        <button type="button" className="sd-btn" disabled={rename} onClick={() => setRename(true)}><code>copy.name = 'Binh'</code></button>
        <button type="button" className="sd-btn" disabled={push} onClick={() => setPush(true)}><code>copy.tags.push('vip')</code></button>
        <button type="button" className="sd-btn" onClick={() => pick(mode)}><T en="Reset" vi="Làm lại" /></button>
      </div>
      <div className="fek-cols two">
        <div className={leaked ? 'fek-card bad' : 'fek-card'}><b><code>user</code></b><pre>{print(s.original)}</pre></div>
        <div className="fek-card"><b><code>copy</code></b><pre>{print(s.copy)}</pre></div>
      </div>
      <p className="fek04-facts"><code>copy === user</code> {String(s.sameObject)} · <code>copy.tags === user.tags</code> {String(s.sameTags)}</p>
      <p className={leaked ? 'fek-note bad' : rename || push ? 'fek-note good' : 'fek-note'} aria-live="polite">
        {!rename && !push && <T en="Pick a way to copy, then press both change buttons and watch user." vi="Chọn một cách copy, bấm cả hai nút sửa rồi nhìn sang user." />}
        {(rename || push) && mode === 'assign' && <T en="No copy was made. Two names point to one object, so user changed too." vi="Chẳng có bản copy nào cả. Hai tên cùng trỏ vào một object nên user cũng đổi theo." />}
        {(rename || push) && mode === 'spread' && !push && <T en="name is safe: the outer object is new. Now push a tag." vi="name không bị ảnh hưởng vì object ngoài là mới. Giờ push thử một tag." />}
        {push && mode === 'spread' && <T en="user got the tag: spread copied one level, and both objects point to the same array." vi="user cũng nhận tag: spread chỉ copy một tầng, hai object vẫn trỏ chung một mảng." />}
        {(rename || push) && mode === 'clone' && <T en="user is untouched: structuredClone copied the array as well." vi="user không đổi gì: structuredClone copy luôn cả mảng bên trong." />}
      </p>
    </div>
  );
}
