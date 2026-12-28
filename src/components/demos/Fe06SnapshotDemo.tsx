import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe06.css';

type Form = 'value' | 'updater';
type Where = 'click' | 'timer';
interface Seen { before: number; added: Form }

const Counter = ({ form, where }: { form: Form; where: Where }) => {
  const [count, setCount] = useState(0);
  const [seen, setSeen] = useState<Seen | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null); // a ref: waiting must not add a render
  const out = useRef<HTMLElement>(null);
  const renders = useRef(0);
  // Runs after each commit of this component. It writes to the DOM directly, so counting causes no render.
  useLayoutEffect(() => { renders.current++; if (out.current) out.current.textContent = String(renders.current); });
  useEffect(() => () => clearTimeout(timer.current ?? undefined), []);

  const addThree = () => {
    if (form === 'value') { setCount(count + 1); setCount(count + 1); setCount(count + 1); }
    else { setCount((c) => c + 1); setCount((c) => c + 1); setCount((c) => c + 1); }
    setSeen({ before: count, added: form });
    timer.current = null;
  };
  const click = () => {
    if (where === 'click') return addThree();
    timer.current ??= setTimeout(addThree, 600);
  };
  return (
    <>
      <div className="fek-row">
        <button type="button" className="sd-btn is-on" onClick={click}><T en="Add three" vi="Cộng ba" /></button>
        <code className="fek06-code">count = {count}</code>
        <span className="fek06-count"><T en="renders:" vi="số lần render:" /> <b ref={out as React.RefObject<HTMLElement>}>1</b></span>
      </div>
      <p className="fek-note" aria-live="polite">
        {!seen && where === 'click' && <T en="Press the button. Guess the new count first." vi="Bấm nút. Đoán trước xem count thành mấy." />}
        {!seen && where === 'timer' && <T en="Press the button and wait a moment. Guess the new count first." vi="Bấm nút rồi đợi một chút. Đoán trước xem count thành mấy." />}
        {seen?.added === 'value' && <T
          en={`The handler saw count = ${seen.before}, so all three calls asked for ${seen.before + 1}. One more render, not three.`}
          vi={`Handler nhìn thấy count = ${seen.before}, nên cả ba lời gọi đều xin ${seen.before + 1}. Chỉ thêm một lần render, không phải ba.`} />}
        {seen?.added === 'updater' && <T
          en={`Each updater received the result of the one before: ${seen.before} became ${seen.before + 3}. Still one more render.`}
          vi={`Updater sau nhận kết quả của updater trước: ${seen.before} thành ${seen.before + 3}. Vẫn chỉ thêm một lần render.`} />}
      </p>
    </>
  );
};

export default function Fe06SnapshotDemo() {
  const [form, setForm] = useState<Form>('value');
  const [where, setWhere] = useState<Where>('click');
  return (
    <div className="fek">
      <Choice label="setCount" value={form} onChange={setForm} options={[{ value: 'value', en: 'count + 1, three times', vi: 'count + 1, ba lần' }, { value: 'updater', en: 'c => c + 1, three times', vi: 'c => c + 1, ba lần' }]} />
      <Choice label="runs in" value={where} onChange={setWhere} options={[{ value: 'click', en: 'The click handler', vi: 'Click handler' }, { value: 'timer', en: 'A setTimeout', vi: 'Một setTimeout' }]} />
      <Counter key={form + where} form={form} where={where} />
    </div>
  );
}
