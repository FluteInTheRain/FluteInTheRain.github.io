import { useEffect, useRef, useState } from 'react';
import { createSearch, latency, type RequestState } from '../../utils/fe-js-browser-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe05.css';

interface Row { id: number; query: string; state: RequestState }
const STATE = { waiting: { en: 'waiting', vi: 'đang chờ' }, shown: { en: 'answered, put on screen', vi: 'đã về, hiện lên màn hình' }, aborted: { en: 'aborted', vi: 'đã abort' } };

export default function Fe05SearchDemo() {
  const [abort, setAbort] = useState<'no' | 'yes'>('no');
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [screen, setScreen] = useState<string | null>(null);
  const abortRef = useRef(false);
  const search = useRef<ReturnType<typeof createSearch> | null>(null);
  const run = useRef(0); // answers of an earlier run are ignored after a reset
  const typing = useRef<ReturnType<typeof setTimeout>[]>([]);

  const reset = () => {
    run.current++;
    typing.current.forEach(clearTimeout);
    search.current?.stop();
    search.current = null;
    setQuery(''); setRows([]); setScreen(null);
  };
  useEffect(() => () => { run.current++; typing.current.forEach(clearTimeout); search.current?.stop(); }, []);

  const type = (q: string) => {
    setQuery(q);
    if (!q) return;
    const mine = run.current;
    search.current ??= createSearch(() => abortRef.current, (id, text, state) => {
      if (mine !== run.current) return;
      setRows((all) => [...all.filter((r) => r.id !== id), { id, query: text, state }].sort((a, b) => a.id - b.id).slice(-6));
      if (state === 'shown') setScreen(text);
    });
    search.current.type(q);
  };
  const auto = () => { reset(); typing.current = ['m', 'mu', 'mug'].map((q, i) => setTimeout(() => type(q), i * 200)); };

  const waiting = rows.some((r) => r.state === 'waiting');
  const stale = screen !== null && screen !== query;
  return (
    <div className="fek">
      <Choice label="controller.abort()" value={abort} onChange={(v) => { setAbort(v); abortRef.current = v === 'yes'; reset(); }} options={[{ value: 'no', en: 'Never', vi: 'Không gọi' }, { value: 'yes', en: 'Before each new request', vi: 'Trước mỗi request mới' }]} />
      <div className="fek-row">
        <label className="fek-input"><T en="Search" vi="Tìm kiếm" /><input value={query} onChange={(e) => type(e.target.value)} autoComplete="off" spellCheck={false} /></label>
        <button type="button" className="sd-btn" onClick={auto}><T en="Type “mug” for me" vi="Gõ hộ chữ “mug”" /></button>
        <button type="button" className="sd-btn" onClick={reset}><T en="Clear" vi="Xóa" /></button>
      </div>
      <div className="fek-cols two">
        <div className="fek-card">
          <b><T en="Requests" vi="Các request" /></b>
          <ol className="fek05-list">
            {rows.map((r) => <li key={r.id}><code>?q={r.query}</code> {latency(r.query) / 1000}s · <T en={STATE[r.state].en} vi={STATE[r.state].vi} /></li>)}
          </ol>
        </div>
        <div className={stale && !waiting ? 'fek-card bad' : 'fek-card'}>
          <b><T en="Results on screen" vi="Kết quả đang hiện" /></b>
          {screen === null ? <p><T en="Nothing yet" vi="Chưa có gì" /></p> : <p><T en="for" vi="của từ khóa" /> <code>{screen}</code></p>}
        </div>
      </div>
      <p className={stale && !waiting ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {!rows.length && <T en="Type a few letters quickly. Here a shorter query takes longer to answer, because it matches more products." vi="Gõ nhanh vài chữ. Ở đây từ khóa càng ngắn thì càng trả lời lâu, vì khớp nhiều sản phẩm hơn." />}
        {rows.length > 0 && waiting && <T en="Waiting. Watch the order in which the answers arrive." vi="Đang chờ. Để ý thứ tự các câu trả lời về." />}
        {rows.length > 0 && !waiting && stale && <T en="The box says one thing and the results another: an older answer arrived last and replaced the newer one." vi="Ô tìm kiếm một đằng, kết quả một nẻo: câu trả lời cũ về sau cùng và đè lên cái mới." />}
        {rows.length > 0 && !waiting && !stale && <T en="The results match the box." vi="Kết quả khớp với ô tìm kiếm." />}
      </p>
    </div>
  );
}
