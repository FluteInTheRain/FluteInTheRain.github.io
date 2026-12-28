import { useState } from 'react';
import { LOOP_SAMPLES, runLoop, type Frame } from '../../utils/fe-js-browser-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe05.css';

const Note = ({ frame }: { frame: Frame }) => {
  if (frame.kind === 'start') return <T en="The script is on the stack. Press Next." vi="Script đang nằm trên stack. Bấm Tiếp." />;
  if (frame.kind === 'log') return <T en="console.log runs at once, because it is on the stack now." vi="console.log chạy ngay vì đang nằm trên stack." />;
  if (frame.kind === 'queue-task') return <T en="The timer is handed to the browser. Its callback waits in the task queue." vi="Timer được giao cho trình duyệt. Callback của nó chờ ở hàng task." />;
  if (frame.kind === 'queue-micro') return <T en="This part joins the microtask queue. It does not run yet." vi="Phần này vào hàng microtask, chưa chạy ngay." />;
  if (frame.kind === 'take-micro') return <T en="The stack is empty, so the loop takes a microtask before any task." vi="Stack đã rỗng, nên event loop lấy microtask trước mọi task." />;
  if (frame.kind === 'render') return <T en="Stack and microtask queue are empty. The browser may repaint here." vi="Stack và hàng microtask đều rỗng. Trình duyệt có thể vẽ lại ở đây." />;
  if (frame.kind === 'take-task') return <T en="Now the loop takes one task, only one." vi="Giờ event loop lấy một task, đúng một cái." />;
  return <T en="Nothing is left. Compare the console with your guess." vi="Hết việc. So console với dự đoán của bạn." />;
};

export default function Fe05LoopDemo() {
  const [id, setId] = useState(LOOP_SAMPLES[0].id);
  const [at, setAt] = useState(0);
  const sample = LOOP_SAMPLES.find((s) => s.id === id)!;
  const frames = runLoop(sample.script);
  const frame = frames[at];
  const column = (title: string, items: string[]) => (
    <div className="fek-card">
      <b>{title}</b>
      <ol className="fek05-list">{items.length ? items.map((x, i) => <li key={i}><code>{x}</code></li>) : <li>·</li>}</ol>
    </div>
  );
  return (
    <div className="fek">
      <Choice label="code" value={id} onChange={(v) => { setId(v); setAt(0); }} options={LOOP_SAMPLES.map((s) => ({ value: s.id, en: s.en, vi: s.vi }))} />
      <div className="fek-card"><pre>{sample.code}</pre></div>
      <div className="fek-row">
        <button type="button" className="sd-btn" disabled={at === 0} onClick={() => setAt(at - 1)}><T en="Back" vi="Lùi" /></button>
        <button type="button" className="sd-btn is-on" disabled={at === frames.length - 1} onClick={() => setAt(at + 1)}><T en="Next" vi="Tiếp" /></button>
        <span className="fek05-count">{at + 1} / {frames.length}</span>
      </div>
      <div className="fek-cols two">
        {column('call stack', frame.running ? [frame.running] : [])}
        {column('console', frame.out)}
        {column('microtasks', frame.micro)}
        {column('tasks', frame.tasks)}
      </div>
      <p className="fek-note" aria-live="polite"><Note frame={frame} /></p>
    </div>
  );
}
