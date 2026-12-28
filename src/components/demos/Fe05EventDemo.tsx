import { useEffect, useRef, useState } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe05.css';

type Stop = 'none' | 'button' | 'list';
type Phase = 'capture' | 'bubble';
interface Hit { name: string; phase: Phase; level: number }
const NAMES = ['ul', 'li', 'button'];

// Real listeners and a real click: the order on screen is the one the browser used.
export default function Fe05EventDemo() {
  const [stop, setStop] = useState<Stop>('none');
  const [run, setRun] = useState<{ hits: Hit[]; target: string }>({ hits: [], target: '' });
  const [step, setStep] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const nodes = [list.current!, card.current!, button.current!];
    const off = new AbortController();
    let hits: Hit[] = [];
    let last: Event | null = null;
    let timer: ReturnType<typeof setTimeout>;
    nodes.forEach((node, level) => {
      for (const phase of ['capture', 'bubble'] as const) {
        node.addEventListener('click', (e) => {
          if (e !== last) { last = e; hits = []; clearTimeout(timer); timer = setTimeout(() => { const at = nodes.findLastIndex((n) => n.contains(e.target as Node)); /* the target may be a span inside the button */ setRun({ hits, target: NAMES[at] }); setStep(1); }); }
          hits.push({ name: NAMES[level], phase, level });
          if (stop === 'button' && node === button.current && phase === 'bubble') e.stopPropagation();
          if (stop === 'list' && node === list.current && phase === 'capture') e.stopPropagation();
        }, { capture: phase === 'capture', signal: off.signal });
      }
    });
    return () => { off.abort(); clearTimeout(timer); };
  }, [stop]);

  useEffect(() => {
    if (step === 0 || step >= run.hits.length) return;
    const t = setTimeout(() => setStep(step + 1), 600);
    return () => clearTimeout(t);
  }, [step, run]);

  const now = step > 0 ? run.hits[step - 1] : undefined;
  const lit = (level: number) => (now?.level === level ? now.phase : '');
  return (
    <div className="fek">
      <Choice label="stopPropagation()" value={stop} onChange={(v) => { setStop(v); setRun({ hits: [], target: '' }); setStep(0); }} options={[
        { value: 'none', en: 'Nowhere', vi: 'Không gọi' },
        { value: 'button', en: 'On the button, bubbling', vi: 'Ở button, lượt bubble' },
        { value: 'list', en: 'On the ul, capturing', vi: 'Ở ul, lượt capture' },
      ]} />
      <div className="fek-cols two">
        <div ref={list} className={`fek05-node ${lit(0)}`}>
          <code>ul</code>
          <div ref={card} className={`fek05-node ${lit(1)}`}>
            <code>li</code>
            <button ref={button} type="button" className={`sd-btn ${lit(2)}`}><T en="Add to cart" vi="Thêm vào giỏ" /></button>
          </div>
        </div>
        <div className="fek-card">
          <b><T en="Listeners, in the order they ran" vi="Listener theo thứ tự đã chạy" /></b>
          <ol className="fek05-list">
            {run.hits.slice(0, step).map((h, i) => <li key={i}>{i + 1}. <code>{h.name}</code> {h.phase}</li>)}
          </ol>
        </div>
      </div>
      <p className="fek-note" aria-live="polite">
        {!run.hits.length && <T en="Each of the three has a capture and a bubble listener. Click the button, then click the empty space in the li or the ul." vi="Cả ba phần tử đều gắn một listener capture và một listener bubble. Bấm nút, rồi thử bấm vào khoảng trống của li hoặc ul." />}
        {run.hits.length > 0 && stop === 'none' && <><T en="The target was" vi="Target là" /> <code>{run.target}</code><T en=". Down in the capture phase, back up in the bubble phase." vi=". Đi xuống ở lượt capture, đi ngược lên ở lượt bubble." /></>}
        {run.hits.length > 0 && stop === 'button' && (run.target === 'button'
          ? <T en="The trip ends on the button: the bubble listeners of li and ul never run. Their capture listeners had already run." vi="Đường đi dừng ở button: listener bubble của li và ul không chạy. Listener capture của chúng thì đã chạy từ trước." />
          : <T en="The click did not land on the button, so its listener never ran and nothing was stopped." vi="Cú click không rơi vào button nên listener của nó không chạy, chẳng có gì bị chặn." />)}
        {run.hits.length > 0 && stop === 'list' && <T en="Stopped at the first element: nothing inside the ul hears the click, not even the button." vi="Bị chặn ngay ở phần tử đầu tiên: bên trong ul không ai nhận được cú click, kể cả button." />}
      </p>
    </div>
  );
}
