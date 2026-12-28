import { useEffect, useRef, useOptimistic, useState, useTransition } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe08.css';

interface Item { id: number; sending?: boolean }

export default function Fe08OptimisticDemo() {
  const [server, setServer] = useState<'ok' | 'fail'>('ok');
  const [items, setItems] = useState<Item[]>([{ id: 1 }]);
  const [shown, addOptimistic] = useOptimistic(items, (current: Item[], item: Item) => [...current, item]);
  const [failed, setFailed] = useState(false);
  const [isPending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // A simulated server: answers after 1.5 seconds.
  const save = (ok: boolean) => new Promise<void>((resolve, reject) => {
    timer.current = setTimeout(() => (ok ? resolve() : reject(new Error('rejected'))), 1500);
  });

  const add = () => {
    const item = { id: items.length + 1 };
    const ok = server === 'ok';
    setFailed(false);
    startTransition(async () => {
      addOptimistic({ ...item, sending: true });
      try {
        await save(ok);
        startTransition(() => setItems((all) => [...all, item]));
      } catch {
        startTransition(() => setFailed(true));
      }
    });
  };

  return (
    <div className="fek">
      <Choice label="server" value={server} onChange={setServer} options={[{ value: 'ok', en: 'Accepts', vi: 'Nhận' }, { value: 'fail', en: 'Rejects', vi: 'Từ chối' }]} />
      <div className="fek-row">
        <button type="button" className="sd-btn is-on" disabled={isPending} onClick={add}><T en="Add a mug" vi="Thêm một cốc" /></button>
        <button type="button" className="sd-btn" disabled={isPending} onClick={() => { setItems([{ id: 1 }]); setFailed(false); }}><T en="Reset" vi="Làm lại" /></button>
      </div>
      <div className="fek-cols two">
        <div className="fek-card">
          <b><T en="On screen" vi="Trên màn hình" /> <code>({shown.length})</code></b>
          <ul>{shown.map((i) => <li key={i.id}><T en="Mug" vi="Cốc" /> {i.id}{i.sending && <em> · <T en="sending" vi="đang gửi" /></em>}</li>)}</ul>
        </div>
        <div className="fek-card">
          <b><T en="Real state" vi="State thật" /> <code>({items.length})</code></b>
          <ul>{items.map((i) => <li key={i.id}><T en="Mug" vi="Cốc" /> {i.id}</li>)}</ul>
        </div>
      </div>
      <p className={failed ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {isPending && <T en="The screen already shows the new mug. The real state waits for the server." vi="Màn hình đã hiện cốc mới. State thật còn đợi server." />}
        {!isPending && failed && <T en="The server said no. The Action ended, so the screen is back to the real state, and we show a message." vi="Server từ chối. Action kết thúc nên màn hình quay về state thật, và ta báo cho người dùng." />}
        {!isPending && !failed && <T en="Press “Add a mug” and compare the two lists. Then let the server reject." vi="Bấm “Thêm một cốc” rồi so hai danh sách. Sau đó thử cho server từ chối." />}
      </p>
    </div>
  );
}
