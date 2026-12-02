import React, { useEffect, useId, useState } from 'react';
import { CHANGES, CUTS, cheaperCut, ripple, type ChangeId, type CutId } from './swa-distributed-model';

// "Where does this change land?" (arch-monolith-or-distributed). The same Silicon Sandwiches system drawn
// with two top-level cuts. The reader picks a cut and a change request; the boxes the change touches turn
// red and the tally counts boxes and teams. Logic and data: swa-distributed-model.ts. Deterministic first
// render. Without JS the controls stay hidden and the full table of results is still shown.

const CUT_LABEL: Record<CutId, { en: string; vi: string }> = {
  domain: { en: 'Cut by business area', vi: 'Chia theo nghiệp vụ' },
  technical: { en: 'Cut by technical layer', vi: 'Chia theo tầng kỹ thuật' },
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const BOX_W = 116;
const BOX_GAP = 12;
const BOX_H = 60;

function wrap(text: string, max = 11): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && (line + ' ' + w).length > max) {
      out.push(line);
      line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) out.push(line);
  return out;
}

function Lines({ x, y, text, max = 11 }: { x: number; y: number; text: string; max?: number }) {
  const parts = wrap(text, max);
  return (
    <>
      {parts.map((p, i) => (
        <tspan key={i} x={x} y={y + (i - (parts.length - 1) / 2) * 15}>
          {p}
        </tspan>
      ))}
    </>
  );
}

