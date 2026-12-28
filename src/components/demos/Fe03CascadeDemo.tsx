import { useState } from 'react';
import '../../styles/fe03.css';
import { cascadeWinner, type Decl, type Reason } from '../../utils/fe-css-demos.ts';
import { Choice, T } from './FeText.tsx';

type YesNo = 'yes' | 'no';

// Source order is the order of this list.
const rules: { id: string; css: string; spec: Decl['spec']; colour: string; name: { en: string; vi: string }; base: boolean }[] = [
  { id: 'tag', css: 'button', spec: [0, 0, 1], colour: 'var(--act-1)', name: { en: 'colour 1', vi: 'màu 1' }, base: true },
  { id: 'id', css: '#checkout button', spec: [1, 0, 1], colour: 'var(--act-2)', name: { en: 'colour 2', vi: 'màu 2' }, base: true },
  { id: 'class', css: '.buy', spec: [0, 1, 0], colour: 'var(--act-3)', name: { en: 'colour 3', vi: 'màu 3' }, base: false },
  { id: 'where', css: ':where(#checkout) .buy', spec: [0, 1, 0], colour: 'var(--red)', name: { en: 'colour 4', vi: 'màu 4' }, base: false },
];

const why: Record<Reason, { en: string; vi: string }> = {
  only: { en: 'it is the only rule left', vi: 'chỉ còn mỗi rule này' },
  important: { en: '!important beats normal declarations', vi: '!important thắng khai báo thường' },
  layer: { en: 'its layer decided, before specificity was looked at', vi: 'layer đã quyết định, chưa cần xét tới specificity' },
  specificity: { en: 'it has the higher specificity', vi: 'specificity cao hơn' },
  order: { en: 'the specificity is equal, so the later rule wins', vi: 'specificity ngang nhau nên rule viết sau thắng' },
};

export default function Fe03CascadeDemo() {
  const [on, setOn] = useState<string[]>(['tag', 'id', 'class']);
  const [important, setImportant] = useState<string[]>([]);
  const [layers, setLayers] = useState<YesNo>('no');
  const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const decls: Decl[] = rules.flatMap((r, order) => (on.includes(r.id)
    ? [{ id: r.id, spec: r.spec, order, important: important.includes(r.id), layer: layers === 'yes' ? (r.base ? 0 : 1) : null }]
    : []));
  const win = cascadeWinner(decls);
  const winner = rules.find((r) => r.id === win?.id);
  const reversed = win?.reason === 'layer' && important.includes(win.id);
  const reason = reversed ? { en: 'among !important declarations the earlier layer wins', vi: 'giữa các khai báo !important thì layer viết trước thắng' } : win && why[win.reason];
  return (
    <div className="fek">
      <Choice label="@layer base, ui" value={layers} onChange={setLayers} options={[{ value: 'no', en: 'Not used', vi: 'Không dùng' }, { value: 'yes', en: 'Used', vi: 'Có dùng' }]} />
      <div className="fek03-rules">
        {rules.map((r) => (
          <div key={r.id} className={r.id === win?.id ? 'fek03-rule win' : 'fek03-rule'}>
            <span>
              <code>{r.css}</code>
              <small>{r.spec.join('-')}{layers === 'yes' && ` · layer ${r.base ? 'base' : 'ui'}`} · <T en={r.name.en} vi={r.name.vi} /></small>
            </span>
            <label><input type="checkbox" checked={on.includes(r.id)} onChange={() => setOn(flip(on, r.id))} /><T en="On" vi="Bật" /></label>
            <label><input type="checkbox" checked={important.includes(r.id)} disabled={!on.includes(r.id)} onChange={() => setImportant(flip(important, r.id))} /><code>!important</code></label>
          </div>
        ))}
      </div>
      <span className="fek03-buy" style={{ background: winner ? winner.colour : 'var(--text-muted)' }}><T en="Buy" vi="Mua" /></span>
      <p className={win ? 'fek-note good' : 'fek-note'} aria-live="polite">
        {!win || !winner || !reason
          ? <T en="No rule matches, so the browser's own button style applies." vi="Không rule nào trúng, nên nút dùng style mặc định của trình duyệt." />
          : <>
            <T en={`${winner.css} wins: ${reason.en}. `} vi={`${winner.css} thắng vì ${reason.vi}. `} />
            {layers === 'no'
              ? <T en="Now turn layers on." vi="Giờ thử bật layer." />
              : important.length === 0 && <T en="Now tick !important on both button and .buy." vi="Giờ thử tích !important cho cả button lẫn .buy." />}
          </>}
      </p>
    </div>
  );
}
