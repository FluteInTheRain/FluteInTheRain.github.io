import React, { useEffect, useId, useState } from 'react';
import { ARROWS, DEFAULT_ON, MODULES, ZONE_CUTOFF, labelSlots, moduleMetrics, twoWayPairs, type ModuleId, type Zone } from './swa-modularity-model';

// Move the arrows, watch the numbers: the Silicon Sandwiches modules from the post. The reader
// switches arrows on and off and adds a DiscountPolicy interface to Promotions; a table recomputes
// Ca, Ce, I, A and D (Robert C. Martin's metrics as given in Richards & Ford, ch. 3) and a plot puts
// each module on an A-I chart with the line A + I = 1. Deterministic: the first render is the
// post's default map, so the server render (no JS) shows the same table and plot.
// The model lives in swa-modularity-model.ts (tested in src/utils/swa-modularity-model.test.ts).

const name = (id: ModuleId) => MODULES.find((m) => m.id === id)!.en;
const fmt = (v: number | null, lang: 'en' | 'vi') =>
  v === null ? '–' : v.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ZONE_TEXT: Record<Zone, { en: string; vi: string }> = {
  pain: { en: 'zone of pain', vi: 'zone of pain' },
  useless: { en: 'zone of uselessness', vi: 'zone of uselessness' },
  balanced: { en: 'near the line', vi: 'gần đường chuẩn' },
};

// plot geometry: I on x, A on y, both 0..1
const PW = 420;
const PH = 350;
const P = { l: 46, r: 20, t: 18, b: 64 };
const px = (i: number) => P.l + i * (PW - P.l - P.r);
const py = (a: number) => PH - P.b - a * (PH - P.t - P.b);
// labels sit above each dot; near I = 1 they go below it, clear of the dashed line

