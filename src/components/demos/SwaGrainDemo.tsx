import React, { useEffect, useId, useState } from 'react';
import {
  CHANGES,
  FAILURES,
  FEATURES,
  GRAINS,
  changeById,
  collateralFeatures,
  failureById,
  failureOutcome,
  grainById,
  redeployList,
  type ChangeId,
  type FailureId,
  type FeatureId,
  type Grain,
} from './swa-servicebased-model';

// "Slice the shop: what must you redeploy, what can fail halfway?" (arch-service-based). The reader picks
// one change, one failure and one layout (one program, three services or six). The drawing marks the
// features that change, the features that ship again although they did not change, and the services that
// are redeployed; the lines under it say whether the failure rolls back or needs a compensating update.
// Logic: swa-servicebased-model.ts. Deterministic first render; controls stay hidden until hydration so
// without JavaScript the reader sees the starting drawing and verdict, with no dead buttons.

const W = 680;
const NAME_W = 118;
const PAD = 10;
const CHIP_H = 26;
const CHIP_GAP = 6;
const ROW_GAP = 10;
const CHAR_W = 7.4;

const featLabel = (id: FeatureId) => FEATURES.find((f) => f.id === id)!;
const chipW = (id: FeatureId) => {
  const f = featLabel(id);
  return Math.ceil(Math.max(f.en.length, f.vi.length) * CHAR_W + 18);
};

