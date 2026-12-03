import React, { useEffect, useId, useState } from 'react';
import {
  ENTITIES,
  MAX_SERVICES,
  MIN_SERVICES,
  TRANSACTIONS,
  bidPathCost,
  clampServices,
  crossingTransactions,
  layout,
  sizeVerdict,
} from './swa-microservices-model';

// "How many services should the bid path have?" (arch-soa-and-microservices). A slider sets 1 to 12 services;
// the drawing shows which of 12 pieces of data each service keeps, and the numbers show calls per bid, the
// added wait and the business steps that now cross a service border. Logic: swa-microservices-model.ts.
// Assumption stated on the page: a bid passes through every service in turn and each call takes 5 ms.

const PER_CALL_MS = 5;
const START = 12;

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

export default function SwaGranularityDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [n, setN] = useState(START);

  const k = clampServices(n);
  const svcs = layout(k);
  const cost = bidPathCost(k, PER_CALL_MS);
  const crossing = crossingTransactions(k);
  const verdict = sizeVerdict(k);
  const labels = { slider: `${uid}-s`, chart: `${uid}-d` };
  const entityIdx = (i: number) => ENTITIES[i];

  const chartEn = `${k} services. ${svcs.map((s, i) => `Service ${i + 1} keeps ${s.map((e) => entityIdx(e).en).join(', ')}`).join('. ')}. Calls per bid: ${cost.calls}. Added wait: ${cost.waitMs} ms. Business steps split across services: ${crossing.length}.`;
  const chartVi = `${k} service. ${svcs.map((s, i) => `Service ${i + 1} giữ ${s.map((e) => entityIdx(e).vi).join(', ')}`).join('. ')}. Số lời gọi mỗi lượt đặt: ${cost.calls}. Thời gian chờ thêm: ${cost.waitMs} ms. Bước nghiệp vụ bị tách qua nhiều service: ${crossing.length}.`;

  const verdictEn =
    verdict === 'fits'
      ? 'Four services: each business step is saved inside one service, so no step needs a transaction across services.'
      : verdict === 'too-big'
        ? `${k === 1 ? 'One service keeps every step whole and adds no wait' : `${k} services keep every step whole and a bid pays only ${cost.calls} ${cost.calls === 1 ? 'call' : 'calls'}`}, but unrelated needs still share a deploy and a scale setting.`
        : `${crossing.length === 0 ? 'No step is split yet' : `${crossing.length} business ${crossing.length === 1 ? 'step is' : 'steps are'} split across services`}, and each bid pays ${cost.calls} calls (${cost.waitMs} ms). The services are getting too small.`;
  const verdictVi =
    verdict === 'fits'
      ? 'Bốn service: mỗi bước nghiệp vụ được lưu gọn trong một service, nên không bước nào cần transaction xuyên service.'
      : verdict === 'too-big'
        ? `${k === 1 ? 'Một service giữ trọn mọi bước và không thêm thời gian chờ' : `${k} service giữ trọn mọi bước và một lượt đặt chỉ trả ${cost.calls} lời gọi`}, nhưng các nhu cầu không liên quan vẫn chung một lần deploy và một mức scale.`
        : `${crossing.length === 0 ? 'Chưa bước nào bị tách' : `${crossing.length} bước nghiệp vụ bị tách qua nhiều service`}, và mỗi lượt đặt trả ${cost.calls} lời gọi (${cost.waitMs} ms). Các service đang quá nhỏ.`;

  return (
    <div className="swagn">
      {mounted && (
        <div className="sd-controls">
          <div className="sd-group swagn-slider">
            <label htmlFor={labels.slider}>
              <span data-lang-en>Services on the bid path</span>
              <span data-lang-vi>Số service trên đường đi của lượt đặt giá</span>
            </label>
            <input id={labels.slider} type="range" min={MIN_SERVICES} max={MAX_SERVICES} value={k} onChange={(e) => setN(Number(e.target.value))} />
            <b>{k}</b>
            <button type="button" className="sd-btn" onClick={() => setN(START)}>
              <span data-lang-en>Start over</span>
              <span data-lang-vi>Làm lại từ đầu</span>
            </button>
          </div>
        </div>
      )}

      <Sr id={labels.chart} en={chartEn} vi={chartVi} />
      <ul className="swagn-grid" aria-labelledby={labels.chart}>
        {svcs.map((s, i) => (
          <li key={i} className="swagn-svc">
            <span className="swagn-name">
              <span data-lang-en>Service {i + 1}</span>
              <span data-lang-vi>Service {i + 1}</span>
            </span>
            <span className="swagn-chips">
              {s.map((e) => {
                const split = TRANSACTIONS.some((t) => crossing.includes(t.id) && t.members.includes(e));
                return (
                  <span key={e} className={split ? 'swagn-chip is-split' : 'swagn-chip'}>
                    <span data-lang-en>{entityIdx(e).en}</span>
                    <span data-lang-vi>{entityIdx(e).vi}</span>
                  </span>
                );
              })}
            </span>
          </li>
        ))}
      </ul>
      <p className="swagn-legend">
        <span data-lang-en>Dashed red: data that one business step must save together, but that now sits in different services.</span>
        <span data-lang-vi>Nét đứt đỏ: dữ liệu mà một bước nghiệp vụ phải lưu cùng nhau, nhưng giờ nằm ở các service khác nhau.</span>
      </p>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>{cost.calls}</b>
          <span>
            <span data-lang-en>calls per bid</span>
            <span data-lang-vi>lời gọi mỗi lượt đặt</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>{cost.waitMs} ms</b>
          <span>
            <span data-lang-en>added wait</span>
            <span data-lang-vi>chờ thêm</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>{crossing.length}</b>
          <span>
            <span data-lang-en>of {TRANSACTIONS.length} business steps split</span>
            <span data-lang-vi>trên {TRANSACTIONS.length} bước nghiệp vụ bị tách</span>
          </span>
        </div>
      </div>

      <p className={verdict === 'too-small' ? 'swagn-verdict is-bad' : 'swagn-verdict'}>
        <span data-lang-en>{verdictEn}</span>
        <span data-lang-vi>{verdictVi}</span>
      </p>
    </div>
  );
}
