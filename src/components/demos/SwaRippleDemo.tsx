import React, { useEffect, useId, useState } from 'react';
import { CHANGES, SERVICES, changeById, rippleSet, type ChangeId, type Style } from './swa-microservices-model';

// "One change, how many services?" (arch-soa-and-microservices). The reader picks a change and a style; the
// drawing marks the services that must be rebuilt, retested and redeployed. Logic: swa-microservices-model.ts.
// Deterministic first render; controls stay hidden until hydration so no-JS readers see no dead buttons.

const DEFAULT_CHANGE: ChangeId = 'bidderField';
const DEFAULT_STYLE: Style = 'soa';

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

export default function SwaRippleDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [changeId, setChangeId] = useState<ChangeId>(DEFAULT_CHANGE);
  const [style, setStyle] = useState<Style>(DEFAULT_STYLE);

  const change = changeById(changeId);
  const hit = rippleSet(changeId, style);
  const total = SERVICES.length;
  const labels = { change: `${uid}-c`, style: `${uid}-s`, chart: `${uid}-d` };
  const styleEn = style === 'soa' ? 'one shared Bidder service' : 'a bidder model inside each service';
  const styleVi = style === 'soa' ? 'một service Bidder dùng chung' : 'mỗi service có model bidder riêng';

  const chartEn = `${styleEn}. Services: ${SERVICES.map((s) => `${s.en}${hit.includes(s.id) ? ' (must redeploy)' : ''}`).join(', ')}. Change "${change.en}": ${hit.length} of ${total} must redeploy.`;
  const chartVi = `${styleVi}. Các service: ${SERVICES.map((s) => `${s.vi}${hit.includes(s.id) ? ' (phải deploy lại)' : ''}`).join(', ')}. Thay đổi "${change.vi}": ${hit.length} trên ${total} phải deploy lại.`;

  return (
    <div className="swarp">
      {mounted && (
        <>
          <div className="sd-controls">
            <Sr id={labels.change} en="Which change to make" vi="Chọn thay đổi cần làm" />
            <div className="sd-group swarp-wrap" role="group" aria-labelledby={labels.change}>
              {CHANGES.map((c) => (
                <button key={c.id} type="button" className={changeId === c.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={changeId === c.id} onClick={() => setChangeId(c.id)}>
                  <span data-lang-en>{c.en}</span>
                  <span data-lang-vi>{c.vi}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="sd-controls">
            <Sr id={labels.style} en="How the auction is built" vi="Cách xây hệ thống đấu giá" />
            <div className="sd-group" role="group" aria-labelledby={labels.style}>
              <button type="button" className={style === 'soa' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={style === 'soa'} onClick={() => setStyle('soa')}>
                <span data-lang-en>Shared services and a central engine</span>
                <span data-lang-vi>Service dùng chung và engine trung tâm</span>
              </button>
              <button type="button" className={style === 'contexts' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={style === 'contexts'} onClick={() => setStyle('contexts')}>
                <span data-lang-en>Bounded contexts</span>
                <span data-lang-vi>Bounded context</span>
              </button>
              <button type="button" className="sd-btn" onClick={() => { setChangeId(DEFAULT_CHANGE); setStyle(DEFAULT_STYLE); }}>
                <span data-lang-en>Start over</span>
                <span data-lang-vi>Làm lại từ đầu</span>
              </button>
            </div>
          </div>
        </>
      )}

      <p className="swarp-line">
        <span data-lang-en><b>Change:</b> {change.en}. <b>Built as:</b> {styleEn}.</span>
        <span data-lang-vi><b>Thay đổi:</b> {change.vi}. <b>Xây theo kiểu:</b> {styleVi}.</span>
      </p>

      <Sr id={labels.chart} en={chartEn} vi={chartVi} />
      <ul className="swarp-grid" aria-labelledby={labels.chart}>
        {SERVICES.map((s) => {
          const on = hit.includes(s.id);
          return (
            <li key={s.id} className={on ? 'swarp-svc is-hit' : 'swarp-svc'}>
              <b>
                <span data-lang-en>{s.en}</span>
                <span data-lang-vi>{s.vi}</span>
              </b>
              <span className="swarp-state">
                <span data-lang-en>{on ? 'rebuild, retest, redeploy' : 'untouched'}</span>
                <span data-lang-vi>{on ? 'build, test, deploy lại' : 'không đụng tới'}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>{hit.length}</b>
          <span>
            <span data-lang-en>of {total} services redeployed</span>
            <span data-lang-vi>trên {total} service phải deploy lại</span>
          </span>
        </div>
      </div>

      <p className={hit.length > 1 ? 'swarp-verdict is-bad' : 'swarp-verdict'}>
        <span data-lang-en>
          {hit.length > 1
            ? `This change reaches ${hit.length} of ${total} services, and every team that owns one has to test and release with it.`
            : `This change stays inside ${hit.join(', ')}. One team tests it and ships it alone.`}
        </span>
        <span data-lang-vi>
          {hit.length > 1
            ? `Thay đổi này chạm tới ${hit.length} trên ${total} service, và mọi team sở hữu một service trong số đó phải test và release cùng.`
            : `Thay đổi này nằm gọn trong ${hit.join(', ')}. Một team test và ship một mình.`}
        </span>
      </p>
    </div>
  );
}