type Placed = { id: FeatureId; x: number; y: number; w: number };
function layoutRow(features: FeatureId[]): { chips: Placed[]; h: number } {
  const maxX = W - PAD - 4;
  let x = NAME_W + PAD;
  let line = 0;
  const chips: Placed[] = [];
  for (const id of features) {
    const w = chipW(id);
    if (x + w > maxX) {
      x = NAME_W + PAD;
      line += 1;
    }
    chips.push({ id, x, y: PAD + line * (CHIP_H + CHIP_GAP), w });
    x += w + CHIP_GAP;
  }
  return { chips, h: PAD * 2 + (line + 1) * CHIP_H + line * CHIP_GAP };
}

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export default function SwaGrainDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [changeId, setChangeId] = useState<ChangeId>('orderTotal');
  const [failureId, setFailureId] = useState<FailureId>('payFails');
  const [grain, setGrain] = useState<Grain>('three');

  const change = changeById(changeId);
  const failure = failureById(failureId);
  const g = grainById(grain);
  const out = redeployList(changeId, grain);
  const collateral = collateralFeatures(changeId, grain);
  const outcome = failureOutcome(failureId, grain);

  const labels = { change: `${uid}-c`, failure: `${uid}-f`, grain: `${uid}-g`, chart: `${uid}-d` };

  let y = 4;
  const rows = g.services.map((s) => {
    const r = layoutRow(s.features);
    const row = { s, ...r, y };
    y += r.h + ROW_GAP;
    return row;
  });
  const H = y - ROW_GAP + 4;

  const chartEn = `Layout with ${g.en}. ${g.services
    .map((s) => `${s.id}: ${s.features.map((f) => featLabel(f).en).join(', ')}${out.includes(s.id) ? ' (redeployed)' : ''}`)
    .join('. ')}. The change "${change.en}" redeploys ${out.length} and re-ships ${collateral.length} features that did not change.`;
  const chartVi = `Cách chia thành ${g.vi}. ${g.services
    .map((s) => `${s.id}: ${s.features.map((f) => featLabel(f).vi).join(', ')}${out.includes(s.id) ? ' (phải deploy lại)' : ''}`)
    .join('. ')}. Thay đổi "${change.vi}" làm ${out.length} deploy lại và đưa lên lại ${collateral.length} tính năng không hề đổi.`;

  const failEn =
    outcome.kind === 'nothing'
      ? 'Nothing was written yet, so there is nothing to undo.'
      : outcome.kind === 'rollback'
        ? 'Every step sits in one service, so one database transaction rolls all of it back.'
        : `${outcome.count} earlier ${plural(outcome.count, 'step is', 'steps are')} already saved by ${plural(outcome.count, 'another service', 'other services')}, so ${plural(outcome.count, 'one compensating update', `${outcome.count} compensating updates`)} must undo ${plural(outcome.count, 'it', 'them')} by hand.`;
  const failVi =
    outcome.kind === 'nothing'
      ? 'Chưa có gì được ghi, nên không có gì để hoàn tác.'
      : outcome.kind === 'rollback'
        ? 'Mọi bước nằm trong một service, nên một transaction của database hoàn tác tất cả.'
        : `${outcome.count} bước trước đó đã được service khác lưu xong, nên phải viết tay ${outcome.count} cập nhật bù (compensating update) để hoàn tác.`;

  return (
    <div className="swagr">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={labels.change} en="Which change to make" vi="Chọn thay đổi cần làm" />
          <div className="sd-group swagr-wrap" role="group" aria-labelledby={labels.change}>
            {CHANGES.map((c) => (
              <button key={c.id} type="button" className={changeId === c.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={changeId === c.id} onClick={() => setChangeId(c.id)}>
                <span data-lang-en>{c.en}</span>
                <span data-lang-vi>{c.vi}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="sd-controls">
          <Sr id={labels.failure} en="Which failure to simulate" vi="Chọn sự cố để thử" />
          <div className="sd-group swagr-wrap" role="group" aria-labelledby={labels.failure}>
            {FAILURES.map((f) => (
              <button key={f.id} type="button" className={failureId === f.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={failureId === f.id} onClick={() => setFailureId(f.id)}>
                <span data-lang-en>{f.en}</span>
                <span data-lang-vi>{f.vi}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="sd-controls">
          <Sr id={labels.grain} en="How the shop is sliced" vi="Cách chia tiệm thành service" />
          <div className="sd-group" role="group" aria-labelledby={labels.grain}>
            {GRAINS.map((x) => (
              <button key={x.id} type="button" className={grain === x.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={grain === x.id} onClick={() => setGrain(x.id)}>
                <span data-lang-en>{x.en}</span>
                <span data-lang-vi>{x.vi}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="swagr-line">
        <span data-lang-en>
          <b>Change:</b> {change.en}. <b>Failure:</b> {failure.en}. <b>Layout:</b> {g.en}.
        </span>
        <span data-lang-vi>
          <b>Thay đổi:</b> {change.vi}. <b>Sự cố:</b> {failure.vi}. <b>Cách chia:</b> {g.vi}.
        </span>
      </p>

      <div className="swagr-chart-wrap">
        <Sr id={labels.chart} en={chartEn} vi={chartVi} />
        <svg viewBox={`0 0 ${W} ${H}`} className="swagr-chart" role="img" aria-labelledby={labels.chart}>
          {rows.map(({ s, chips, h, y: ry }) => {
            const hit = out.includes(s.id);
            return (
              <g key={s.id} transform={`translate(0 ${ry})`}>
                <rect x={2} y={0} width={W - 4} height={h} rx={8} className={hit ? 'swagr-svc is-hit' : 'swagr-svc'} />
                <text x={PAD + 2} y={h / 2 + 5} className={hit ? 'swagr-name is-hit' : 'swagr-name'}>
                  {s.id}
                </text>
                {chips.map((c) => {
                  const isChanged = change.features.includes(c.id);
                  const isShip = hit && !isChanged;
                  const cls = isChanged ? 'swagr-chip is-changed' : isShip ? 'swagr-chip is-ship' : 'swagr-chip';
                  return (
                    <g key={c.id}>
                      <rect x={c.x} y={c.y} width={c.w} height={CHIP_H} rx={6} className={cls} />
                      <text x={c.x + c.w / 2} y={c.y + CHIP_H / 2 + 4.5} textAnchor="middle" className={isChanged ? 'swagr-ft is-changed' : 'swagr-ft'}>
                        <tspan data-lang-en>{featLabel(c.id).en}</tspan>
                        <tspan data-lang-vi>{featLabel(c.id).vi}</tspan>
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="swagr-legend">
        <span data-lang-en>Filled red: code that changed. Dashed red: code that did not change but ships again. Red frame: the service is redeployed.</span>
        <span data-lang-vi>Tô đỏ: code có sửa. Nét đứt đỏ: code không sửa nhưng vẫn phải đưa lên lại. Khung đỏ: service phải deploy lại.</span>
      </p>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>{out.length}</b>
          <span>
            <span data-lang-en>{plural(out.length, 'service', 'services')} redeployed</span>
            <span data-lang-vi>service phải deploy lại</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>{collateral.length}</b>
          <span>
            <span data-lang-en>unchanged features shipped again</span>
            <span data-lang-vi>tính năng không đổi vẫn phải đưa lên lại</span>
          </span>
        </div>
      </div>

      <p className={outcome.kind === 'compensate' ? 'swagr-verdict is-bad' : 'swagr-verdict'}>
        <span data-lang-en>
          With {g.en}, this change redeploys {out.length} {plural(out.length, 'service', 'services')} ({out.join(', ')}) and ships {collateral.length} features that did not change. Failure: {failure.en.toLowerCase()}. {failEn}
        </span>
        <span data-lang-vi>
          Với {g.vi}, thay đổi này làm {out.length} service phải deploy lại ({out.join(', ')}) và đưa lên {collateral.length} tính năng không đổi. Sự cố: {failure.vi.toLowerCase()}. {failVi}
        </span>
      </p>
    </div>
  );
}
