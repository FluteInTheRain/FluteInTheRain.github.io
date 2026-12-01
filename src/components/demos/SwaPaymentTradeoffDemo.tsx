import React, { useId, useState } from 'react';

// The Auction -> Payment example from Richards & Ford, ch. 7: Payment handles one payment
// every 500 ms. When many auctions end at the same moment, a synchronous call binds Auction to
// Payment's pace and later calls fail; a queue lets them wait their turn.
// Model (stated in the UI): all auctions end at t = 0; Payment works on one payment at a time.
// Sync: the Auction service waits up to TIMEOUT for each answer, then gives up (call fails).
// Async: every payment goes on a queue and is processed in order; none fail.
// Fully deterministic, so server and client render the same first frame.

const SERVICE_S = 0.5;
const MAX_N = 40;
const TIMEOUTS = [0.5, 1, 2];

type Mode = 'sync' | 'async';
type Row = { start: number; end: number; ok: boolean };

function simulate(n: number, mode: Mode, timeout: number): Row[] {
  const rows: Row[] = [];
  let free = 0; // when Payment is next free
  for (let i = 0; i < n; i++) {
    const start = free;
    const end = start + SERVICE_S;
    if (mode === 'async' || end <= timeout + 1e-9) {
      rows.push({ start, end, ok: true });
      free = end;
    } else {
      // the caller gave up at `timeout`; Payment never works on it
      rows.push({ start: timeout, end: timeout, ok: false });
    }
  }
  return rows;
}

const fmt = (s: number, lang: 'en' | 'vi') =>
  `${s.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN', { maximumFractionDigits: 1 })} s`;

// chart geometry
const CW = 640;
const PAD = { l: 34, r: 16, t: 26, b: 44 };
const ROW = 11;
const ROWGAP = 3;

