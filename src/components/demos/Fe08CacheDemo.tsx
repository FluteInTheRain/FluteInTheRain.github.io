import { useEffect, useReducer, useState } from 'react';
import { cacheStep, cacheTicking, GC_SECONDS, initialCache, isStale, observers, type Who } from '../../utils/fe-react-state-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe08.css';

const WHO: Who[] = ['header', 'page'];
const NAME: Record<Who, string> = { header: 'CartHeader', page: 'ProductPage' };

export default function Fe08CacheDemo() {
  const [staleTime, setStaleTime] = useState<'0' | '10'>('0');
  const [s, send] = useReducer(cacheStep, 0, initialCache);

  const ticking = cacheTicking(s);
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => send({ type: 'tick' }), 1000);
    return () => clearInterval(id);
  }, [ticking]);

  const status = !s.cached ? { en: 'no entry', vi: 'chưa có mục nào' }
    : s.data === null ? { en: 'loading, no data yet', vi: 'đang tải, chưa có dữ liệu' }
      : isStale(s) ? { en: 'stale', vi: 'stale' }
        : { en: `fresh, ${s.staleTime - s.age} s left`, vi: `fresh, còn ${s.staleTime - s.age} giây` };

  return (
    <div className="fek">
      <Choice label="staleTime" value={staleTime} onChange={(v) => { setStaleTime(v); send({ type: 'reset', staleTime: Number(v) }); }} options={[{ value: '0', en: '0 (default)', vi: '0 (mặc định)' }, { value: '10', en: '10 seconds', vi: '10 giây' }]} />
      <div className="fek-row">
        {WHO.map((w) => (
          <button key={w} type="button" className={s.mounted[w] ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={s.mounted[w]} onClick={() => send({ type: 'toggle', who: w })}>
            {s.mounted[w] ? <T en="Unmount" vi="Gỡ" /> : <T en="Mount" vi="Gắn" />} <code>{NAME[w]}</code>
          </button>
        ))}
        <button type="button" className="sd-btn" onClick={() => send({ type: 'focus' })}><T en="Focus the window" vi="Quay lại cửa sổ" /></button>
      </div>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => send({ type: 'server' })}><T en="Price changes on server" vi="Server đổi giá" /></button>
        <button type="button" className="sd-btn" onClick={() => send({ type: 'invalidate' })}><code>invalidateQueries</code></button>
        <button type="button" className="sd-btn" onClick={() => send({ type: 'reset', staleTime: Number(staleTime) })}><T en="Reset" vi="Làm lại" /></button>
      </div>
      <div className="fek-cols">
        <div className="fek-card">
          <b><T en="Server" vi="Server" /></b>
          <p><T en="price" vi="giá" />: <code>${s.server}</code></p>
          <p><T en="requests received" vi="số request đã nhận" />: <code>{s.requests}</code></p>
        </div>
        <div className="fek-card">
          <b><T en="Cache" vi="Cache" /> <code>['price']</code></b>
          <p><T en={status.en} vi={status.vi} /></p>
          {s.fetchLeft > 0 && <p><T en="request in flight" vi="request đang chạy" /></p>}
          {s.cached && observers(s) === 0 && <p><T en={`unused, removed in ${GC_SECONDS - s.idle} s`} vi={`không ai dùng, ${GC_SECONDS - s.idle} giây nữa bị xóa`} /></p>}
        </div>
        <div className="fek-card">
          <b><T en="On screen" vi="Trên màn hình" /></b>
          {observers(s) === 0 && <p><T en="nothing mounted" vi="chưa gắn gì" /></p>}
          {WHO.filter((w) => s.mounted[w]).map((w) => <p key={w}><code>{NAME[w]}</code>: {s.data === null ? '…' : `$${s.data}`}</p>)}
        </div>
      </div>
      <p className="fek-note" aria-live="polite">
        {!s.cached && <T en="Mount both components one after the other, quickly. gcTime is cut from 5 minutes to 8 seconds here." vi="Gắn nhanh cả hai component. Ở đây gcTime được rút từ 5 phút còn 8 giây." />}
        {s.cached && s.fetchLeft > 0 && s.data === null && <T en="One request serves every component that asks for this key." vi="Một request dùng chung cho mọi component hỏi key này." />}
        {s.cached && s.fetchLeft > 0 && s.data !== null && <T en="The old price stays on screen while a new one is fetched in the background." vi="Giá cũ vẫn hiện trong lúc giá mới đang được tải ngầm." />}
        {s.cached && s.fetchLeft === 0 && observers(s) === 0 && <T en="Nobody uses the entry. Mount again before it is removed and the old price shows at once." vi="Không ai dùng mục này. Gắn lại trước khi nó bị xóa thì giá cũ hiện ngay." />}
        {s.cached && s.fetchLeft === 0 && observers(s) > 0 && isStale(s) && <T en="Stale: still shown, and refetched when a component mounts or the window gets focus." vi="Stale: vẫn hiện, và được tải lại khi có component mới gắn vào hoặc khi quay lại cửa sổ." />}
        {s.cached && s.fetchLeft === 0 && observers(s) > 0 && !isStale(s) && <T en="Fresh: mounting or focusing sends no request. Only invalidation does." vi="Fresh: gắn thêm hay quay lại cửa sổ đều không gửi request. Chỉ invalidate mới gửi." />}
      </p>
    </div>
  );
}
