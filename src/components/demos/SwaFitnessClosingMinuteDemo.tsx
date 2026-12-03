import React, { useId, useState } from 'react';
import {
  INSTANCES,
  KILL_AT,
  PER_INSTANCE,
  PROMISE_MS,
  SECONDS,
  alertFires,
  closingMinute,
  promiseBroken,
  type Stat,
} from './swa-fitness-model';

// "Alert on the right number": the last minute of a Going, Going, Gone auction. The reader sets
// how many bidders rush in, can kill one BidCapture instance at 40 s, and picks what the alert
// watches (average, p99 or max) and its threshold. The chart shows all three numbers per second,
// the chosen one in bold, and marks the seconds where the post's promise (99 of 100 bids within
// 1 s) broke. The model lives in swa-fitness-model.ts (tested in src/utils/swa-fitness-model.test.ts).
// Deterministic: no sampling, so server and client render the same first frame.

const STATS: { id: Stat; en: string; vi: string }[] = [
  { id: 'avg', en: 'average', vi: 'trung bình' },
  { id: 'p99', en: 'p99', vi: 'p99' },
  { id: 'max', en: 'slowest bid', vi: 'lượt chậm nhất' },
];
const THRESHOLDS = [250, 500, 1000];

const ms = (v: number, lang: 'en' | 'vi') =>
  v >= 1000
    ? `${(v / 1000).toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN', { maximumFractionDigits: 1 })} s`
    : `${Math.round(v).toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN')} ms`;
const num = (v: number, lang: 'en' | 'vi') => Math.round(v).toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN');

// chart geometry (log scale for latency)
const CW = 660;
const PAD = { l: 52, r: 16, t: 50, b: 30 };
const PH = 220; // plot height
const LANE = 16;
const LANES_TOP = PAD.t + PH + PAD.b;
const LANE_STEP = LANE + 22;
const CH = LANES_TOP + 18 + 3 * LANE_STEP;
const Y_MIN = 50;
const Y_MAX = 10000;
const Y_TICKS = [50, 100, 250, 500, 1000, 2500, 5000, 10000];
const x = (t: number) => PAD.l + (t / SECONDS) * (CW - PAD.l - PAD.r);
const y = (v: number) => {
  const c = Math.min(Math.max(v, Y_MIN), Y_MAX);
  return PAD.t + PH - ((Math.log(c) - Math.log(Y_MIN)) / (Math.log(Y_MAX) - Math.log(Y_MIN))) * PH;
};

/** screen-reader label in both languages (aria-label alone cannot be translated by the lang switch) */
function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

