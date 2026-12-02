import React, { useId, useState } from 'react';
import { chainUptime, chainVerdictKind, downtimeMinutesPerMonth, type Call } from './swa-quantum-model';

// "How often can the kiosk give a quote?" (arch-quantum-scope). The quote screen waits on three
// services, plus any number of extra ones at 99.99% each. Each of the three can be switched from
// "wait for the answer" to "use a cached copy". The screen is up only when every waiting call
// answers, assuming failures are independent, so its uptime is the product of theirs (the same
// arithmetic as Netflix's Hystrix wiki). Deterministic first render. Logic: swa-quantum-model.ts.

type Svc = { key: string; en: string; vi: string; staleEn: string; staleVi: string };
const SERVICES: Svc[] = [
  { key: 'pricing', en: 'Pricing', vi: 'Định giá', staleEn: "yesterday's prices", staleVi: 'giá của hôm qua' },
  { key: 'rules', en: 'Assessment rules', vi: 'Quy tắc thẩm định', staleEn: 'rules missing this week’s new model', staleVi: 'quy tắc chưa có mẫu máy mới tuần này' },
  { key: 'customer', en: 'Customer record', vi: 'Hồ sơ khách hàng', staleEn: 'an address changed today', staleVi: 'địa chỉ vừa đổi trong ngày' },
];
const UPTIMES = [0.99, 0.999, 0.9999];
const EXTRA_MAX = 27;

const pct = (u: number, lang: 'en' | 'vi', digits = 3) =>
  `${(u * 100).toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN', { maximumFractionDigits: digits })}%`;
const mins = (m: number, lang: 'en' | 'vi') =>
  m >= 120
    ? lang === 'en'
      ? `${(m / 60).toLocaleString('en-US', { maximumFractionDigits: 1 })} hours`
      : `${(m / 60).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} giờ`
    : lang === 'en'
      ? `${Math.round(m).toLocaleString('en-US')} min`
      : `${Math.round(m).toLocaleString('vi-VN')} phút`;

// bar chart geometry
const CW = 640;
const LABEL_W = 170;
const BAR_H = 16;
const GAP = 10;