export default function SwaModularityMetricsDemo() {
  const uid = useId();
  const [on, setOn] = useState<string[]>(DEFAULT_ON);
  const [policy, setPolicy] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // without JS the controls cannot change anything, so they stay disabled

  const arrows = ARROWS.filter((a) => on.includes(a.id));
  const rows = moduleMetrics(arrows, policy);
  const loops = twoWayPairs(arrows);
  const plotted = rows.filter((r) => r.i !== null);
  const slots = labelSlots(plotted.map((r) => ({ id: r.module, i: r.i!, a: r.a })));
  const toggle = (id: string) => setOn((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  // zones: the triangles where D > cutoff
  const c = ZONE_CUTOFF;
  const pain = `${px(0)},${py(0)} ${px(1 - c)},${py(0)} ${px(0)},${py(1 - c)}`;
  const useless = `${px(1)},${py(1)} ${px(c)},${py(1)} ${px(1)},${py(c)}`;

  return (
    <div className="swamm">
      <div className="swamm-controls">
        <fieldset className="swamm-arrows">
          <legend>
            <span data-lang-en>Who calls whom</span>
            <span data-lang-vi>Module nào gọi module nào</span>
          </legend>
          {ARROWS.map((a) => (
            <label key={a.id} className="swamm-check" htmlFor={`${uid}-${a.id}`}>
              <input id={`${uid}-${a.id}`} type="checkbox" checked={on.includes(a.id)} disabled={!mounted} onChange={() => toggle(a.id)} />
              <span>
                <b>{name(a.from)} → {name(a.to)}</b>{' '}
                <span className="swamm-why">
                  <span data-lang-en>({a.en})</span>
                  <span data-lang-vi>({a.vi})</span>
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="sd-group" role="group" aria-label="DiscountPolicy interface / Interface DiscountPolicy">
          <span>
            <span data-lang-en>Promotions</span>
            <span data-lang-vi>Promotions</span>
          </span>
          <button type="button" disabled={!mounted} className={!policy ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={!policy} onClick={() => setPolicy(false)}>
            <span data-lang-en>concrete classes only</span>
            <span data-lang-vi>chỉ có class cụ thể</span>
          </button>
          <button type="button" disabled={!mounted} className={policy ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={policy} onClick={() => setPolicy(true)}>
            <span data-lang-en>add a DiscountPolicy interface</span>
            <span data-lang-vi>thêm interface DiscountPolicy</span>
          </button>
        </div>
      </div>

      {loops.length > 0 && (
        <p className="swamm-warn" role="status">
          <span data-lang-en>{loops.map(([x, y]) => `${name(x)} and ${name(y)}`).join(', ')} now call each other. A change on either side can break the other, and neither can be built or tested alone.</span>
          <span data-lang-vi>{loops.map(([x, y]) => `${name(x)} và ${name(y)}`).join(', ')} giờ gọi qua lại lẫn nhau. Sửa bên nào cũng có thể làm hỏng bên kia, và không bên nào build hay test riêng được.</span>
        </p>
      )}

      <div className="swamm-body">
        <div className="swamm-table-wrap">
          <table className="swamm-table">
            <thead>
              <tr>
                <th>
                  <span data-lang-en>Module</span>
                  <span data-lang-vi>Module</span>
                </th>
                <th title="afferent coupling">Ca</th>
                <th title="efferent coupling">Ce</th>
                <th title="Instability">I</th>
                <th title="Abstractness">A</th>
                <th title="Distance from the main sequence">D</th>
                <th>
                  <span data-lang-en>Where</span>
                  <span data-lang-vi>Nằm ở đâu</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.module} className={r.zone && r.zone !== 'balanced' ? 'is-bad' : undefined}>
                  <td>{name(r.module)}</td>
                  <td>{r.ca}</td>
                  <td>{r.ce}</td>
                  <td>
                    <span data-lang-en>{fmt(r.i, 'en')}</span>
                    <span data-lang-vi>{fmt(r.i, 'vi')}</span>
                  </td>
                  <td>
                    <span data-lang-en>{fmt(r.a, 'en')}</span>
                    <span data-lang-vi>{fmt(r.a, 'vi')}</span>
                  </td>
                  <td>
                    <span data-lang-en>{fmt(r.d, 'en')}</span>
                    <span data-lang-vi>{fmt(r.d, 'vi')}</span>
                  </td>
                  <td>
                    {r.zone === null ? (
                      <>
                        <span data-lang-en>no arrows</span>
                        <span data-lang-vi>không có mũi tên</span>
                      </>
                    ) : (
                      <>
                        <span data-lang-en>{ZONE_TEXT[r.zone].en}</span>
                        <span data-lang-vi>{ZONE_TEXT[r.zone].vi}</span>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="swamm-plot-wrap">
          <svg className="swamm-plot" viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label="Each module as a dot: Instability across, Abstractness up. A diagonal line runs from top left to bottom right; the lower-left corner is the zone of pain, the upper-right corner the zone of uselessness. / Mỗi module là một chấm: Instability theo chiều ngang, Abstractness theo chiều dọc. Một đường chéo chạy từ trên trái xuống dưới phải; góc dưới trái là zone of pain, góc trên phải là zone of uselessness.">
            <polygon points={pain} className="swamm-zone" />
            <polygon points={useless} className="swamm-zone" />
            <rect x={px(0)} y={py(1)} width={px(1) - px(0)} height={py(0) - py(1)} className="swamm-frame" />
            <line x1={px(0)} y1={py(1)} x2={px(1)} y2={py(0)} className="swamm-line" />
            <text x={px(0.12)} y={py(0.12)} className="swamm-zlabel">zone of pain</text>
            <text x={px(1) - 8} y={py(1) + 18} textAnchor="end" className="swamm-zlabel">zone of uselessness</text>
            <text x={px(0.56)} y={py(0.56) - 6} className="swamm-llabel">A + I = 1</text>
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <text x={px(t)} y={PH - P.b + 36} textAnchor="middle" className="swamm-tick">{t}</text>
                <text x={P.l - 8} y={py(t) + 4} textAnchor="end" className="swamm-tick">{t}</text>
              </g>
            ))}
            <text x={(px(0) + px(1)) / 2} y={PH - 8} textAnchor="middle" className="swamm-axis">
              <tspan data-lang-en>Instability (I) →</tspan>
              <tspan data-lang-vi>Instability (I) →</tspan>
            </text>
            <text x="14" y={(py(0) + py(1)) / 2} textAnchor="middle" className="swamm-axis" transform={`rotate(-90 14 ${(py(0) + py(1)) / 2})`}>
              <tspan data-lang-en>Abstractness (A) →</tspan>
              <tspan data-lang-vi>Abstractness (A) →</tspan>
            </text>
            {plotted.map((r) => {
              const bad = r.zone !== 'balanced';
              const x = px(r.i!);
              const anchor = r.i! > 0.85 ? 'end' : r.i! < 0.15 ? 'start' : 'middle';
              return (
                <g key={r.module}>
                  <circle cx={x} cy={py(r.a)} r="6" className={bad ? 'swamm-dot is-bad' : 'swamm-dot'} />
                  <text x={anchor === 'start' ? x + 4 : anchor === 'end' ? x - 4 : x} y={py(r.a) + (r.i! > 0.85 ? 20 + slots[r.module] * 14 : -12 - slots[r.module] * 14)} textAnchor={anchor} className={bad ? 'swamm-dlabel is-bad' : 'swamm-dlabel'}>
                    {name(r.module)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
