import React, { useEffect, useId, useState } from 'react';
import { collisionsPerHour, fmt, placeBid, type CacheMode } from './swa-spacebased-model';
import { B, Sr } from './SwaSpaceBasedBits';

// "Two copies, two answers" (arch-space-based-load-spikes, section "Two copies"). The reader sets how many
// units share a cache, how many updates a second it gets, how many rows it holds and how long replication
// takes; the model gives collisions an hour from the book's formula (the book's own inputs are the starting
// frame: 5 units, 20 updates a second, 50,000 rows, 100 ms). A second toggle picks "every unit may take any
// bid" (replicated) or "one unit owns the lot", and the drawing replays two bids, 410 to unit A and 405 to
// unit B at nearly the same moment. Logic: swa-spacebased-model.ts. Deterministic.
// The controls stay hidden until hydration, so without JavaScript the reader sees the starting frame.

const START = { units: 5, updates: 20, rows: 50000, latency: 100, mode: 'replicated' as CacheMode };
const W = 640, H = 150;

export default function SwaCollisionDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [units, setUnits] = useState(START.units);
  const [updates, setUpdates] = useState(START.updates);
  const [rows, setRows] = useState(START.rows);
  const [latency, setLatency] = useState(START.latency);
  const [mode, setMode] = useState<CacheMode>(START.mode);

  const formula = collisionsPerHour(units, updates, rows, latency);
  const perHour = mode === 'replicated' ? formula : 0;
  const every = perHour > 0 ? 60 / perHour : 0;
  const out = placeBid(mode, [{ unit: 'A', amount: 410 }, { unit: 'B', amount: 405 }]);
  const lab = { units: `${uid}-u`, updates: `${uid}-p`, rows: `${uid}-r`, lat: `${uid}-l`, mode: `${uid}-m`, chart: `${uid}-c` };
  const chartEn = mode === 'replicated'
    ? `Two units. Unit A accepted 410 and unit B accepted 405 at nearly the same moment. After the copies cross, unit A shows ${out.copies.A} and unit B shows ${out.copies.B}. They disagree.`
    : `Two units. One unit owns the lot and took both bids in order, so it kept 410 and told the other. Both units show ${out.copies.A}.`;
  const chartVi = mode === 'replicated'
    ? `Hai unit. Unit A nhận 410 và unit B nhận 405 gần như cùng lúc. Sau khi các bản sao gửi chéo, unit A hiện ${out.copies.A} còn unit B hiện ${out.copies.B}. Hai bên không khớp.`
    : `Hai unit. Một unit sở hữu lot và nhận cả hai bid theo thứ tự, nên giữ 410 rồi báo cho unit kia. Cả hai unit đều hiện ${out.copies.A}.`;

  const slider = (id: string, en: string, vi: string, v: number, min: number, max: number, step: number, set: (n: number) => void, shownEn = fmt(v, 'en'), shownVi = fmt(v, 'vi')) => (
    <label className="swasbd-slider">
      <span id={id}><B en={`${en}: ${shownEn}`} vi={`${vi}: ${shownVi}`} /></span>
      <input type="range" min={min} max={max} step={step} value={v} aria-labelledby={id} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );

  return (
    <div className="swasbd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={lab.mode} en="Who may take a bid for a lot" vi="Ai được nhận bid cho một lot" />
          <div className="sd-group" role="group" aria-labelledby={lab.mode}>
            {(['replicated', 'owner'] as CacheMode[]).map((m) => (
              <button key={m} type="button" className={mode === m ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode === m} onClick={() => setMode(m)}>
                <B en={m === 'replicated' ? 'Every unit takes any bid' : 'One unit owns each lot'} vi={m === 'replicated' ? 'Unit nào cũng nhận bid' : 'Mỗi lot một unit sở hữu'} />
              </button>
            ))}
            <button type="button" className="sd-btn" onClick={() => { setUnits(START.units); setUpdates(START.updates); setRows(START.rows); setLatency(START.latency); setMode(START.mode); }}>
              <B en="Start over" vi="Làm lại từ đầu" />
            </button>
          </div>
        </div>
        <div className="sd-controls">
          {slider(lab.units, 'Units sharing the cache', 'Số unit dùng chung cache', units, 2, 10, 1, setUnits)}
          {slider(lab.updates, 'Updates each second', 'Số lần cập nhật mỗi giây', updates, 5, 40, 5, setUpdates)}
          {slider(lab.rows, 'Rows in the cache', 'Số dòng trong cache', rows, 10000, 100000, 10000, setRows)}
          {slider(lab.lat, 'Replication takes (ms)', 'Sao chép mất (ms)', latency, 1, 200, 1, setLatency)}
        </div>
      </div>
      <p className="swasbd-hint">
        <B
          en="The first bid goes to unit A and the second to unit B at nearly the same moment, before either unit hears about the other."
          vi="Bid đầu vào unit A và bid thứ hai vào unit B gần như cùng lúc, trước khi unit nào kịp nghe tin của unit kia."
        />
      </p>

      <div className="swasbd-chart-wrap">
        <Sr id={lab.chart} en={chartEn} vi={chartVi} />
        <svg viewBox={`0 0 ${W} ${H}`} className="swasbd-chart" role="img" aria-labelledby={lab.chart}>
          {(['A', 'B'] as const).map((u, i) => {
            const x = 40 + i * 330;
            const bad = !out.agree || out.copies[u] !== out.accepted;
            return (
              <g key={u}>
                <rect x={x} y={14} width={230} height={100} rx={8} className={bad ? 'swasbd-box is-hit' : 'swasbd-box'} />
                <text x={x + 115} y={40} textAnchor="middle" className="swasbd-name">
                  <tspan data-lang-en>Unit {u}</tspan>
                  <tspan data-lang-vi>Unit {u}</tspan>
                </text>
                <text x={x + 115} y={62} textAnchor="middle">
                  <tspan data-lang-en>{u === 'A' ? 'took 410' : 'took 405'}</tspan>
                  <tspan data-lang-vi>{u === 'A' ? 'nhận 410' : 'nhận 405'}</tspan>
                </text>
                <text x={x + 115} y={92} textAnchor="middle" className={bad ? 'swasbd-val is-hit' : 'swasbd-val'}>
                  <tspan data-lang-en>top bid shown: {out.copies[u]}</tspan>
                  <tspan data-lang-vi>bid cao nhất hiện: {out.copies[u]}</tspan>
                </text>
              </g>
            );
          })}
          <line x1={274} y1={64} x2={366} y2={64} className="swasbd-axis" strokeDasharray="5 4" />
          <text x={320} y={140} textAnchor="middle">
            <tspan data-lang-en>{out.agree ? 'the copies agree' : 'the copies disagree'}</tspan>
            <tspan data-lang-vi>{out.agree ? 'hai bản sao khớp nhau' : 'hai bản sao không khớp'}</tspan>
          </text>
        </svg>
      </div>

      <div className="sd-stats">
        <div className={'sd-stat' + (perHour > 0 ? ' is-bad' : '')}>
          <b><span data-lang-en>{fmt(perHour, 'en', 1)}</span><span data-lang-vi>{fmt(perHour, 'vi', 1)}</span></b>
          <span><B en="collisions an hour" vi="va chạm mỗi giờ" /></span>
        </div>
        <div className={'sd-stat' + (perHour > 0 ? ' is-bad' : '')}>
          <b>
            <span data-lang-en>{perHour > 0 ? `${fmt(every, 'en', 1)} min` : 'never'}</span>
            <span data-lang-vi>{perHour > 0 ? `${fmt(every, 'vi', 1)} phút` : 'không bao giờ'}</span>
          </b>
          <span><B en="between two collisions" vi="giữa hai lần va chạm" /></span>
        </div>
      </div>

      <p className={out.keepsTopBid ? 'swasbd-verdict' : 'swasbd-verdict is-bad'}>
        <B
          en={
            mode === 'replicated'
              ? `With ${units} units, ${updates} updates a second, ${fmt(rows, 'en')} rows and ${latency} ms to replicate, the formula gives ${fmt(formula, 'en', 1)} collisions an hour. When one lands on a live bid, one copy keeps 405 as the top bid although 410 was accepted.`
              : `One unit takes every bid for a lot, so two units never accept competing bids for it: 0 collisions on the live bid, and every copy ends on 410. Replicated, these settings would see ${fmt(formula, 'en', 1)} an hour. The price is that the lots held by a unit that crashes are gone until another unit reloads them.`
          }
          vi={
            mode === 'replicated'
              ? `Với ${units} unit, ${updates} lần cập nhật mỗi giây, ${fmt(rows, 'vi')} dòng và ${latency} ms để sao chép, công thức cho ${fmt(formula, 'vi', 1)} va chạm mỗi giờ. Khi một va chạm rơi vào bid đang chạy, một bản sao giữ 405 làm bid cao nhất dù 410 đã được nhận.`
              : `Một unit nhận mọi bid của một lot, nên hai unit không bao giờ nhận hai bid tranh nhau cho lot đó: 0 va chạm trên bid đang chạy, và mọi bản sao đều dừng ở 410. Nếu sao chép, cùng các thiết lập này sẽ có ${fmt(formula, 'vi', 1)} va chạm mỗi giờ. Cái giá là các lot do một unit sập giữ sẽ mất cho tới khi unit khác nạp lại.`
          }
        />
      </p>
    </div>
  );
}
