import React, { useEffect, useId, useState } from 'react';
import {
  CALM_ARRIVALS_PER_MIN,
  CHART_MINUTES,
  PER_WORKER_PER_MIN,
  RUSH_MINUTES,
  backlogSeries,
  capacity,
  drainMinutes,
  lastOrderWaitMinutes,
} from './swa-event-model';
import { B, Sr, num } from './SwaEventBits';

// "The lunch rush" (arch-event-driven-broker-mediator). Orders arrive at the rush rate for 10 minutes
// and then at 60 a minute; each station does 30 orders a minute. The broker is a buffer: the chart shows
// how many orders wait in it. Logic: swa-event-model.ts. Deterministic. Controls stay hidden until
// hydration, so without JavaScript the reader sees the starting frame (120 a minute, 3 stations).

const W = 640, H = 212, L = 46, R = 628, T = 14, BOT = 160;

export default function SwaRushDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [rate, setRate] = useState(120);
  const [workers, setWorkers] = useState(3);

  const series = backlogSeries(rate, workers);
  const peak = Math.max(...series);
  const wait = lastOrderWaitMinutes(rate, workers);
  const drain = drainMinutes(rate, workers);
  const cap = capacity(workers);
  const top = Math.max(400, Math.ceil(peak / 400) * 400);
  const X = (m: number) => L + (m / CHART_MINUTES) * (R - L);
  const Y = (q: number) => BOT - (q / top) * (BOT - T);
  const pts = [0, ...series].map((q, m) => `${X(m).toFixed(1)},${Y(q).toFixed(1)}`).join(' ');
  const grid = [0, 1, 2, 3, 4].map((i) => (top / 4) * i);
  const never = drain === Infinity;
  const lab = { rate: `${uid}-r`, workers: `${uid}-w`, chart: `${uid}-c` };
  const chartEn = `Queue length over ${CHART_MINUTES} minutes. The rush lasts ${RUSH_MINUTES} minutes at ${rate} orders a minute against a capacity of ${cap}. The queue peaks at ${num(peak, 'en')} orders. ${never ? 'It never drains.' : peak === 0 ? 'No queue builds.' : `It is empty ${num(drain, 'en')} minutes after the rush.`}`;
  const chartVi = `Độ dài hàng đợi trong ${CHART_MINUTES} phút. Cao điểm kéo dài ${RUSH_MINUTES} phút với ${rate} đơn mỗi phút, trong khi năng lực là ${cap}. Hàng đợi đạt đỉnh ${num(peak, 'vi')} đơn. ${never ? 'Hàng đợi không bao giờ hết.' : peak === 0 ? 'Không có hàng đợi.' : `Hết đơn ${num(drain, 'vi')} phút sau cao điểm.`}`;

  return (
    <div className="swaed">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <label className="swaed-slider">
            <span id={lab.rate}><B en={`Orders a minute in the rush: ${rate}`} vi={`Số đơn mỗi phút lúc cao điểm: ${rate}`} /></span>
            <input type="range" min={60} max={150} step={10} value={rate} aria-labelledby={lab.rate} onChange={(e) => setRate(Number(e.target.value))} />
          </label>
          <label className="swaed-slider">
            <span id={lab.workers}><B en={`Stations: ${workers}`} vi={`Số trạm bếp: ${workers}`} /></span>
            <input type="range" min={1} max={6} step={1} value={workers} aria-labelledby={lab.workers} onChange={(e) => setWorkers(Number(e.target.value))} />
          </label>
        </div>
      </div>
      <p className="swaed-hint">
        <B
          en={`${rate} orders a minute for ${RUSH_MINUTES} minutes, then ${CALM_ARRIVALS_PER_MIN} a minute. ${workers} ${workers === 1 ? 'station does' : 'stations do'} ${PER_WORKER_PER_MIN} orders a minute each, so the kitchen handles ${cap}.`}
          vi={`${rate} đơn mỗi phút trong ${RUSH_MINUTES} phút, rồi ${CALM_ARRIVALS_PER_MIN} đơn mỗi phút. ${workers} trạm bếp, mỗi trạm làm ${PER_WORKER_PER_MIN} đơn mỗi phút, nên bếp xử lý được ${cap}.`}
        />
      </p>

      <div className="swaed-chart-wrap">
        <Sr id={lab.chart} en={chartEn} vi={chartVi} />
        <svg viewBox={`0 0 ${W} ${H}`} className="swaed-chart" role="img" aria-labelledby={lab.chart}>
          <rect x={X(0)} y={T} width={X(RUSH_MINUTES) - X(0)} height={BOT - T} className="swaed-rush" />
          {grid.map((g) => (
            <g key={g}>
              <line x1={L} x2={R} y1={Y(g)} y2={Y(g)} className="swaed-grid" />
              <text x={L - 6} y={Y(g) + 4} textAnchor="end" className="swaed-tick">{num(g, 'en')}</text>
            </g>
          ))}
          <line x1={L} x2={R} y1={BOT} y2={BOT} className="swaed-axis" />
          {[0, 10, 20, 30].map((m) => (
            <text key={m} x={X(m)} y={BOT + 18} textAnchor="middle" className="swaed-tick">{m}</text>
          ))}
          <text x={(L + R) / 2} y={BOT + 38} textAnchor="middle" className="swaed-tick">
            <tspan data-lang-en>minutes since the rush started</tspan>
            <tspan data-lang-vi>phút kể từ lúc bắt đầu cao điểm</tspan>
          </text>
          <polyline points={pts} className="swaed-line" />
        </svg>
      </div>

      <div className="sd-stats">
        <div className="sd-stat"><b>{num(peak, 'en')}</b><span><B en="orders waiting at the peak" vi="đơn đang chờ ở đỉnh" /></span></div>
        <div className="sd-stat"><b><B en={`${num(wait, 'en', 1)} min`} vi={`${num(wait, 'vi', 1)} phút`} /></b><span><B en="wait of the last rush order" vi="thời gian chờ của đơn cuối cao điểm" /></span></div>
        <div className={never ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>{never ? <B en="never" vi="không bao giờ" /> : peak === 0 ? '0' : <B en={`${num(drain, 'en')} min`} vi={`${num(drain, 'vi')} phút`} />}</b>
          <span><B en="until the queue is empty again" vi="cho tới khi hàng đợi hết lại" /></span>
        </div>
      </div>

      <p className={never ? 'swaed-verdict is-bad' : 'swaed-verdict'}>
        {peak === 0 ? (
          <B en="The kitchen keeps up with the rush, so no queue builds." vi="Bếp theo kịp giờ cao điểm nên không có hàng đợi." />
        ) : never ? (
          <B
            en={`After the rush, orders still arrive at ${CALM_ARRIVALS_PER_MIN} a minute and the kitchen handles ${cap}: it is not faster than the arrivals, so the queue never drains.`}
            vi={`Sau cao điểm đơn vẫn tới ${CALM_ARRIVALS_PER_MIN} đơn mỗi phút còn bếp xử lý ${cap}: bếp không nhanh hơn lượng đơn tới, nên hàng đợi không bao giờ hết.`}
          />
        ) : (
          <B
            en={`The queue grows while orders arrive faster than the kitchen works, peaks at ${num(peak, 'en')} and is empty ${num(drain, 'en')} minutes after the rush. Every customer still saw "received" at once.`}
            vi={`Hàng đợi lớn dần khi đơn tới nhanh hơn bếp làm, đạt đỉnh ${num(peak, 'vi')} và hết đơn ${num(drain, 'vi')} phút sau cao điểm. Khách nào cũng vẫn thấy “đã nhận đơn” ngay.`}
          />
        )}
      </p>
    </div>
  );
}
