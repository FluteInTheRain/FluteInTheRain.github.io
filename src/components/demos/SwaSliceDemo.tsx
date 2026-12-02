import React, { useEffect, useId, useState } from 'react';
import {
  CHANGES,
  LAYERS,
  MODULES,
  cheaperSlicing,
  changeById,
  touchedFolders,
  totalFolders,
  type ChangeId,
  type Slicing,
} from './swa-layered-model';

// "Add a feature: how many places change?" (arch-layered-and-modular-monolith). The reader picks
// one change to the Silicon Sandwiches ordering site and one way of slicing the top-level folders
// (by technical layer or by business domain). The drawing marks the folders the change touches and
// a table under it lists all four changes under both slicings. Both layouts are still one
// deployable program, so the deploy count is 1 either way. Logic: swa-layered-model.ts.
// Deterministic first render. The controls stay hidden until the page hydrates, so without
// JavaScript the reader sees the starting drawing and the full table, with no dead buttons.

const LAYER_NOTE: Record<string, { en: string; vi: string }> = {
  screens: { en: 'pages and forms for every part of the shop', vi: 'trang và form của mọi mảng trong tiệm' },
  rules: { en: 'all the business rules', vi: 'toàn bộ quy tắc nghiệp vụ' },
  queries: { en: 'all the database access', vi: 'toàn bộ phần truy cập database' },
  tables: { en: 'all the table definitions', vi: 'toàn bộ định nghĩa bảng' },
};

const W = 640;
const ROW_H = 44;
const ROW_GAP = 10;
const MOD_W = 118;
const MOD_GAP = 8;

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

const slicingName = (s: Slicing) =>
  s === 'layers' ? { en: 'by layer', vi: 'theo tầng' } : { en: 'by domain', vi: 'theo nghiệp vụ' };