export default function SwaQuantumSyncChainDemo() {
  const sliderId = useId();
  const [uptime, setUptime] = useState<number[]>([0.999, 0.999, 0.9999]);
  const [mode, setMode] = useState<Call['mode'][]>(['wait', 'wait', 'wait']);
  const [extra, setExtra] = useState(0);

  const calls: Call[] = [
    ...SERVICES.map((_, i) => ({ uptime: uptime[i], mode: mode[i] })),
    ...Array.from({ length: extra }, () => ({ uptime: 0.9999, mode: 'wait' as const })),
  ];
  const u = chainUptime(calls);
  const down = downtimeMinutesPerMonth(u);
  const waiting = calls.filter((c) => c.mode === 'wait').length;
  const verdict = chainVerdictKind(waiting);
  const cached = SERVICES.filter((_, i) => mode[i] === 'cached');

  // bars: each waiting named service, the extra ones together, then the screen's total
  const bars: { en: string; vi: string; m: number; total?: boolean }[] = [];
  SERVICES.forEach((s, i) => {
    if (mode[i] === 'wait') bars.push({ en: s.en, vi: s.vi, m: downtimeMinutesPerMonth(uptime[i]) });
  });
  if (extra > 0)
    bars.push({ en: `${extra} more at 99.99%`, vi: `${extra} service khác, 99,99%`, m: downtimeMinutesPerMonth(chainUptime(calls.slice(3))) });
  bars.push({ en: 'Quote screen', vi: 'Màn hình báo giá', m: down, total: true });
  const maxM = Math.max(...bars.map((b) => b.m), 1);
  const CH = bars.length * (BAR_H + GAP) + 26;
  const x = (m: number) => (m / maxM) * (CW - LABEL_W - 90);

  const set = <T,>(arr: T[], i: number, v: T) => arr.map((a, j) => (j === i ? v : a));

  return (
    <div className="swaqs">
      {SERVICES.map((s, i) => (
        <div key={s.key} className="sd-controls swaqs-row">
          <b className="swaqs-name">
            <span data-lang-en>{s.en}</span>
            <span data-lang-vi>{s.vi}</span>
          </b>
          <div className="sd-group" role="group" aria-label={`${s.en} uptime`}>
            <span>
              <span data-lang-en>up</span>
              <span data-lang-vi>chạy</span>
            </span>
            {UPTIMES.map((v) => (
              <button key={v} type="button" className={uptime[i] === v ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={uptime[i] === v} onClick={() => setUptime(set(uptime, i, v))}>
                <span data-lang-en>{pct(v, 'en', 2)}</span>
                <span data-lang-vi>{pct(v, 'vi', 2)}</span>
              </button>
            ))}
          </div>
          <div className="sd-group" role="group" aria-label={`How the quote screen uses ${s.en}`}>
            <button type="button" className={mode[i] === 'wait' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode[i] === 'wait'} onClick={() => setMode(set(mode, i, 'wait'))}>
              <span data-lang-en>wait for answer</span>
              <span data-lang-vi>gọi và chờ</span>
            </button>
            <button type="button" className={mode[i] === 'cached' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode[i] === 'cached'} onClick={() => setMode(set(mode, i, 'cached'))}>
              <span data-lang-en>cached copy</span>
              <span data-lang-vi>dùng bản lưu sẵn</span>
            </button>
          </div>
        </div>
      ))}
      <div className="sd-controls">
        <div className="sd-group swaqs-slider">
          <label htmlFor={sliderId}>
            <span data-lang-en>Other services the screen also waits on (99.99% each)</span>
            <span data-lang-vi>Số service khác màn hình cũng phải chờ (mỗi cái 99,99%)</span>
          </label>
          <input id={sliderId} type="range" min={0} max={EXTRA_MAX} value={extra} onChange={(e) => setExtra(Number(e.target.value))} />
          <b className="swaqs-n">{extra}</b>
        </div>
      </div>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>{waiting}</b>
          <span>
            <span data-lang-en>calls it waits on</span>
            <span data-lang-vi>lời gọi phải chờ</span>
          </span>
        </div>
        <div className={u < 0.999 ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>
            <span data-lang-en>{pct(u, 'en')}</span>
            <span data-lang-vi>{pct(u, 'vi')}</span>
          </b>
          <span>
            <span data-lang-en>quote screen up</span>
            <span data-lang-vi>màn hình báo giá chạy được</span>
          </span>
        </div>
        <div className={u < 0.999 ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>
            <span data-lang-en>{mins(down, 'en')}</span>
            <span data-lang-vi>{mins(down, 'vi')}</span>
          </b>
          <span>
            <span data-lang-en>down per 30-day month</span>
            <span data-lang-vi>không báo giá được mỗi tháng 30 ngày</span>
          </span>
        </div>
      </div>

      <div className="swaqs-chart-wrap">
        <svg viewBox={`0 0 ${CW} ${CH}`} className="swaqs-chart" role="img" aria-label={`Quote screen is up ${pct(u, 'en')} of the time, about ${mins(down, 'en')} down per month.`}>
          <text x={LABEL_W} y={14} className="swaqs-axis">
            <tspan data-lang-en>minutes down per 30-day month</tspan>
            <tspan data-lang-vi>số phút sập mỗi tháng 30 ngày</tspan>
          </text>
          {bars.map((b, i) => {
            const y = 26 + i * (BAR_H + GAP);
            return (
              <g key={i}>
                <text x={LABEL_W - 8} y={y + BAR_H - 3} textAnchor="end" className={b.total ? 'swaqs-label is-total' : 'swaqs-label'}>
                  <tspan data-lang-en>{b.en}</tspan>
                  <tspan data-lang-vi>{b.vi}</tspan>
                </text>
                <rect x={LABEL_W} y={y} width={Math.max(x(b.m), 1.5)} height={BAR_H} className={b.total ? 'swaqs-bar is-total' : 'swaqs-bar'} />
                <text x={LABEL_W + Math.max(x(b.m), 1.5) + 6} y={y + BAR_H - 3} className="swaqs-value">
                  <tspan data-lang-en>{mins(b.m, 'en')}</tspan>
                  <tspan data-lang-vi>{mins(b.m, 'vi')}</tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className={u < 0.999 ? 'swaqs-verdict is-bad' : 'swaqs-verdict'}>
        {verdict === 'none' ? (
          <>
            <span data-lang-en>The screen waits on nothing, so no outage elsewhere stops a quote. </span>
            <span data-lang-vi>Màn hình không phải chờ ai, nên sự cố ở nơi khác không chặn được việc báo giá. </span>
          </>
        ) : verdict === 'single' ? (
          <>
            <span data-lang-en>The screen waits on one call, so it is exactly as available as that one service. </span>
            <span data-lang-vi>Màn hình chỉ chờ một lời gọi, nên nó ổn định đúng bằng service đó. </span>
          </>
        ) : (
          <>
            <span data-lang-en>The screen is up only when all {waiting} waiting calls answer, so their downtimes add up: the red bar is longer than any one service's. </span>
            <span data-lang-vi>Màn hình chỉ chạy khi cả {waiting} lời gọi đang chờ đều trả lời, nên thời gian sập của chúng cộng dồn lại: thanh đỏ dài hơn thanh của bất kỳ service riêng lẻ nào. </span>
          </>
        )}
        {cached.length > 0 && (
          <>
            <span data-lang-en>The cost of the cached copies: a quote may use {cached.map((s) => s.staleEn).join(', ')}.</span>
            <span data-lang-vi>Cái giá của bản lưu sẵn: báo giá có thể dựa trên {cached.map((s) => s.staleVi).join(', ')}.</span>
          </>
        )}
      </p>
    </div>
  );
}
