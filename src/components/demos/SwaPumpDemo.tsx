import React, { useEffect, useId, useState } from 'react';
import { crashLoss, fmt, pumpLag, staleSeconds } from './swa-spacebased-model';
import { B, Sr } from './SwaSpaceBasedBits';

// "The database catches up later" (arch-space-based-load-spikes, section "The database trails behind").
// Bids are accepted in memory and a data pump hands them to a writer that updates the database. The reader sets
// the bid rate, the writer rate and how long the rush lasts. The chart shows the bids waiting in the pump: they
// pile up during the rush and drain after it. Whether the pump keeps its queue on disk decides what a crash
// loses. Rates are our own assumptions. Logic: swa-spacebased-model.ts. Deterministic.
// The controls stay hidden until hydration, so without JavaScript the reader sees the starting frame.

const START = { bids: 150, writer: 100, seconds: 60, persistent: false };
const W = 640, H = 214, L = 64, R = 624, T = 16, BOT = 164;

function niceStep(range: number): number {
  for (const s of [10, 20, 30, 60, 100, 200, 300, 600, 1000, 2000]) if (range / s <= 6) return s;
  return 5000;
}

export default function SwaPumpDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [bids, setBids] = useState(START.bids);
  const [writer, setWriter] = useState(START.writer);
  const [seconds, setSeconds] = useState(START.seconds);
  const [persistent, setPersistent] = useState(START.persistent);

  const backlog = pumpLag(bids, writer, seconds);
  const behind = staleSeconds(backlog, writer);
  const lost = crashLoss(backlog, persistent);
  const total = seconds + behind;
  const top = Math.max(100, Math.ceil(backlog / 1000) * 1000 || 100);
  const X = (t: number) => L + (t / total) * (R - L);
  const Y = (q: number) => BOT - (q / top) * (BOT - T);
  const pts = backlog === 0 ? `${X(0)},${Y(0)} ${X(seconds)},${Y(0)}` : `${X(0)},${Y(0)} ${X(seconds)},${Y(backlog)} ${X(total)},${Y(0)}`;
  const step = niceStep(total);
  const ticks: number[] = [];
  for (let t = 0; t <= total + 0.001; t += step) ticks.push(t);
  const grid = [0, 1, 2, 3, 4].map((i) => (top / 4) * i);
  const lab = { bids: `${uid}-b`, writer: `${uid}-w`, secs: `${uid}-s`, pump: `${uid}-p`, chart: `${uid}-c` };
  const chartEn = `Bids waiting in the pump over time. The rush lasts ${seconds} seconds with ${bids} bids a second against a writer that applies ${writer} a second. ${backlog === 0 ? 'No bids pile up.' : `The pile grows to ${fmt(backlog, 'en')} bids and the writer clears it ${fmt(behind, 'en')} seconds after the rush ends.`}`;
  const chartVi = `Số bid đang chờ trong pump theo thời gian. Đợt cao điểm kéo dài ${seconds} giây với ${bids} bid mỗi giây, còn writer áp dụng ${writer} bid mỗi giây. ${backlog === 0 ? 'Không có bid nào dồn lại.' : `Đống bid tăng tới ${fmt(backlog, 'vi')} rồi writer dọn xong sau khi cao điểm kết thúc ${fmt(behind, 'vi')} giây.`}`;

  return (
    <div className="swasbd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={lab.pump} en="Whether the pump keeps its queue on disk" vi="Pump có giữ hàng đợi trên đĩa hay không" />
          <div className="sd-group" role="group" aria-labelledby={lab.pump}>
            {[false, true].map((p) => (
              <button key={String(p)} type="button" className={persistent === p ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={persistent === p} onClick={() => setPersistent(p)}>
                <B en={p ? 'Pump keeps its queue on disk' : 'Pump queue in memory only'} vi={p ? 'Pump giữ hàng đợi trên đĩa' : 'Hàng đợi pump chỉ ở bộ nhớ'} />
              </button>
            ))}
            <button type="button" className="sd-btn" onClick={() => { setBids(START.bids); setWriter(START.writer); setSeconds(START.seconds); setPersistent(START.persistent); }}>
              <B en="Start over" vi="Làm lại từ đầu" />
            </button>
          </div>
        </div>
        <div className="sd-controls">
          <label className="swasbd-slider">
            <span id={lab.bids}><B en={`Bids accepted each second: ${bids}`} vi={`Bid được nhận mỗi giây: ${bids}`} /></span>
            <input type="range" min={50} max={300} step={10} value={bids} aria-labelledby={lab.bids} onChange={(e) => setBids(Number(e.target.value))} />
          </label>
          <label className="swasbd-slider">
            <span id={lab.writer}><B en={`Writer applies each second: ${writer}`} vi={`Writer áp dụng mỗi giây: ${writer}`} /></span>
            <input type="range" min={50} max={300} step={10} value={writer} aria-labelledby={lab.writer} onChange={(e) => setWriter(Number(e.target.value))} />
          </label>
          <label className="swasbd-slider">
            <span id={lab.secs}><B en={`Rush lasts: ${seconds} seconds`} vi={`Cao điểm kéo dài: ${seconds} giây`} /></span>
            <input type="range" min={10} max={120} step={10} value={seconds} aria-labelledby={lab.secs} onChange={(e) => setSeconds(Number(e.target.value))} />
          </label>
        </div>
      </div>
      <p className="swasbd-hint">
        <B
          en={`${bids} bids a second for ${seconds} seconds, then none. The writer applies ${writer} a second to the database.`}
          vi={`${bids} bid mỗi giây trong ${seconds} giây, rồi hết. Writer ghi ${writer} bid mỗi giây vào database.`}
        />
      </p>

      <div className="swasbd-chart-wrap">
        <Sr id={lab.chart} en={chartEn} vi={chartVi} />
        <svg viewBox={`0 0 ${W} ${H}`} className="swasbd-chart" role="img" aria-labelledby={lab.chart}>
          {grid.map((g) => (
            <g key={g}>
              <line x1={L} y1={Y(g)} x2={R} y2={Y(g)} className="swasbd-grid" />
              <text x={L - 8} y={Y(g) + 4} textAnchor="end">{fmt(g, 'en')}</text>
            </g>
          ))}
          <line x1={L} y1={BOT} x2={R} y2={BOT} className="swasbd-axis" />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={X(t)} y1={BOT} x2={X(t)} y2={BOT + 5} className="swasbd-axis" />
              <text x={X(t)} y={BOT + 20} textAnchor="middle">{t}</text>
            </g>
          ))}
          <text x={(L + R) / 2} y={BOT + 42} textAnchor="middle">
            <tspan data-lang-en>seconds since the rush started</tspan>
            <tspan data-lang-vi>giây kể từ lúc cao điểm bắt đầu</tspan>
          </text>
          <text x={L} y={14} textAnchor="start">
            <tspan data-lang-en>bids waiting in the pump</tspan>
            <tspan data-lang-vi>bid đang chờ trong pump</tspan>
          </text>
          <line x1={X(seconds)} y1={T} x2={X(seconds)} y2={BOT} className="swasbd-axis" strokeDasharray="5 4" />
          <polyline points={pts} className="swasbd-line" />
        </svg>
      </div>

      <div className="sd-stats">
        <div className={'sd-stat' + (backlog > 0 ? ' is-bad' : '')}>
          <b><span data-lang-en>{fmt(backlog, 'en')}</span><span data-lang-vi>{fmt(backlog, 'vi')}</span></b>
          <span><B en="bids waiting when the rush ends" vi="bid đang chờ khi cao điểm kết thúc" /></span>
        </div>
        <div className={'sd-stat' + (behind > 0 ? ' is-bad' : '')}>
          <b><span data-lang-en>{fmt(behind, 'en', 1)} s</span><span data-lang-vi>{fmt(behind, 'vi', 1)} giây</span></b>
          <span><B en="the database is behind the units" vi="database đang chậm hơn các unit" /></span>
        </div>
        <div className={'sd-stat' + (lost > 0 ? ' is-bad' : '')}>
          <b><span data-lang-en>{fmt(lost, 'en')}</span><span data-lang-vi>{fmt(lost, 'vi')}</span></b>
          <span><B en="bids lost if every unit crashed now" vi="bid mất nếu mọi unit sập ngay lúc này" /></span>
        </div>
      </div>

      <p className={lost > 0 ? 'swasbd-verdict is-bad' : 'swasbd-verdict'}>
        <B
          en={
            backlog === 0
              ? `The writer applies ${writer} a second against ${bids} arriving, so the database keeps up and a crash loses nothing.`
              : persistent
                ? `The database ends the rush ${fmt(behind, 'en', 1)} seconds behind the units. The queue is on disk, so a crash right now loses no bid, at the price of slower writes into the pump.`
                : `The database ends the rush ${fmt(behind, 'en', 1)} seconds behind the units. The queue lives only in memory, so a crash right now would lose ${fmt(lost, 'en')} accepted bids that the database never saw.`
          }
          vi={
            backlog === 0
              ? `Writer áp dụng ${writer} bid mỗi giây trong khi có ${bids} bid đến, nên database theo kịp và sập cũng không mất gì.`
              : persistent
                ? `Database kết thúc đợt cao điểm chậm hơn các unit ${fmt(behind, 'vi', 1)} giây. Hàng đợi nằm trên đĩa nên sập ngay lúc này cũng không mất bid nào, đổi lại ghi vào pump chậm hơn.`
                : `Database kết thúc đợt cao điểm chậm hơn các unit ${fmt(behind, 'vi', 1)} giây. Hàng đợi chỉ nằm trong bộ nhớ, nên sập ngay lúc này sẽ mất ${fmt(lost, 'vi')} bid đã nhận mà database chưa hề thấy.`
          }
        />
      </p>
    </div>
  );
}