export default function SwaSliceDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [changeId, setChangeId] = useState<ChangeId>('loyalty');
  const [slicing, setSlicing] = useState<Slicing>('layers');

  const change = changeById(changeId);
  const touched = touchedFolders(changeId, slicing);
  const total = totalFolders(slicing);
  const other: Slicing = slicing === 'layers' ? 'domains' : 'layers';
  const otherTouched = touchedFolders(changeId, other).length;
  const otherTotal = totalFolders(other);
  const cheaper = cheaperSlicing(changeId);
  const fits = cheaper === slicing;
  const unit = (n: number, lang: 'en' | 'vi') =>
    slicing === 'layers'
      ? lang === 'en' ? (n === 1 ? 'layer' : 'layers') : 'tầng'
      : lang === 'en' ? (n === 1 ? 'module' : 'modules') : 'module';
  const otherUnit = (n: number, lang: 'en' | 'vi') =>
    other === 'layers'
      ? lang === 'en' ? (n === 1 ? 'layer' : 'layers') : 'tầng'
      : lang === 'en' ? (n === 1 ? 'module' : 'modules') : 'module';

  const labels = { change: `${uid}-c`, slicing: `${uid}-s`, chart: `${uid}-g` };
  const chartEn =
    slicing === 'layers'
      ? `Top-level folders sliced by layer: ${LAYERS.map((l) => `${l.en}${touched.includes(l.id) ? ' (touched)' : ''}`).join(', ')}. The change "${change.en}" touches ${touched.length} of ${total}.`
      : `Top-level folders sliced by domain: ${MODULES.map((m) => `${m.en}${touched.includes(m.id) ? ' (touched)' : ''}`).join(', ')}. The change "${change.en}" touches ${touched.length} of ${total}.`;
  const chartVi =
    slicing === 'layers'
      ? `Thư mục cấp cao nhất cắt theo tầng: ${LAYERS.map((l) => `${l.vi}${touched.includes(l.id) ? ' (bị sửa)' : ''}`).join(', ')}. Thay đổi "${change.vi}" đụng ${touched.length} trên ${total}.`
      : `Thư mục cấp cao nhất cắt theo nghiệp vụ: ${MODULES.map((m) => `${m.vi}${touched.includes(m.id) ? ' (bị sửa)' : ''}`).join(', ')}. Thay đổi "${change.vi}" đụng ${touched.length} trên ${total}.`;

  const layersH = LAYERS.length * (ROW_H + ROW_GAP) - ROW_GAP;
  const H = slicing === 'layers' ? layersH + 8 : 112;

  return (
    <div className="swasl">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={labels.change} en="Which change to make" vi="Chọn thay đổi cần làm" />
          <div className="sd-group swasl-changes" role="group" aria-labelledby={labels.change}>
            {CHANGES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={changeId === c.id ? 'sd-btn is-on' : 'sd-btn'}
                aria-pressed={changeId === c.id}
                onClick={() => setChangeId(c.id)}
              >
                <span data-lang-en>{c.en}</span>
                <span data-lang-vi>{c.vi}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="sd-controls">
          <Sr id={labels.slicing} en="How the top-level folders are sliced" vi="Cách cắt các thư mục cấp cao nhất" />
          <div className="sd-group" role="group" aria-labelledby={labels.slicing}>
            {(['layers', 'domains'] as Slicing[]).map((s) => (
              <button key={s} type="button" className={slicing === s ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={slicing === s} onClick={() => setSlicing(s)}>
                <span data-lang-en>sliced {slicingName(s).en}</span>
                <span data-lang-vi>cắt {slicingName(s).vi}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="swasl-change">
        <b>
          <span data-lang-en>{change.en}</span>
          <span data-lang-vi>{change.vi}</span>
        </b>
        <span className="swasl-kind">
          <span data-lang-en>{change.kind === 'business' ? ' (a business change)' : ' (a technical change)'}</span>
          <span data-lang-vi>{change.kind === 'business' ? ' (thay đổi về nghiệp vụ)' : ' (thay đổi về kỹ thuật)'}</span>
        </span>
      </p>

      <div className="swasl-chart-wrap">
        <Sr id={labels.chart} en={chartEn} vi={chartVi} />
        <svg viewBox={`0 0 ${W} ${H}`} className="swasl-chart" role="img" aria-labelledby={labels.chart}>
          {slicing === 'layers'
            ? LAYERS.map((l, i) => {
                const y = 4 + i * (ROW_H + ROW_GAP);
                const hit = touched.includes(l.id);
                return (
                  <g key={l.id}>
                    <rect x={150} y={y} width={W - 154} height={ROW_H} rx={6} className={hit ? 'swasl-box is-hit' : 'swasl-box'} />
                    <text x={142} y={y + ROW_H / 2 + 5} textAnchor="end" className={hit ? 'swasl-name is-hit' : 'swasl-name'}>
                      <tspan data-lang-en>{l.en}/</tspan>
                      <tspan data-lang-vi>{l.vi}/</tspan>
                    </text>
                    <text x={162} y={y + ROW_H / 2 + 5} className="swasl-note">
                      <tspan data-lang-en>{hit ? 'changes here: ' : ''}{LAYER_NOTE[l.id].en}</tspan>
                      <tspan data-lang-vi>{hit ? 'sửa ở đây: ' : ''}{LAYER_NOTE[l.id].vi}</tspan>
                    </text>
                  </g>
                );
              })
            : MODULES.map((m, i) => {
                const x = 4 + i * (MOD_W + MOD_GAP);
                const hit = touched.includes(m.id);
                return (
                  <g key={m.id}>
                    <rect x={x} y={8} width={MOD_W} height={94} rx={8} className={hit ? 'swasl-box is-hit' : 'swasl-box'} />
                    <text x={x + MOD_W / 2} y={44} textAnchor="middle" className={hit ? 'swasl-name is-hit' : 'swasl-name'}>
                      {m.en}/
                    </text>
                    <text x={x + MOD_W / 2} y={70} textAnchor="middle" className="swasl-note">
                      <tspan data-lang-en>{hit ? 'changes here' : 'untouched'}</tspan>
                      <tspan data-lang-vi>{hit ? 'sửa ở đây' : 'không đụng'}</tspan>
                    </text>
                    <text x={x + MOD_W / 2} y={88} textAnchor="middle" className="swasl-note is-faint">
                      <tspan data-lang-en>screens, rules, data</tspan>
                      <tspan data-lang-vi>UI, quy tắc, dữ liệu</tspan>
                    </text>
                  </g>
                );
              })}
        </svg>
      </div>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>
            {touched.length} / {total}
          </b>
          <span>
            <span data-lang-en>top-level folders touched</span>
            <span data-lang-vi>thư mục cấp cao nhất bị đụng</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>1</b>
          <span>
            <span data-lang-en>program to redeploy</span>
            <span data-lang-vi>chương trình phải deploy lại</span>
          </span>
        </div>
      </div>

      <p className={fits ? 'swasl-verdict' : 'swasl-verdict is-bad'}>
        <span data-lang-en>
          Sliced {slicingName(slicing).en}, this change touches {touched.length} of {total} {unit(total, 'en')}; sliced {slicingName(other).en} it would touch {otherTouched} of {otherTotal} {otherUnit(otherTotal, 'en')}.{' '}
          {cheaper === 'tie'
            ? 'The two layouts cost the same here. '
            : fits
              ? 'This layout fits the change. '
              : 'The other layout fits this change better. '}
          Both are one program, so you redeploy the whole thing either way.
        </span>
        <span data-lang-vi>
          Cắt {slicingName(slicing).vi}, thay đổi này đụng {touched.length} trên {total} {unit(total, 'vi')}; cắt {slicingName(other).vi} thì đụng {otherTouched} trên {otherTotal} {otherUnit(otherTotal, 'vi')}.{' '}
          {cheaper === 'tie'
            ? 'Hai cách cắt tốn công như nhau ở đây. '
            : fits
              ? 'Cách cắt này hợp với thay đổi. '
              : 'Cách cắt còn lại hợp với thay đổi này hơn. '}
          Cả hai đều là một chương trình, nên kiểu gì cũng phải deploy lại cả khối.
        </span>
      </p>

      <div className="swasl-table-wrap">
        <table className="swasl-table">
          <thead>
            <tr>
              <th>
                <span data-lang-en>Change</span>
                <span data-lang-vi>Thay đổi</span>
              </th>
              <th>
                <span data-lang-en>Sliced by layer (of 4)</span>
                <span data-lang-vi>Cắt theo tầng (trên 4)</span>
              </th>
              <th>
                <span data-lang-en>Sliced by domain (of 5)</span>
                <span data-lang-vi>Cắt theo nghiệp vụ (trên 5)</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {CHANGES.map((c) => {
              const l = touchedFolders(c.id, 'layers').length;
              const d = touchedFolders(c.id, 'domains').length;
              const w = cheaperSlicing(c.id);
              return (
                <tr key={c.id}>
                  <td>
                    <span data-lang-en>{c.en}</span>
                    <span data-lang-vi>{c.vi}</span>
                  </td>
                  <td className={w === 'layers' ? 'is-best' : undefined}>{l}</td>
                  <td className={w === 'domains' ? 'is-best' : undefined}>{d}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
