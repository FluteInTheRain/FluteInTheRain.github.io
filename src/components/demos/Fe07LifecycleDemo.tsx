import { memo, useCallback, useEffect, useState } from 'react';
import { createLog, type Log } from '../../utils/fe-react-hooks-demos.ts';
import { T } from './FeText.tsx';
import Fe07LogPanel from './Fe07LogPanel.tsx';
import '../../styles/fe07.css';

type Action = 'none' | 'mount' | 'parent' | 'child' | 'key' | 'unmount';
interface PartProps { log: Log; onAct: (a: Action) => void }

/** Logs the render, and the setup and cleanup of an effect that depends on the component's own state. */
function useLifeLog(name: string, n: number, log: Log) {
  log.push(`${name} render`); // a side effect in render, on purpose, only to show the order
  useEffect(() => {
    log.push(`${name} setup   (n=${n})`);
    return () => log.push(`${name} cleanup (n=${n})`);
  }, [name, n, log]);
}

function Child({ log, onAct }: PartProps) {
  const [n, setN] = useState(0);
  useLifeLog('Child', n, log);
  return (
    <div className="fek-card fek07-life">
      <p><code>Child</code> n = <strong>{n}</strong></p>
      <button type="button" className="sd-btn" onClick={() => { onAct('child'); setN(n + 1); }}><T en="Change Child's state" vi="Đổi state của Child" /></button>
    </div>
  );
}

// memo: the frame around it renders on every click, and that must not show up as a Parent render.
const Parent = memo(function Parent({ log, onAct }: PartProps) {
  const [n, setN] = useState(0);
  const [childKey, setChildKey] = useState(0);
  useLifeLog('Parent', n, log);
  return (
    <div className="fek-card fek07-life">
      <p><code>Parent</code> n = <strong>{n}</strong></p>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => { onAct('parent'); setN(n + 1); }}><T en="Change Parent's state" vi="Đổi state của Parent" /></button>
        <button type="button" className="sd-btn" onClick={() => { onAct('key'); setChildKey(childKey + 1); }}><T en="New key for Child" vi="Đổi key của Child" /></button>
      </div>
      <Child key={childKey} log={log} onAct={onAct} />
    </div>
  );
});

export default function Fe07LifecycleDemo() {
  const [log] = useState(() => createLog(12));
  // An object, so that the same click twice still renders the frame and publishes the log.
  const [{ action }, setLast] = useState<{ action: Action }>({ action: 'none' });
  const [shown, setShown] = useState(false);
  // Runs after the effects of Parent and Child, so it publishes everything the click caused.
  useEffect(() => log.flush());
  const act = useCallback((a: Action) => { log.clear(); setLast({ action: a }); }, [log]);
  const toggle = () => { act(shown ? 'unmount' : 'mount'); setShown(!shown); };
  return (
    <div className="fek">
      <div className="fek-row">
        <button type="button" className="sd-btn is-on" onClick={toggle}>{shown ? 'Unmount' : 'Mount'}</button>
      </div>
      <div className="fek-cols two">
        <LifeTree shown={shown} log={log} onAct={act} />
        <Fe07LogPanel log={log} />
      </div>
      <p className="fek-note" aria-live="polite">
        {action === 'none' && <T en="Guess the order of render and setup for a parent and its child, then press Mount. The log keeps only the last click." vi="Đoán thứ tự render và setup của cha với con, rồi bấm Mount. Log chỉ giữ lần bấm gần nhất." />}
        {action === 'mount' && <T en="Render goes from the parent down. Setup goes from the child up, so the child is ready when the parent's effect runs." vi="Render đi từ cha xuống. Setup đi từ con lên, nên tới lượt effect của cha thì con đã sẵn sàng." />}
        {action === 'parent' && <T en="Both rendered. Only the parent's effect ran again, because Child's n did not change." vi="Cả hai đều render. Chỉ effect của cha chạy lại, vì n của Child không đổi." />}
        {action === 'child' && <T en="Only Child took part: render, old cleanup, new setup. Parent did not run." vi="Chỉ có Child: render, cleanup cũ, setup mới. Parent không chạy." />}
        {action === 'key' && <T en="A new key is a new life: the old Child unmounts and a new one mounts with n = 0. For Parent this is only an update." vi="Key mới là một đời mới: Child cũ unmount, Child mới mount với n = 0. Với Parent thì đây chỉ là một lần update." />}
        {action === 'unmount' && <T en="No render at all. Each effect runs its last cleanup, and the state is gone: mount again and n starts from 0." vi="Không có render nào. Mỗi effect chạy cleanup lần cuối, state cũng mất: mount lại thì n về 0." />}
      </p>
    </div>
  );
}

function LifeTree({ shown, log, onAct }: PartProps & { shown: boolean }) {
  return shown ? <Parent log={log} onAct={onAct} /> : <div className="fek-card"><p><T en="Nothing is mounted" vi="Chưa có gì được mount" /></p></div>;
}