export default function SwaFitnessClosingMinuteDemo() {
  const sliderId = useId();
  const uid = useId();
  const killLabel = `${uid}-kill`;
  const statLabel = `${uid}-stat`;
  const thrLabel = `${uid}-thr`;
  const chartLabel = `${uid}-chart`;
  const [bidders, setBidders] = useState(3000);
  const [kill, setKill] = useState(true);
  const [stat, setStat] = useState<Stat>('avg');
  const [threshold, setThreshold] = useState(500);

  const secs = closingMinute(bidders, kill);
  const broken = secs.filter(promiseBroken).length;
  const a = alertFires(secs, stat, threshold);
  const slow = secs.reduce((n, s) => n + s.slowBids, 0);
  const total = secs.reduce((n, s) => n + s.bids, 0);
  const statName = STATS.find((s) => s.id === stat)!;

  const path = (k: Stat) => secs.map((s, i) => `${i ? 'L' : 'M'} ${(x(s.t) + (x(1) - x(0)) / 2).toFixed(1)} ${y(s[k]).toFixed(1)}`).join(' ');
  const cell = (t: number) => ({ x: x(t) + 0.5, w: x(1) - x(0) - 1 });
  const laneY = (i: number) => LANES_TOP + 18 + i * LANE_STEP;

  return (
    <div className="swfc">
      <div className="sd-controls">
        <div className="sd-group swfc-slider">
          <label htmlFor={sliderId}>
            <span data-lang-en>Bidders in the last minute</span>
            <span data-lang-vi>Số người đặt giá trong phút cuối</span>
          </label>
          <input id={sliderId} type="range" min={500} max={5000} step={500} value={bidders} onChange={(e) => setBidders(Number(e.target.value))} />
          <b className="swfc-n">
            <span data-lang-en>{num(bidders, 'en')}</span>
            <span data-lang-vi>{num(bidders, 'vi')}</span>
          </b>
        </div>
        <Sr id={killLabel} en="Kill one BidCapture instance at 40 s" vi="Tắt một instance BidCapture ở giây 40" />
        <div className="sd-group" role="group" aria-labelledby={killLabel}>
          <span>
            <span data-lang-en>At 40 s</span>
            <span data-lang-vi>Ở giây 40</span>
          </span>
          <button type="button" className={!kill ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={!kill} onClick={() => setKill(false)}>
            <span data-lang-en>all instances up</span>
            <span data-lang-vi>mọi instance chạy</span>
          </button>
          <button type="button" className={kill ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={kill} onClick={() => setKill(true)}>
            <span data-lang-en>kill one BidCapture</span>
            <span data-lang-vi>tắt một BidCapture</span>
          </button>
        </div>
      </div>
      <div className="sd-controls">
        <Sr id={statLabel} en="What the alert watches" vi="Alert theo dõi con số nào" />
        <div className="sd-group" role="group" aria-labelledby={statLabel}>
          <span>
            <span data-lang-en>Alert watches the</span>
            <span data-lang-vi>Alert theo dõi</span>
          </span>
          {STATS.map((s) => (
            <button key={s.id} type="button" className={stat === s.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={stat === s.id} onClick={() => setStat(s.id)}>
              <span data-lang-en>{s.en}</span>
              <span data-lang-vi>{s.vi}</span>
            </button>
          ))}
        </div>
        <Sr id={thrLabel} en="Alert threshold" vi="Ngưỡng của alert" />
        <div className="sd-group" role="group" aria-labelledby={thrLabel}>
          <span>
            <span data-lang-en>above</span>
            <span data-lang-vi>vượt</span>
          </span>
          {THRESHOLDS.map((t) => (
            <button key={t} type="button" className={threshold === t ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={threshold === t} onClick={() => setThreshold(t)}>
              <span data-lang-en>{ms(t, 'en')}</span>
              <span data-lang-vi>{ms(t, 'vi')}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sd-stats">
        <div className={broken ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>{broken}</b>
          <span>
            <span data-lang-en>seconds the promise broke</span>
            <span data-lang-vi>giây lời hứa bị phá</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>{a.caught}</b>
          <span>
            <span data-lang-en>of them caught by the alert</span>
            <span data-lang-vi>giây trong số đó alert bắt được</span>
          </span>
        </div>
        <div className={a.falseAlarms ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>{a.falseAlarms}</b>
          <span>
            <span data-lang-en>alerts while bidders were fine</span>
            <span data-lang-vi>lần alert khi người dùng vẫn ổn</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>
            <span data-lang-en>{num(slow, 'en')}</span>
            <span data-lang-vi>{num(slow, 'vi')}</span>
          </b>
          <span>
            <span data-lang-en>of {num(total, 'en')} bids took over 1 s</span>
            <span data-lang-vi>trên {num(total, 'vi')} lượt mất hơn 1 s</span>
          </span>
        </div>
      </div>

      <div className="swfc-chart-wrap">
        <Sr
          id={chartLabel}
          en={`Bid latency per second over the auction's last minute. The promise broke in ${broken} seconds; an alert on the ${statName.en} above ${threshold} ms caught ${a.caught} and fired ${a.falseAlarms} times while bidders were fine.`}
          vi={`Độ trễ của lượt đặt giá theo từng giây trong phút cuối của phiên đấu giá. Lời hứa bị phá trong ${broken} giây; alert theo ${statName.vi} vượt ${threshold} ms bắt được ${a.caught} giây và kêu ${a.falseAlarms} lần khi người đặt giá vẫn ổn.`}
        />
        <svg viewBox={`0 0 ${CW} ${CH}`} className="swfc-chart" role="img" aria-labelledby={chartLabel}>
          {secs.filter(promiseBroken).map((s) => (
            <rect key={`b${s.t}`} x={cell(s.t).x} y={PAD.t} width={cell(s.t).w} height={PH} className="swfc-broken-band" />
          ))}
          {Y_TICKS.map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={CW - PAD.r} y1={y(v)} y2={y(v)} className="swfc-grid" />
              <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" className="swfc-tick">
                <tspan data-lang-en>{ms(v, 'en')}</tspan>
                <tspan data-lang-vi>{ms(v, 'vi')}</tspan>
              </text>
            </g>
          ))}
          {[0, 10, 20, 30, 40, 50].map((t) => (
            <text key={t} x={x(t)} y={PAD.t + PH + 16} textAnchor="middle" className="swfc-tick">{t}</text>
          ))}
          <text x={x(60)} y={PAD.t + PH + 16} textAnchor="end" className="swfc-tick">
            <tspan data-lang-en>60 s</tspan>
            <tspan data-lang-vi>60 giây</tspan>
          </text>
          {STATS.map((s, i) => {
            const lx = PAD.l + i * 150;
            return (
              <g key={`lg${s.id}`}>
                <line x1={lx} x2={lx + 26} y1={14} y2={14} className={`swfc-line is-${s.id}${s.id === stat ? ' is-picked' : ''}`} />
                <text x={lx + 32} y={18} className="swfc-tick">
                  <tspan data-lang-en>{s.en}</tspan>
                  <tspan data-lang-vi>{s.vi}</tspan>
                </text>
              </g>
            );
          })}
          {kill && (
            <g>
              <line x1={x(KILL_AT)} x2={x(KILL_AT)} y1={PAD.t - 8} y2={PAD.t + PH} className="swfc-kill" />
              <text x={x(KILL_AT) - 6} y={PAD.t - 10} textAnchor="end" className="swfc-kill-label">
                <tspan data-lang-en>one BidCapture instance killed</tspan>
                <tspan data-lang-vi>một instance BidCapture bị tắt</tspan>
              </text>
            </g>
          )}
          {STATS.filter((s) => s.id !== stat).map((s) => (
            <path key={s.id} d={path(s.id)} className={`swfc-line is-${s.id}`} />
          ))}
          <path d={path(stat)} className={`swfc-line is-${stat} is-picked`} />
          <line x1={PAD.l} x2={CW - PAD.r} y1={y(threshold)} y2={y(threshold)} className="swfc-threshold" />
          <text x={PAD.l + 6} y={y(threshold) - 6} className="swfc-threshold-label">
            <tspan data-lang-en>alert line: {statName.en} above {ms(threshold, 'en')}</tspan>
            <tspan data-lang-vi>ngưỡng alert: {statName.vi} vượt {ms(threshold, 'vi')}</tspan>
          </text>

          {/* lanes: promise broken, alert firing, auctioneer heartbeat */}
          {[
            { en: 'promise broken', vi: 'lời hứa bị phá' },
            { en: 'alert firing', vi: 'alert đang kêu' },
            { en: 'auctioneer heartbeat, every 5 s', vi: 'nhịp tim của auctioneer, mỗi 5 giây' },
          ].map((l, i) => (
            <text key={l.en} x={x(0)} y={laneY(i) - 5} className="swfc-lane-label">
              <tspan data-lang-en>{l.en}</tspan>
              <tspan data-lang-vi>{l.vi}</tspan>
            </text>
          ))}
          {secs.map((s) => (
            <g key={`l${s.t}`}>
              <rect x={cell(s.t).x} y={laneY(0)} width={cell(s.t).w} height={LANE} className={promiseBroken(s) ? 'swfc-cell is-broken' : 'swfc-cell'} />
              <rect x={cell(s.t).x} y={laneY(1)} width={cell(s.t).w} height={LANE} className={s[stat] > threshold ? 'swfc-cell is-firing' : 'swfc-cell'} />
            </g>
          ))}
          {Array.from({ length: SECONDS / 5 }, (_, k) => k * 5 + 2.5).map((t) => (
            <circle key={`h${t}`} cx={x(t)} cy={laneY(2) + LANE / 2} r="4.5" className="swfc-beat" />
          ))}
        </svg>
      </div>
      <p className="swfc-legend">
        <span data-lang-en>Top: bid latency each second, on a log scale. Solid: average, dashed: p99, dotted: slowest bid; the bold one is what your alert watches. Red band: a second where more than 1 in 100 bids took over 1 s. The lanes below repeat those seconds, the seconds your alert fires, and the auctioneer's heartbeat.</span>
        <span data-lang-vi>Phía trên: độ trễ của lượt đặt giá theo từng giây, trục log. Nét liền: trung bình, nét gạch: p99, nét chấm: lượt chậm nhất; đường in đậm là con số alert đang theo dõi. Dải đỏ: giây có hơn 1 trên 100 lượt mất quá 1 s. Các hàng bên dưới lặp lại những giây đó, những giây alert kêu, và nhịp tim của auctioneer.</span>
      </p>
      <p className="swfc-legend">
        <span data-lang-en>Assumptions: say {INSTANCES} BidCapture instances each take {PER_INSTANCE} bids a second, a bid takes 60 ms on an idle instance and longer as it gets busy, and bids pile up sharply in the last seconds. The auctioneer's input runs on its own component, AuctioneerCapture, so its heartbeat does not share BidCapture's load.</span>
        <span data-lang-vi>Giả định: giả sử có {INSTANCES} instance BidCapture, mỗi cái nhận {PER_INSTANCE} lượt đặt giá mỗi giây; một lượt mất 60 ms khi instance rảnh và lâu hơn khi nó bận; lượt đặt giá dồn mạnh vào mấy giây cuối. Phần nhập giá của auctioneer chạy trên component riêng, AuctioneerCapture, nên nhịp tim của nó không chịu tải chung với BidCapture.</span>
      </p>
      <p className={broken && a.caught < broken ? 'swfc-verdict is-bad' : 'swfc-verdict'}>
        {broken === 0 && a.seconds === 0 && (
          <>
            <span data-lang-en>The promise held and the alert stayed quiet. Add bidders or kill an instance to see where it starts to break.</span>
            <span data-lang-vi>Lời hứa được giữ và alert im lặng. Thử tăng số người đặt giá hoặc tắt một instance để xem từ đâu bắt đầu hỏng.</span>
          </>
        )}
        {broken === 0 && a.seconds > 0 && (
          <>
            <span data-lang-en>The promise held, yet the alert fired in {a.seconds} seconds. An alert that goes off while users are fine teaches people to ignore it.</span>
            <span data-lang-vi>Lời hứa vẫn giữ, vậy mà alert kêu trong {a.seconds} giây. Alert cứ kêu khi người dùng vẫn ổn thì dần dần chẳng ai để ý nữa.</span>
          </>
        )}
        {broken > 0 && a.caught === 0 && (
          <>
            <span data-lang-en>The promise broke in {broken} seconds and this alert never fired. Most bids were still fast, so the {statName.en} looked fine while the slowest bidders waited.</span>
            <span data-lang-vi>Lời hứa bị phá trong {broken} giây mà alert này không kêu lần nào. Phần lớn lượt đặt giá vẫn nhanh, nên con số {statName.vi} trông vẫn ổn trong khi những người chậm nhất phải chờ.</span>
          </>
        )}
        {broken > 0 && a.caught > 0 && (
          <>
            <span data-lang-en>
              The alert caught {a.caught} of the {broken} bad seconds{a.missed ? `, and missed ${a.missed}` : ''}.
              {a.falseAlarms ? ` It also fired ${a.falseAlarms} times while bidders were fine: an early warning, or noise, depending on who gets paged.` : ' No false alarms.'}
            </span>
            <span data-lang-vi>
              Alert bắt được {a.caught} trên {broken} giây có vấn đề{a.missed ? `, bỏ sót ${a.missed}` : ''}.
              {a.falseAlarms ? ` Nó cũng kêu ${a.falseAlarms} lần khi người dùng vẫn ổn: là cảnh báo sớm hay là nhiễu thì tùy ai phải thức dậy xử lý.` : ' Không có lần báo nhầm nào.'}
            </span>
          </>
        )}
      </p>
    </div>
  );
}
