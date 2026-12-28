import { useRef, useState } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe06.css';

type Mode = 'mutate' | 'copy';
type Last = 'none' | 'added' | 'other';

const List = ({ mode }: { mode: Mode }) => {
  const [items, setItems] = useState(() => ['Mug']);
  const [other, setOther] = useState(0);
  const length = useRef<HTMLElement>(null);
  const note = useRef<HTMLParagraphElement>(null);
  // Note and array length are written by hand: putting them in state would render, and hide the bug.
  const show = (last: Last) => note.current?.querySelectorAll<HTMLElement>('[data-case]').forEach((s) => { s.hidden = s.dataset.case !== last; });
  const add = () => {
    const next = `Item ${items.length + 1}`;
    if (mode === 'mutate') { items.push(next); setItems(items); }
    else setItems([...items, next]);
    if (length.current) length.current.textContent = String(mode === 'mutate' ? items.length : items.length + 1);
    show('added');
  };
  return (
    <>
      <div className="fek-row">
        <button type="button" className="sd-btn is-on" disabled={items.length >= 8} onClick={add}><T en="Add an item" vi="Thêm một món" /></button>
        <button type="button" className="sd-btn" onClick={() => { setOther(other + 1); show('other'); }}><T en="Change another state" vi="Đổi một state khác" /> ({other})</button>
      </div>
      <div className="fek-cols two">
        <div className="fek-card">
          <b><T en="In memory" vi="Trong bộ nhớ" /></b>
          <code className="fek06-code">items.length = <span ref={length}>1</span></code>
        </div>
        <div className="fek-card">
          <b><T en="On screen" vi="Trên màn hình" /></b>
          {items.map((x) => <span key={x} className="fek06-num">{x}</span>)}
        </div>
      </div>
      <p className="fek-note" aria-live="polite" ref={note}>
        <span data-case="none"><T en="Add an item and compare the two boxes." vi="Thêm một món rồi so hai ô." /></span>
        <span data-case="added" hidden>
          {mode === 'mutate'
            ? <T en="The array grew, but it is the same array, so React skipped the update. The screen is behind." vi="Array đã dài ra, nhưng vẫn là array cũ, nên React bỏ qua update. Màn hình bị chậm lại phía sau." />
            : <T en="A new array, so React rendered. Memory and screen agree." vi="Array mới nên React render. Bộ nhớ và màn hình khớp nhau." />}
        </span>
        <span data-case="other" hidden>
          {mode === 'mutate'
            ? <T en="This render had another cause, and only now the pushed items show up. In a real app this looks random." vi="Lần render này do việc khác, tới giờ các món đã push mới hiện ra. Ở app thật thì trông như lỗi ngẫu nhiên." />
            : <T en="Nothing new appears: the screen was already up to date." vi="Không có gì mới hiện ra: màn hình vốn đã đúng." />}
        </span>
      </p>
    </>
  );
};

export default function Fe06MutateDemo() {
  const [mode, setMode] = useState<Mode>('mutate');
  return (
    <div className="fek">
      <Choice label="add" value={mode} onChange={setMode} options={[{ value: 'mutate', en: 'items.push(x)', vi: 'items.push(x)' }, { value: 'copy', en: '[...items, x]', vi: '[...items, x]' }]} />
      <List key={mode} mode={mode} />
    </div>
  );
}