export default function SwaPaymentTradeoffDemo() {
  const sliderId = useId();
  const [n, setN] = useState(10);
  const [mode, setMode] = useState<Mode>('sync');
  const [timeout, setTimeoutS] = useState(1);

  const rows = simulate(n, mode, timeout);
  const ok = rows.filter((r) => r.ok).length;
  const failed = n - ok;
  const lastDone = rows.reduce((m, r) => (r.ok ? Math.max(m, r.end) : m), 0);

  const tMax = Math.max(n * SERVICE_S, 2);
  const CH = PAD.t + n * (ROW + ROWGAP) + PAD.b;
  const x = (t: number) => PAD.l + (t / tMax) * (CW - PAD.l - PAD.r);
  const tickStep = tMax <= 5 ? 0.5 : tMax <= 10 ? 1 : tMax <= 20 ? 2 : 5;
  const ticks: number[] = [];
  for (let t = 0; t <= tMax + 1e-9; t += tickStep) ticks.push(Number(t.toFixed(2)));

  return (
    <div className="swapay">
      <div className="sd-controls">
        <div className="sd-group swapay-slider">
          <label htmlFor={sliderId}>
            <span data-lang-en>Auctions ending at the same moment</span>
            <span data-lang-vi>Số phiên đấu giá kết thúc cùng lúc</span>
          </label>
          <input id={sliderId} type="range" min={1} max={MAX_N} value={n} onChange={(e) => setN(Number(e.target.value))} />
          <b className="swapay-n">{n}</b>
        </div>
      </div>
      <div className="sd-controls">
        <div className="sd-group" role="group" aria-label="How Auction calls Payment">
          <span>
            <span data-lang-en>Auction calls Payment</span>
            <span data-lang-vi>Auction gọi Payment</span>
          </span>
          <button type="button" className={mode === 'sync' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode === 'sync'} onClick={() => setMode('sync')}>
            <span data-lang-en>directly (sync)</span>
            <span data-lang-vi>gọi trực tiếp (sync)</span>
          </button>
          <button type="button" className={mode === 'async' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode === 'async'} onClick={() => setMode('async')}>
            <span data-lang-en>through a queue (async)</span>
            <span data-lang-vi>qua hàng đợi (async)</span>
          </button>
        </div>
        {mode === 'sync' && (
          <div className="sd-group" role="group" aria-label="How long Auction waits">
            <span>
              <span data-lang-en>Auction gives up after</span>
              <span data-lang-vi>Auction chờ tối đa</span>
            </span>
            {TIMEOUTS.map((t) => (
              <button key={t} type="button" className={timeout === t ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={timeout === t} onClick={() => setTimeoutS(t)}>
                <span data-lang-en>{fmt(t, 'en')}</span>
                <span data-lang-vi>{fmt(t, 'vi')}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>{ok}</b>
          <span>
            <span data-lang-en>payments done</span>
            <span data-lang-vi>thanh toán xong</span>
          </span>
        </div>
        <div className={failed > 0 ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>{failed}</b>
          <span>
            <span data-lang-en>calls failed</span>
            <span data-lang-vi>lần gọi thất bại</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>
            <span data-lang-en>{fmt(lastDone, 'en')}</span>
            <span data-lang-vi>{fmt(lastDone, 'vi')}</span>
          </b>
          <span>
            <span data-lang-en>last payment done</span>
            <span data-lang-vi>khoản cuối xong lúc</span>
          </span>
        </div>
      </div>

      <div className="swapay-chart-wrap">
        <svg viewBox={`0 0 ${CW} ${CH}`} className="swapay-chart" role="img" aria-label={`${n} auctions end at once. ${mode === 'sync' ? `Direct calls, Auction waits ${timeout} s` : 'Queued'}: ${ok} payments done, ${failed} failed.`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={PAD.t - 6} y2={CH - PAD.b} className="swapay-grid" />
              <text x={x(t)} y={CH - PAD.b + 16} textAnchor="middle" className="swapay-tick">
                <tspan data-lang-en>{t.toLocaleString('en-US')}</tspan>
                <tspan data-lang-vi>{t.toLocaleString('vi-VN')}</tspan>
              </text>
            </g>
          ))}
          <text x={CW - PAD.r} y={CH - 4} textAnchor="end" className="swapay-tick">
            <tspan data-lang-en>seconds after the auctions end</tspan>
            <tspan data-lang-vi>giây, tính từ lúc các phiên kết thúc</tspan>
          </text>
          {mode === 'sync' && (
            <g>
              <line x1={x(timeout)} x2={x(timeout)} y1={PAD.t - 14} y2={CH - PAD.b} className="swapay-limit" />
              <text x={x(timeout) + 6} y={PAD.t - 10} className="swapay-limit-label">
                <tspan data-lang-en>Auction stops waiting</tspan>
                <tspan data-lang-vi>Auction thôi chờ</tspan>
              </text>
            </g>
          )}
          {rows.map((r, i) => {
            const y = PAD.t + i * (ROW + ROWGAP);
            return (
              <g key={i}>
                <text x={PAD.l - 6} y={y + ROW - 1} textAnchor="end" className="swapay-rowlabel">{i + 1}</text>
                {r.start > 0 && <rect x={x(0)} y={y + 3} width={x(r.start) - x(0)} height={ROW - 6} className={r.ok ? 'swapay-wait' : 'swapay-wait is-bad'} />}
                {r.ok ? (
                  <rect x={x(r.start)} y={y} width={x(r.end) - x(r.start)} height={ROW} rx="2" className="swapay-work" />
                ) : (
                  <text x={x(r.start) + 4} y={y + ROW - 1} className="swapay-fail">✕</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="swapay-legend">
        <span data-lang-en>Each row is one auction. Thin bar: waiting. Thick bar: Payment working on it (500 ms). ✕: the call failed.</span>
        <span data-lang-vi>Mỗi dòng là một phiên đấu giá. Vạch mảnh: đang chờ. Vạch đậm: Payment đang xử lý (500 ms). ✕: lần gọi thất bại.</span>
      </p>
      <p className={mode === 'sync' && failed > 0 ? 'swapay-verdict is-bad' : 'swapay-verdict'}>
        {mode === 'sync' ? (
          failed > 0 ? (
            <>
              <span data-lang-en>Payment finishes two payments a second. Within a {fmt(timeout, 'en')} wait it can serve {ok}; the other {failed} calls fail. A direct call ties Auction to Payment's pace.</span>
              <span data-lang-vi>Payment chỉ xử lý được hai khoản mỗi giây. Trong {fmt(timeout, 'vi')} chờ, nó phục vụ được {ok} khoản; {failed} lần gọi còn lại thất bại. Gọi trực tiếp khiến Auction phải chạy theo tốc độ của Payment.</span>
            </>
          ) : (
            <>
              <span data-lang-en>Few enough auctions: every direct call gets its answer in time. Push the slider up and watch where it breaks.</span>
              <span data-lang-vi>Ít phiên như vậy thì mọi lần gọi trực tiếp đều kịp có kết quả. Thử kéo thanh trượt lên để xem từ đâu bắt đầu hỏng.</span>
            </>
          )
        ) : (
          <>
            <span data-lang-en>Nothing fails: the queue holds the burst and Payment works through it in order. The cost is time (the last payment lands {fmt(lastDone, 'en')} later) and a queue to run. If auctions kept ending faster than two a second, the queue would only grow.</span>
            <span data-lang-vi>Không lần nào thất bại: hàng đợi giữ cả đợt dồn lên và Payment xử lý lần lượt. Cái giá là thời gian (khoản cuối xong sau {fmt(lastDone, 'vi')}) và thêm một hàng đợi phải vận hành. Nếu các phiên cứ kết thúc nhanh hơn hai phiên mỗi giây mãi, hàng đợi sẽ chỉ dài thêm.</span>
          </>
        )}
      </p>
    </div>
  );
}
