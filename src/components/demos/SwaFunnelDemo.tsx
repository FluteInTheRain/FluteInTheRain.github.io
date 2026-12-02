import React, { useEffect, useId, useState } from 'react';
import {
  BIDS_PER_SERVER,
  DB_WRITES_PER_SEC,
  RUSH_SECONDS,
  funnel,
  fmt,
  type BidPath,
} from './swa-spacebased-model';
import { B, Sr } from './SwaSpaceBasedBits';

// "Add servers, does it help?" (arch-space-based-load-spikes, section "The funnel"). The reader sets how many
// bids arrive each second and how many servers there are, and picks whether every bid waits for the database
// or is answered from memory inside the server. Assumptions (ours): a server finishes 100 bids a second, the
// database writes 400 a second, the rush lasts 60 seconds. Logic: swa-spacebased-model.ts. Deterministic.
// The controls stay hidden until hydration, so without JavaScript the reader sees the starting frame.

const START = { arrival: 1200, servers: 20, path: 'database' as BidPath };
const W = 640, H = 156, X0 = 184, X1 = 554, SCALE = 4000;

export default function SwaFunnelDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [arrival, setArrival] = useState(START.arrival);
  const [servers, setServers] = useState(START.servers);
  const [path, setPath] = useState<BidPath>(START.path);

  const r = funnel(path, arrival, servers, RUSH_SECONDS);
  const serverCap = servers * BIDS_PER_SERVER;
  const X = (v: number) => X0 + (Math.min(v, SCALE) / SCALE) * (X1 - X0);
  const hitLimit = r.limit !== 'none';
  const rows = [
    { key: 'arr', en: 'Bids arriving', vi: 'Bid đang đến', v: arrival, hit: false, soft: false },
    { key: 'srv', en: 'Servers can finish', vi: 'Server xử lý được', v: serverCap, hit: r.limit === 'servers', soft: false },
    path === 'database'
      ? { key: 'db', en: 'Database can write', vi: 'Database ghi được', v: DB_WRITES_PER_SEC, hit: r.limit === 'database', soft: false }
      : { key: 'db', en: 'Database (later)', vi: 'Database (sau)', v: DB_WRITES_PER_SEC, hit: false, soft: true },
    { key: 'out', en: 'Finished each second', vi: 'Xong mỗi giây', v: r.served, hit: hitLimit, soft: false },
  ];
  const lab = { arrival: `${uid}-a`, servers: `${uid}-s`, path: `${uid}-p`, chart: `${uid}-c` };
  const chartEn = `Four bars in bids per second. Arriving: ${fmt(arrival, 'en')}. Servers can finish: ${fmt(serverCap, 'en')}. ${path === 'database' ? `Database can write: ${fmt(DB_WRITES_PER_SEC, 'en')}.` : 'The database is drawn faded, because bids no longer wait for it.'} Finished each second: ${fmt(r.served, 'en')}.`;
  const chartVi = `Bốn thanh, đơn vị bid mỗi giây. Đang đến: ${fmt(arrival, 'vi')}. Server xử lý được: ${fmt(serverCap, 'vi')}. ${path === 'database' ? `Database ghi được: ${fmt(DB_WRITES_PER_SEC, 'vi')}.` : 'Database được vẽ mờ, vì bid không còn phải chờ nó.'} Xong mỗi giây: ${fmt(r.served, 'vi')}.`;
  const limitEn = r.limit === 'database' ? 'the database' : r.limit === 'servers' ? 'the servers' : 'nothing';
  const limitVi = r.limit === 'database' ? 'database' : r.limit === 'servers' ? 'số server' : 'không có gì';

  return (
    <div className="swasbd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={lab.path} en="Where a bid is answered" vi="Bid được trả lời ở đâu" />
          <div className="sd-group" role="group" aria-labelledby={lab.path}>
            {(['database', 'memory'] as BidPath[]).map((p) => (
              <button key={p} type="button" className={path === p ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={path === p} onClick={() => setPath(p)}>
                <B en={p === 'database' ? 'Every bid waits for the database' : 'Bids answered from memory'} vi={p === 'database' ? 'Mọi bid chờ database' : 'Bid trả lời từ bộ nhớ'} />
              </button>
            ))}
            <button type="button" className="sd-btn" onClick={() => { setArrival(START.arrival); setServers(START.servers); setPath(START.path); }}>
              <B en="Start over" vi="Làm lại từ đầu" />
            </button>
          </div>
        </div>
        <div className="sd-controls">
          <label className="swasbd-slider">
            <span id={lab.arrival}><B en={`Bids arriving each second: ${fmt(arrival, 'en')}`} vi={`Bid đến mỗi giây: ${fmt(arrival, 'vi')}`} /></span>
            <input type="range" min={100} max={2000} step={100} value={arrival} aria-labelledby={lab.arrival} onChange={(e) => setArrival(Number(e.target.value))} />
          </label>
          <label className="swasbd-slider">
            <span id={lab.servers}><B en={`Web and app servers: ${servers}`} vi={`Server web và app: ${servers}`} /></span>
            <input type="range" min={1} max={40} step={1} value={servers} aria-labelledby={lab.servers} onChange={(e) => setServers(Number(e.target.value))} />
          </label>
        </div>
      </div>
      <p className="swasbd-hint">
        <B
          en={`Each server finishes ${BIDS_PER_SERVER} bids a second and the database writes ${DB_WRITES_PER_SEC} a second. The rush lasts ${RUSH_SECONDS} seconds.`}
          vi={`Mỗi server xong ${BIDS_PER_SERVER} bid mỗi giây và database ghi ${DB_WRITES_PER_SEC} bid mỗi giây. Đợt cao điểm kéo dài ${RUSH_SECONDS} giây.`}
        />
      </p>

      <div className="swasbd-chart-wrap">
        <Sr id={lab.chart} en={chartEn} vi={chartVi} />
        <svg viewBox={`0 0 ${W} ${H}`} className="swasbd-chart" role="img" aria-labelledby={lab.chart}>
          {rows.map((row, i) => {
            const y = 10 + i * 36;
            return (
              <g key={row.key}>
                <text x={0} y={y + 20} className="swasbd-name">
                  <tspan data-lang-en>{row.en}</tspan>
                  <tspan data-lang-vi>{row.vi}</tspan>
                </text>
                <rect x={X0} y={y + 4} width={Math.max(2, X(row.v) - X0)} height={22} rx={3} className={row.hit ? 'swasbd-bar is-hit' : row.soft ? 'swasbd-bar is-soft' : 'swasbd-bar'} />
                <text x={X(row.v) + 8} y={y + 20} className={row.hit ? 'swasbd-val is-hit' : 'swasbd-val'}>
                  <tspan data-lang-en>{fmt(row.v, 'en')}</tspan>
                  <tspan data-lang-vi>{fmt(row.v, 'vi')}</tspan>
                </text>
              </g>
            );
          })}
          <line x1={X0} y1={6} x2={X0} y2={H - 6} className="swasbd-axis" />
        </svg>
      </div>

      <div className="sd-stats">
        <div className={'sd-stat' + (r.waiting > 0 ? ' is-bad' : '')}>
          <b><span data-lang-en>{fmt(r.served, 'en')}</span><span data-lang-vi>{fmt(r.served, 'vi')}</span></b>
          <span><B en="bids finished each second" vi="bid xong mỗi giây" /></span>
        </div>
        <div className={'sd-stat' + (r.waiting > 0 ? ' is-bad' : '')}>
          <b><span data-lang-en>{fmt(r.waiting, 'en')}</span><span data-lang-vi>{fmt(r.waiting, 'vi')}</span></b>
          <span><B en={`bids still waiting after ${RUSH_SECONDS} seconds`} vi={`bid còn đang chờ sau ${RUSH_SECONDS} giây`} /></span>
        </div>
        <div className="sd-stat">
          <b><B en={limitEn} vi={limitVi} /></b>
          <span><B en="is the limit" vi="là điểm nghẽn" /></span>
        </div>
      </div>

      <p className={hitLimit ? 'swasbd-verdict is-bad' : 'swasbd-verdict'}>
        <B
          en={
            r.limit === 'database'
              ? `The servers could finish ${fmt(serverCap, 'en')} bids a second, but each one has to wait for the database, which writes ${fmt(DB_WRITES_PER_SEC, 'en')}. Adding servers changes nothing here, and ${fmt(r.waiting, 'en')} bids are still waiting after ${RUSH_SECONDS} seconds.`
              : r.limit === 'servers'
                ? `Here the servers are the narrow part: they finish ${fmt(serverCap, 'en')} bids a second against ${fmt(arrival, 'en')} arriving. More servers would help until they reach ${path === 'database' ? `the database limit of ${fmt(DB_WRITES_PER_SEC, 'en')}` : 'the arrival rate'}.`
                : `Everything keeps up: ${fmt(arrival, 'en')} bids arrive and ${fmt(r.served, 'en')} are finished each second, so nothing waits.`
          }
          vi={
            r.limit === 'database'
              ? `Các server làm xong được ${fmt(serverCap, 'vi')} bid mỗi giây, nhưng mỗi bid phải chờ database, nơi chỉ ghi ${fmt(DB_WRITES_PER_SEC, 'vi')}. Thêm server ở đây không đổi gì, và sau ${RUSH_SECONDS} giây vẫn còn ${fmt(r.waiting, 'vi')} bid đang chờ.`
              : r.limit === 'servers'
                ? `Ở đây số server là chỗ hẹp: chúng xong ${fmt(serverCap, 'vi')} bid mỗi giây trong khi có ${fmt(arrival, 'vi')} bid đến. Thêm server sẽ giúp tới khi chạm ${path === 'database' ? `giới hạn database là ${fmt(DB_WRITES_PER_SEC, 'vi')}` : 'số bid đang đến'}.`
                : `Mọi thứ theo kịp: ${fmt(arrival, 'vi')} bid đến và ${fmt(r.served, 'vi')} bid xong mỗi giây, nên không có gì phải chờ.`
          }
        />
      </p>
    </div>
  );
}
