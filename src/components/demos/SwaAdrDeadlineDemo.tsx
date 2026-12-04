import React, { useEffect, useId, useState } from 'react';
import { adviceForDay, costAt, lastResponsibleDay, riskAt, type CurveParams } from './swa-adr-model';
import { B, Sr, num } from './SwaAdrBits';

// "When to decide" (arch-decisions-and-adrs). Risk of deciding falls while the team learns; the cost of
// waiting rises. The reader moves the sliders and a "today" marker. Logic: swa-adr-model.ts. Deterministic.
// Controls stay hidden until hydration, so the reader without JavaScript sees the starting frame
// (risk 100 falling 5 a day, waiting cost 10 rising 5 a day, build on day 14, today day 4).

const COST_START = 10;
const W = 640, H = 230, L = 46, R = 628, T = 16, BOT = 176, YMAX = 120;

export default function SwaAdrDeadlineDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [riskStart, setRiskStart] = useState(100);
  const [drop, setDrop] = useState(5);
  const [rise, setRise] = useState(5);
  const [build, setBuild] = useState(14);
  const [today, setToday] = useState(4);

  const p: CurveParams = { riskStart, riskDropPerDay: drop, costStart: COST_START, costRisePerDay: rise };
  const cross = lastResponsibleDay(p);
  const advice = adviceForDay(today, cross, build);
  const xMax = Math.max(20, Math.ceil((Math.max(cross, build, today) + 2) / 5) * 5);
  const X = (d: number) => L + (d / xMax) * (R - L);
  const Y = (v: number) => BOT - (Math.min(v, YMAX) / YMAX) * (BOT - T);
  const days = Array.from({ length: xMax + 1 }, (_, d) => d);
  const riskPts = days.map((d) => `${X(d).toFixed(1)},${Y(riskAt(p, d)).toFixed(1)}`).join(' ');
  const costPts = days.map((d) => `${X(d).toFixed(1)},${Y(costAt(p, d)).toFixed(1)}`).join(' ');
  const ticks = days.filter((d) => d % 5 === 0);
  const lab = { risk: `${uid}-r`, drop: `${uid}-d`, rise: `${uid}-w`, build: `${uid}-b`, today: `${uid}-t`, chart: `${uid}-c` };
  const chartEn = `Risk of deciding falls from ${riskStart} by ${drop} a day. The cost of waiting rises from ${COST_START} by ${rise} a day. The lines meet on day ${cross}. The build starts on day ${build}. Today is day ${today}.`;
  const chartVi = `Rủi ro khi quyết giảm từ ${riskStart}, mỗi ngày ${drop}. Cái giá của việc chờ tăng từ ${COST_START}, mỗi ngày ${rise}. Hai đường gặp nhau vào ngày ${cross}. Việc xây bắt đầu vào ngày ${build}. Hôm nay là ngày ${today}.`;

  return (
    <div className="swaad">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <label className="swaad-slider">
            <span id={lab.risk}><B en={`Starting risk of deciding: ${riskStart}`} vi={`Rủi ro ban đầu khi quyết: ${riskStart}`} /></span>
            <input type="range" min={40} max={100} step={10} value={riskStart} aria-labelledby={lab.risk} onChange={(e) => setRiskStart(Number(e.target.value))} />
          </label>
          <label className="swaad-slider">
            <span id={lab.drop}><B en={`Risk falls a day: ${drop}`} vi={`Rủi ro giảm mỗi ngày: ${drop}`} /></span>
            <input type="range" min={1} max={10} step={1} value={drop} aria-labelledby={lab.drop} onChange={(e) => setDrop(Number(e.target.value))} />
          </label>
          <label className="swaad-slider">
            <span id={lab.rise}><B en={`Waiting costs more a day: ${rise}`} vi={`Cái giá của việc chờ tăng mỗi ngày: ${rise}`} /></span>
            <input type="range" min={1} max={10} step={1} value={rise} aria-labelledby={lab.rise} onChange={(e) => setRise(Number(e.target.value))} />
          </label>
        </div>
        <div className="sd-controls">
          <label className="swaad-slider">
            <span id={lab.build}><B en={`The build starts on day ${build}`} vi={`Việc xây bắt đầu vào ngày ${build}`} /></span>
            <input type="range" min={5} max={25} step={1} value={build} aria-labelledby={lab.build} onChange={(e) => setBuild(Number(e.target.value))} />
          </label>
          <label className="swaad-slider">
            <span id={lab.today}><B en={`Today is day ${today}`} vi={`Hôm nay là ngày ${today}`} /></span>
            <input type="range" min={0} max={25} step={1} value={today} aria-labelledby={lab.today} onChange={(e) => setToday(Number(e.target.value))} />
          </label>
        </div>
      </div>
      <p className="swaad-hint">
        <B
          en={`Say risk and cost share one 0 to ${YMAX} scale. Risk starts at ${riskStart} and falls ${drop} a day; waiting costs ${COST_START} on day 0 and ${rise} more each day.`}
          vi={`Giả sử rủi ro và cái giá cùng một thang 0 tới ${YMAX}. Rủi ro bắt đầu ở ${riskStart} và giảm ${drop} mỗi ngày; chờ tốn ${COST_START} ở ngày 0 và thêm ${rise} mỗi ngày.`}
        />
      </p>

      <div className="swaad-chart-wrap">
        <Sr id={lab.chart} en={chartEn} vi={chartVi} />
        <svg viewBox={`0 0 ${W} ${H}`} className="swaad-chart" role="img" aria-labelledby={lab.chart}>
          {[0, 40, 80, 120].map((g) => (
            <g key={g}>
              <line x1={L} x2={R} y1={Y(g)} y2={Y(g)} className="swaad-grid" />
              <text x={L - 6} y={Y(g) + 4} textAnchor="end">{g}</text>
            </g>
          ))}
          <line x1={L} x2={R} y1={BOT} y2={BOT} className="swaad-axis" />
          {ticks.map((d) => (
            <text key={d} x={X(d)} y={BOT + 18} textAnchor="middle">{d}</text>
          ))}
          <text x={(L + R) / 2} y={BOT + 38} textAnchor="middle">
            <tspan data-lang-en>days since the question came up</tspan>
            <tspan data-lang-vi>số ngày kể từ khi câu hỏi xuất hiện</tspan>
          </text>
          <polyline points={riskPts} className="swaad-risk" />
          <polyline points={costPts} className="swaad-cost" />
          <line x1={X(cross)} x2={X(cross)} y1={T} y2={BOT} className="swaad-mark" />
          <line x1={X(build)} x2={X(build)} y1={T} y2={BOT} className="swaad-axis" />
          <line x1={X(today)} x2={X(today)} y1={T} y2={BOT} className="swaad-today" />
        </svg>
      </div>
      <p className="swaad-hint">
        <B
          en="Dashed line: where the lines meet. Dark vertical line: the build starts. Red vertical line: today. Red curve: risk of deciding. Black curve: cost of waiting."
          vi="Đường nét đứt: nơi hai đường gặp nhau. Đường dọc đậm: lúc việc xây bắt đầu. Đường dọc đỏ: hôm nay. Đường cong đỏ: rủi ro khi quyết. Đường cong đen: cái giá của việc chờ."
        />
      </p>

      <div className="sd-stats">
        <div className="sd-stat"><b>{num(cross, 'en')}</b><span><B en="day the lines meet" vi="ngày hai đường gặp nhau" /></span></div>
        <div className="sd-stat"><b>{num(riskAt(p, today), 'en')}</b><span><B en="risk of deciding today" vi="rủi ro nếu quyết hôm nay" /></span></div>
        <div className={costAt(p, today) > riskAt(p, today) ? 'sd-stat is-bad' : 'sd-stat'}><b>{num(costAt(p, today), 'en')}</b><span><B en="cost of waiting today" vi="cái giá của việc chờ hôm nay" /></span></div>
      </div>
      <p className={advice === 'researching' ? 'swaad-verdict' : 'swaad-verdict is-bad'}>
        {advice === 'researching' && (
          <B
            en={`Day ${today} is before day ${cross}: still researching. The risk is higher than the cost of waiting, so learning more pays off.`}
            vi={`Ngày ${today} còn trước ngày ${cross}: vẫn đang tìm hiểu. Rủi ro còn cao hơn cái giá của việc chờ, nên học thêm vẫn có lời.`}
          />
        )}
        {advice === 'decide' && (
          <B
            en={`Day ${today} is between day ${cross} and the build start on day ${build}: decide now. Waiting costs more than the risk left.`}
            vi={`Ngày ${today} nằm giữa ngày ${cross} và lúc bắt đầu xây vào ngày ${build}: quyết ngay. Chờ thêm tốn hơn phần rủi ro còn lại.`}
          />
        )}
        {advice === 'late' && (
          <B
            en={`Day ${today} is after the build started on day ${build}: late. Developers are already waiting or guessing.`}
            vi={`Ngày ${today} đã sau lúc bắt đầu xây vào ngày ${build}: trễ rồi. Các developer đang phải chờ hoặc tự đoán.`}
          />
        )}
      </p>
    </div>
  );
}
