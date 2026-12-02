import React, { useEffect, useId, useState } from 'react';
import { MAX_CALLS, PAGES, TIMEOUTS_MS, histogram, simulatePages } from './swa-distributed-model';

// "Your order page calls N services" (arch-monolith-or-distributed). A page load calls N services at the same
// time and waits for the slowest one, or for the timeout. 1,000 seeded page loads give the average, the 95th
// and 99th percentile and the share of pages that hit the timeout. Logic: swa-distributed-model.ts.
// Deterministic first render; without JS the controls stay hidden and the table for 1 to 8 calls is shown.

const AXIS_MAX = 500;
const BIN = 20;
const CW = 640;
const CH = 210;
const PAD_L = 44;
const PAD_R = 14;
const PAD_T = 24;
const PAD_B = 38;
const ms = (n: number, lang: 'en' | 'vi') => `${Math.round(n).toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN')} ms`;
const pct = (n: number, lang: 'en' | 'vi') => `${(n * 100).toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN', { maximumFractionDigits: 1 })}%`;

export default function SwaTailLatencyDemo() {
  const id = useId();
  const [live, setLive] = useState(false);
  const [calls, setCalls] = useState(5);
  const [timeout, setTimeoutMs] = useState(500);
  useEffect(() => setLive(true), []);

  const r = simulatePages(calls, timeout);
  const one = simulatePages(1, timeout);
  const bins = histogram(r.times, BIN, AXIS_MAX);
  const plotW = CW - PAD_L - PAD_R;
  const plotH = CH - PAD_T - PAD_B;
  const bw = plotW / bins.length;
  const x = (v: number) => PAD_L + (Math.min(v, AXIS_MAX) / AXIS_MAX) * plotW;
  const logMax = Math.log10(PAGES + 1);
  const yv = (c: number) => (Math.log10(c + 1) / logMax) * plotH;
  const ratio = r.p95 / r.avg;
  const ratioTxt = ratio.toLocaleString('en-US', { maximumFractionDigits: 1 });
  const ratioTxtVi = ratio.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  const label = `${calls} remote call${calls === 1 ? '' : 's'} per page, ${timeout} ms timeout: average ${Math.round(r.avg)} ms, 95th percentile ${Math.round(r.p95)} ms, 99th percentile ${Math.round(r.p99)} ms, ${pct(r.timeoutShare, 'en')} of pages hit the timeout.`;
  const labelVi = `${calls} lời gọi từ xa mỗi trang, timeout ${timeout} ms: trung bình ${Math.round(r.avg)} ms, phân vị 95 là ${Math.round(r.p95)} ms, phân vị 99 là ${Math.round(r.p99)} ms, ${pct(r.timeoutShare, 'vi')} số trang chạm timeout.`;
  const markers = [
    { key: 'avg', v: r.avg, en: 'average', vi: 'trung bình', dy: 0 },
    { key: 'p95', v: r.p95, en: 'p95', vi: 'p95', dy: 14 },
    { key: 'p99', v: r.p99, en: 'p99', vi: 'p99', dy: 28 },
  ];

  return (
    <div className={live ? 'swatl is-live' : 'swatl'}>
      <div className="swatl-controls">
        <div className="sd-controls">
          <div className="sd-group swatl-slider">
            <label htmlFor={`${id}-n`}>
              <span data-lang-en>Remote calls per page load</span>
              <span data-lang-vi>Số lời gọi từ xa mỗi lần tải trang</span>
            </label>
            <input id={`${id}-n`} type="range" min={1} max={MAX_CALLS} value={calls} onChange={(e) => setCalls(Number(e.target.value))} />
            <b className="swatl-n">{calls}</b>
          </div>
          <div className="sd-group" role="group" aria-labelledby={`${id}-to`}>
            <span id={`${id}-to`}>
              <span data-lang-en>Give up after</span>
              <span data-lang-vi>Bỏ cuộc sau</span>
            </span>
            {TIMEOUTS_MS.map((t) => (
              <button key={t} type="button" className={timeout === t ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={timeout === t} onClick={() => setTimeoutMs(t)}>
                {t} ms
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>
            <span data-lang-en>{ms(r.avg, 'en')}</span>
            <span data-lang-vi>{ms(r.avg, 'vi')}</span>
          </b>
          <span>
            <span data-lang-en>average page</span>
            <span data-lang-vi>trang trung bình</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>
            <span data-lang-en>{ms(r.p95, 'en')}</span>
            <span data-lang-vi>{ms(r.p95, 'vi')}</span>
          </b>
          <span>
            <span data-lang-en>p95: 1 page in 20 is slower</span>
            <span data-lang-vi>p95: cứ 20 trang có 1 trang chậm hơn</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>
            <span data-lang-en>{ms(r.p99, 'en')}</span>
            <span data-lang-vi>{ms(r.p99, 'vi')}</span>
          </b>
          <span>
            <span data-lang-en>p99: 1 page in 100 is slower</span>
            <span data-lang-vi>p99: cứ 100 trang có 1 trang chậm hơn</span>
          </span>
        </div>
        <div className={r.timeoutShare > 0 ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>
            <span data-lang-en>{pct(r.timeoutShare, 'en')}</span>
            <span data-lang-vi>{pct(r.timeoutShare, 'vi')}</span>
          </b>
          <span>
            <span data-lang-en>pages that hit the timeout</span>
            <span data-lang-vi>trang chạm timeout</span>
          </span>
        </div>
      </div>

      <div className="swatl-chart-wrap">
        <span id={`${id}-d`} hidden>
          <span data-lang-en>{label}</span>
          <span data-lang-vi>{labelVi}</span>
        </span>
        <svg viewBox={`0 0 ${CW} ${CH}`} className="swatl-chart" role="img" aria-labelledby={`${id}-d`}>
          <text x={PAD_L} y={14} className="swatl-axis">
            <tspan data-lang-en>page loads per 20 ms (log scale)</tspan>
            <tspan data-lang-vi>số lần tải trang theo mỗi 20 ms (thang log)</tspan>
          </text>
          {[1, 10, 100, 1000].map((c) => (
            <g key={c}>
              <line x1={PAD_L} x2={CW - PAD_R} y1={PAD_T + plotH - yv(c)} y2={PAD_T + plotH - yv(c)} className="swatl-grid" />
              <text x={PAD_L - 6} y={PAD_T + plotH - yv(c) + 4} textAnchor="end" className="swatl-axis">
                {c.toLocaleString('en-US')}
              </text>
            </g>
          ))}
          {bins.map((c, i) =>
            c > 0 ? <rect key={i} x={PAD_L + i * bw + 1} y={PAD_T + plotH - yv(c)} width={bw - 2} height={yv(c)} className="swatl-bar" /> : null,
          )}
          <line x1={PAD_L} x2={CW - PAD_R} y1={PAD_T + plotH} y2={PAD_T + plotH} className="swatl-baseline" />
          {[0, 100, 200, 300, 400, 500].map((t) => (
            <text key={t} x={x(t)} y={PAD_T + plotH + 16} textAnchor="middle" className="swatl-axis">
              {t === 500 ? '500+' : t}
            </text>
          ))}
          <text x={CW - PAD_R} y={CH - 4} textAnchor="end" className="swatl-axis">
            <tspan data-lang-en>time for the page to load, ms</tspan>
            <tspan data-lang-vi>thời gian tải trang, ms</tspan>
          </text>
          {markers.map((m) => (
            <g key={m.key}>
              <line x1={x(m.v)} x2={x(m.v)} y1={PAD_T + m.dy} y2={PAD_T + plotH} className={m.key === 'avg' ? 'swatl-mark' : 'swatl-mark is-tail'} />
              <text x={x(m.v) + (x(m.v) > CW - 90 ? -5 : 5)} y={PAD_T + m.dy + 10} textAnchor={x(m.v) > CW - 90 ? 'end' : 'start'} className={m.key === 'avg' ? 'swatl-mark-label' : 'swatl-mark-label is-tail'}>
                <tspan data-lang-en>{`${m.en} ${Math.round(m.v)}`}</tspan>
                <tspan data-lang-vi>{`${m.vi} ${Math.round(m.v)}`}</tspan>
              </text>
            </g>
          ))}
        </svg>
      </div>

      <p className={r.timeoutShare > 0 ? 'swatl-verdict is-bad' : 'swatl-verdict'}>
        <span data-lang-en>
          With {calls} {calls === 1 ? 'call' : 'calls'} per page, the slowest 5% of pages take {ms(r.p95, 'en')} or more, {ratioTxt} times the average.{calls > 1 ? ` With one call the same timeout gives an average of ${ms(one.avg, 'en')} and a p95 of ${ms(one.p95, 'en')}.` : ''}{' '}
          {r.timeoutShare > 0 ? `${pct(r.timeoutShare, 'en')} of pages hit the ${timeout} ms timeout and had to show a fallback.` : `No page hit the ${timeout} ms timeout: the slowest call stayed under it.`}
        </span>
        <span data-lang-vi>
          Với {calls} lời gọi mỗi trang, 5% trang chậm nhất mất từ {ms(r.p95, 'vi')} trở lên, gấp {ratioTxtVi} lần mức trung bình.{calls > 1 ? ` Với một lời gọi, cùng timeout này cho trung bình ${ms(one.avg, 'vi')} và p95 là ${ms(one.p95, 'vi')}.` : ''}{' '}
          {r.timeoutShare > 0 ? `${pct(r.timeoutShare, 'vi')} số trang chạm timeout ${timeout} ms nên phải hiện bản dự phòng.` : `Không trang nào chạm timeout ${timeout} ms: lời gọi chậm nhất vẫn nằm dưới ngưỡng.`}
        </span>
      </p>

      <div className="swatl-table-wrap">
        <table className="swatl-table">
          <thead>
            <tr>
              <th scope="col">
                <span data-lang-en>Calls per page</span>
                <span data-lang-vi>Số lời gọi mỗi trang</span>
              </th>
              <th scope="col">
                <span data-lang-en>Average</span>
                <span data-lang-vi>Trung bình</span>
              </th>
              <th scope="col">p95</th>
              <th scope="col">p99</th>
              <th scope="col">
                <span data-lang-en>Hit the timeout</span>
                <span data-lang-vi>Chạm timeout</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: MAX_CALLS }, (_, i) => i + 1).map((n) => {
              const t = simulatePages(n, timeout);
              return (
                <tr key={n} className={live && n === calls ? 'is-row-on' : undefined}>
                  <th scope="row">{n}</th>
                  <td>
                    <span data-lang-en>{ms(t.avg, 'en')}</span>
                    <span data-lang-vi>{ms(t.avg, 'vi')}</span>
                  </td>
                  <td>
                    <span data-lang-en>{ms(t.p95, 'en')}</span>
                    <span data-lang-vi>{ms(t.p95, 'vi')}</span>
                  </td>
                  <td>
                    <span data-lang-en>{ms(t.p99, 'en')}</span>
                    <span data-lang-vi>{ms(t.p99, 'vi')}</span>
                  </td>
                  <td>
                    <span data-lang-en>{pct(t.timeoutShare, 'en')}</span>
                    <span data-lang-vi>{pct(t.timeoutShare, 'vi')}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
