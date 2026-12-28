import { Component, useEffect, useRef, useState, useTransition, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { T } from './FeText.tsx';
import '../../styles/fe08.css';

const MARK = 'fe08-demo';
type How = 'render' | 'transition' | 'handler' | 'timer';

class Boundary extends Component<{ onCatch: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onCatch(); }
  render() {
    return this.state.failed
      ? <p className="fek08-fallback" role="alert"><T en="Reviews could not be shown." vi="Không hiện được phần đánh giá." /></p>
      : this.props.children;
  }
}

function Reviews({ onTry }: { onTry: (how: How) => void }) {
  const [broken, setBroken] = useState(false);
  const [, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (broken) throw new Error(`${MARK} render`);
  const fail = (how: How) => {
    onTry(how);
    if (how === 'render') setBroken(true);
    if (how === 'transition') startTransition(() => { throw new Error(`${MARK} transition`); });
    if (how === 'handler') throw new Error(`${MARK} handler`);
    if (how === 'timer') timer.current = setTimeout(() => { throw new Error(`${MARK} timer`); }, 100);
  };
  return (
    <div className="fek08-box">
      <code>Reviews</code>
      <p className="fek08-small">★★★★★ <T en="Great mug." vi="Cốc đẹp lắm." /></p>
      <p className="fek08-small"><T en="Throw an error from:" vi="Cho ném lỗi từ:" /></p>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => fail('render')}><T en="rendering" vi="lúc render" /></button>
        <button type="button" className="sd-btn" onClick={() => fail('transition')}><code>startTransition</code></button>
        <button type="button" className="sd-btn" onClick={() => fail('handler')}><T en="an event handler" vi="event handler" /></button>
        <button type="button" className="sd-btn" onClick={() => fail('timer')}><code>setTimeout</code></button>
      </div>
    </div>
  );
}

type Result = 'ready' | 'caught' | 'escaped';

export default function Fe08ErrorDemo() {
  const host = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [how, setHow] = useState<How | null>(null);
  const [result, setResult] = useState<Result>('ready');

  // An error no boundary takes reaches window. preventDefault keeps this expected one out of the console.
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      if (!e.message.includes(MARK)) return;
      e.preventDefault();
      setResult('escaped');
    };
    window.addEventListener('error', onError);
    return () => window.removeEventListener('error', onError);
  }, []);

  // The boundary lives in its own React root so that the errors thrown on purpose are not logged to the console.
  useEffect(() => {
    const node = document.createElement('div');
    host.current!.append(node);
    const root = createRoot(node, { onCaughtError: () => {} });
    root.render(
      <Boundary onCatch={() => setResult('caught')}>
        <Reviews onTry={(h) => { setHow(h); setResult('ready'); }} />
      </Boundary>,
    );
    // unmounting one root while another is rendering is not allowed, so wait a tick
    return () => { setTimeout(() => { root.unmount(); node.remove(); }); };
  }, [run]);

  return (
    <div className="fek">
      <div className="fek08-host" ref={host} />
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => { setRun(run + 1); setHow(null); setResult('ready'); }}><T en="Reset the boundary" vi="Reset boundary" /></button>
      </div>
      <p className={result === 'caught' ? 'fek-note good' : result === 'escaped' ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {result === 'ready' && <T en="Press each button and see whether the boundary around Reviews reacts." vi="Bấm từng nút xem boundary bọc Reviews có phản ứng không." />}
        {result === 'caught' && how === 'render' && <T en="Caught. The error was thrown while rendering, so the boundary shows its fallback." vi="Bắt được. Lỗi ném ra lúc render nên boundary hiện fallback." />}
        {result === 'caught' && how === 'transition' && <T en="Caught. React runs a function given to startTransition from useTransition, so it sees the error." vi="Bắt được. Function đưa vào startTransition của useTransition do React chạy, nên React thấy lỗi." />}
        {result === 'escaped' && <T en="Not caught. The error went to window and Reviews is still on screen. It needs its own try/catch." vi="Không bắt được. Lỗi chạy thẳng ra window, Reviews vẫn còn trên màn hình. Chỗ này phải tự try/catch." />}
      </p>
    </div>
  );
}