export default function SwaChangeRippleDemo() {
  const id = useId();
  const [live, setLive] = useState(false);
  const [cut, setCut] = useState<CutId>('domain');
  const [change, setChange] = useState<ChangeId>('discount');
  useEffect(() => setLive(true), []);

  const r = ripple(cut, change);
  const other = ripple(cut === 'domain' ? 'technical' : 'domain', change);
  const cheaper = cheaperCut(change);
  const boxes = CUTS[cut].boxes;
  const teams = CUTS[cut].teams;
  const changeInfo = CHANGES.find((c) => c.id === change)!;
  const W = boxes.length * BOX_W + (boxes.length - 1) * BOX_GAP;
  const titleId = `${id}-t`;
  const hitBoxes = boxes.filter((b) => r.boxes.includes(b.id));

  const verdict =
    cheaper === 'tie' ? (
      <>
        <span data-lang-en>Both cuts touch the same number of boxes and teams for this change.</span>
        <span data-lang-vi>Với thay đổi này, hai cách chia đụng số hộp và số team ngang nhau.</span>
      </>
    ) : cheaper === cut ? (
      <>
        <span data-lang-en>This cut is the cheaper one for this change: the other cut touches {plural(other.boxes.length, 'box', 'boxes')} and {plural(other.teams.length, 'team', 'teams')}.</span>
        <span data-lang-vi>Với thay đổi này, cách chia này rẻ hơn: cách kia đụng {other.boxes.length} hộp và {other.teams.length} team.</span>
      </>
    ) : (
      <>
        <span data-lang-en>This cut is the costlier one for this change: the other cut touches only {plural(other.boxes.length, 'box', 'boxes')} and {plural(other.teams.length, 'team', 'teams')}.</span>
        <span data-lang-vi>Với thay đổi này, cách chia này đắt hơn: cách kia chỉ đụng {other.boxes.length} hộp và {other.teams.length} team.</span>
      </>
    );

  return (
    <div className={live ? 'swadrip is-live' : 'swadrip'}>
      <div className="swadrip-controls">
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-labelledby={`${id}-cut`}>
            <span id={`${id}-cut`}>
              <span data-lang-en>How the top level is cut</span>
              <span data-lang-vi>Cách chia ở tầng trên cùng</span>
            </span>
            {(['domain', 'technical'] as CutId[]).map((c) => (
              <button key={c} type="button" className={cut === c ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={cut === c} onClick={() => setCut(c)}>
                <span data-lang-en>{CUT_LABEL[c].en}</span>
                <span data-lang-vi>{CUT_LABEL[c].vi}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-labelledby={`${id}-chg`}>
            <span id={`${id}-chg`}>
              <span data-lang-en>Change request</span>
              <span data-lang-vi>Yêu cầu thay đổi</span>
            </span>
            {CHANGES.map((c) => (
              <button key={c.id} type="button" className={change === c.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={change === c.id} onClick={() => setChange(c.id)}>
                <span data-lang-en>{c.en}</span>
                <span data-lang-vi>{c.vi}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="swadrip-now">
        <b>
          <span data-lang-en>{CUT_LABEL[cut].en}</span>
          <span data-lang-vi>{CUT_LABEL[cut].vi}</span>
        </b>
        {' · '}
        <span data-lang-en>{changeInfo.en}</span>
        <span data-lang-vi>{changeInfo.vi}</span>
      </p>

      <div className="swadrip-scroll">
        <span id={titleId} hidden>
          <span data-lang-en>{`${CUT_LABEL[cut].en}: "${changeInfo.en}" touches ${r.boxes.length} of ${boxes.length} boxes (${hitBoxes.map((b) => b.en).join(', ')}), owned by ${r.teams.length} ${r.teams.length === 1 ? 'team' : 'teams'}.`}</span>
          <span data-lang-vi>{`${CUT_LABEL[cut].vi}: "${changeInfo.vi}" đụng tới ${r.boxes.length} trong ${boxes.length} hộp (${hitBoxes.map((b) => b.vi).join(', ')}), thuộc ${r.teams.length} team.`}</span>
        </span>
        <svg viewBox={`0 0 ${W} ${BOX_H + 62}`} className="swadrip-svg" role="img" aria-labelledby={titleId}>
          {boxes.map((b, i) => {
            const x = i * (BOX_W + BOX_GAP);
            const hit = r.boxes.includes(b.id);
            const teamIdx = teams.findIndex((t) => t.id === b.team);
            return (
              <g key={b.id}>
                <rect x={x} y={4} width={BOX_W} height={BOX_H} rx={4} className={hit ? 'swadrip-box is-hit' : 'swadrip-box'} />
                <text x={x + BOX_W / 2} y={4 + BOX_H / 2 + 4} textAnchor="middle" className={hit ? 'swadrip-name is-hit' : 'swadrip-name'}>
                  <tspan data-lang-en>
                    <Lines x={x + BOX_W / 2} y={4 + BOX_H / 2 + 1} text={b.en} />
                  </tspan>
                  <tspan data-lang-vi>
                    <Lines x={x + BOX_W / 2} y={4 + BOX_H / 2 + 1} text={b.vi} />
                  </tspan>
                </text>
                <text x={x + BOX_W / 2} y={BOX_H + 28} textAnchor="middle" className="swadrip-team">
                  <tspan data-lang-en>
                    <Lines x={x + BOX_W / 2} y={BOX_H + 26} text={teams[teamIdx].en} max={15} />
                  </tspan>
                  <tspan data-lang-vi>
                    <Lines x={x + BOX_W / 2} y={BOX_H + 26} text={teams[teamIdx].vi} max={15} />
                  </tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>
            {r.boxes.length} / {boxes.length}
          </b>
          <span>
            <span data-lang-en>boxes touched</span>
            <span data-lang-vi>hộp bị đụng tới</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>
            {r.teams.length} / {teams.length}
          </b>
          <span>
            <span data-lang-en>teams that must meet</span>
            <span data-lang-vi>team phải ngồi lại với nhau</span>
          </span>
        </div>
      </div>
      <p className="swadrip-verdict">{verdict}</p>

      <div className="swadrip-table-wrap">
        <table className="swadrip-table">
          <thead>
            <tr>
              <th scope="col">
                <span data-lang-en>Change request</span>
                <span data-lang-vi>Yêu cầu thay đổi</span>
              </th>
              <th scope="col">
                <span data-lang-en>By business area (boxes / teams)</span>
                <span data-lang-vi>Theo nghiệp vụ (hộp / team)</span>
              </th>
              <th scope="col">
                <span data-lang-en>By technical layer (boxes / teams)</span>
                <span data-lang-vi>Theo tầng kỹ thuật (hộp / team)</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {CHANGES.map((c) => {
              const d = ripple('domain', c.id);
              const t = ripple('technical', c.id);
              return (
                <tr key={c.id} className={live && c.id === change ? 'is-row-on' : undefined}>
                  <th scope="row">
                    <span data-lang-en>{c.en}</span>
                    <span data-lang-vi>{c.vi}</span>
                  </th>
                  <td className={live && c.id === change && cut === 'domain' ? 'is-cell-on' : undefined}>
                    {d.boxes.length} / {d.teams.length}
                  </td>
                  <td className={live && c.id === change && cut === 'technical' ? 'is-cell-on' : undefined}>
                    {t.boxes.length} / {t.teams.length}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
