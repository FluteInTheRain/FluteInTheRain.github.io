import React, { useEffect, useId, useState } from 'react';
import {
  CHANGE_STEPS,
  DROP_LABELS,
  SPLIT_PRESETS,
  USER_STEPS,
  gaps,
  splitVerdict,
  stepIndex,
  type Dim,
  type Needs,
} from './swa-component-model';

// "Should this bucket split?" (arch-component-based-thinking). Two kinds of user of one bucket, three
// needs each. The chart puts both sides on the same three scales; a red bar marks a need where they
// differ by more than the margin. The verdict comes from splitVerdict() in swa-component-model.ts,
// the same function the chart's bars use. First render is deterministic (first preset) and has no
// controls, so the page works without JS.

const DIMS: { dim: Dim; en: string; vi: string; steps: number }[] = [
  { dim: 'users', en: 'People at once', vi: 'Số người dùng cùng lúc', steps: USER_STEPS.length },
  { dim: 'dropCost', en: 'Cost of a dropped connection', vi: 'Cái giá của một lần rớt kết nối', steps: 5 },
  { dim: 'changes', en: 'Rule changes per year', vi: 'Số lần đổi luật mỗi năm', steps: CHANGE_STEPS.length },
];

const SHORT: Record<Dim, { en: string; vi: string }> = {
  users: { en: 'the number of people', vi: 'số người dùng' },
  dropCost: { en: 'the cost of a drop', vi: 'cái giá của việc rớt kết nối' },
  changes: { en: 'how often rules change', vi: 'tần suất đổi luật' },
};

const num = (n: number, lang: 'en' | 'vi') => n.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN');
const dropVi = ['', 'không đáng kể', 'khó chịu', 'tốn kém', 'ảnh hưởng kinh doanh', 'thảm họa'];

function level(n: Needs, dim: Dim): number {
  return dim === 'users' ? stepIndex(USER_STEPS, n.users) : dim === 'dropCost' ? n.dropCost - 1 : stepIndex(CHANGE_STEPS, n.changesPerYear);
}
function valueText(n: Needs, dim: Dim, lang: 'en' | 'vi'): string {
  if (dim === 'users') return num(n.users, lang);
  if (dim === 'dropCost') return lang === 'en' ? DROP_LABELS[n.dropCost] : dropVi[n.dropCost];
  return num(n.changesPerYear, lang);
}

// chart geometry
const CW = 640;
const LABEL_W = 210;
const ROW_H = 46;
const X0 = LABEL_W + 20;
const X1 = CW - 150;
const xAt = (i: number, steps: number) => X0 + (i / (steps - 1)) * (X1 - X0);

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

export default function SwaSplitByNeedsDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  const [presetId, setPresetId] = useState(SPLIT_PRESETS[0].id);
  const [a, setA] = useState<Needs>(SPLIT_PRESETS[0].bidders);
  const [b, setB] = useState<Needs>(SPLIT_PRESETS[0].auctioneer);
  useEffect(() => setMounted(true), []);

  const preset = SPLIT_PRESETS.find((p) => p.id === presetId)!;
  const verdict = splitVerdict(a, b);
  const g = gaps(a, b);
  const join = (ds: Dim[], lang: 'en' | 'vi') => ds.map((d) => SHORT[d][lang]).join(lang === 'en' ? ' and ' : ' và ');

  const pick = (id: string) => {
    const p = SPLIT_PRESETS.find((x) => x.id === id)!;
    setPresetId(id);
    setA(p.bidders);
    setB(p.auctioneer);
  };

  const setNeed = (side: 'a' | 'b', dim: Dim, idx: number) => {
    const cur = side === 'a' ? a : b;
    const next: Needs = { ...cur };
    if (dim === 'users') next.users = USER_STEPS[idx];
    else if (dim === 'dropCost') next.dropCost = idx + 1;
    else next.changesPerYear = CHANGE_STEPS[idx];
    (side === 'a' ? setA : setB)(next);
  };

  const CH = 30 + DIMS.length * ROW_H + 30;
  const chartDesc = `Bidders: ${valueText(a, 'users', 'en')} people, dropped connection ${valueText(a, 'dropCost', 'en')}, ${a.changesPerYear} rule changes a year. Auctioneer: ${valueText(b, 'users', 'en')} ${valueText(b, 'users', 'en') === '1' ? 'person' : 'people'}, dropped connection ${valueText(b, 'dropCost', 'en')}, ${b.changesPerYear} rule changes a year. Verdict: ${verdict.kind}.`;
  const chartDescVi = `Người đặt giá: ${valueText(a, 'users', 'vi')} người, rớt kết nối ${valueText(a, 'dropCost', 'vi')}, đổi luật ${a.changesPerYear} lần mỗi năm. Auctioneer: ${valueText(b, 'users', 'vi')} người, rớt kết nối ${valueText(b, 'dropCost', 'vi')}, đổi luật ${b.changesPerYear} lần mỗi năm. Kết luận: ${verdict.kind === 'split' ? 'nên tách' : verdict.kind === 'same' ? 'một component là đủ' : 'làm một cho bên khó hơn'}.`;

  return (
    <div className="swasn">
      {mounted && (
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-labelledby={`${uid}-bucket`}>
            <Sr id={`${uid}-bucket`} en="Which bucket to test" vi="Chọn bucket để thử" />
            {SPLIT_PRESETS.map((p) => (
              <button key={p.id} type="button" className={presetId === p.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={presetId === p.id} onClick={() => pick(p.id)}>
                <span data-lang-en>{p.en}</span>
                <span data-lang-vi>{p.vi}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {mounted &&
        (['a', 'b'] as const).map((side) => {
          const n = side === 'a' ? a : b;
          return (
            <div key={side} className="swasn-side">
              <b className="swasn-name">
                <span data-lang-en>{side === 'a' ? 'Bidders' : 'Auctioneer'}</span>
                <span data-lang-vi>{side === 'a' ? 'Người đặt giá' : 'Auctioneer'}</span>
              </b>
              {DIMS.map((d) => {
                const id = `${uid}-${side}-${d.dim}`;
                return (
                  <label key={d.dim} className="swasn-slider" htmlFor={id}>
                    <span className="swasn-lab">
                      <span data-lang-en>{d.en}</span>
                      <span data-lang-vi>{d.vi}</span>
                    </span>
                    <input id={id} type="range" min={0} max={d.steps - 1} value={level(n, d.dim)} onChange={(e) => setNeed(side, d.dim, Number(e.target.value))} />
                    <b className="swasn-val">
                      <span data-lang-en>{valueText(n, d.dim, 'en')}</span>
                      <span data-lang-vi>{valueText(n, d.dim, 'vi')}</span>
                    </b>
                  </label>
                );
              })}
            </div>
          );
        })}

      <div className="swasn-chart-wrap">
        <Sr id={`${uid}-chart`} en={chartDesc} vi={chartDescVi} />
        <svg viewBox={`0 0 ${CW} ${CH}`} className="swasn-chart" role="img" aria-labelledby={`${uid}-chart`}>
          <circle cx={X0} cy={12} r={6} className="swasn-dot is-a" />
          <text x={X0 + 12} y={16} className="swasn-leg">
            <tspan data-lang-en>bidders</tspan>
            <tspan data-lang-vi>người đặt giá</tspan>
          </text>
          <rect x={X0 + 110} y={6} width={12} height={12} className="swasn-dot is-b" />
          <text x={X0 + 128} y={16} className="swasn-leg">
            <tspan data-lang-en>auctioneer</tspan>
            <tspan data-lang-vi>auctioneer</tspan>
          </text>
          {DIMS.map((d, i) => {
            const y = 44 + i * ROW_H;
            const la = level(a, d.dim);
            const lb = level(b, d.dim);
            const gap = g.find((x) => x.dim === d.dim)!;
            const differs = gap.direction !== 0;
            return (
              <g key={d.dim}>
                <text x={LABEL_W} y={y + 5} textAnchor="end" className="swasn-label">
                  <tspan data-lang-en>{d.en}</tspan>
                  <tspan data-lang-vi>{d.vi}</tspan>
                </text>
                <line x1={X0} x2={X1} y1={y} y2={y} className="swasn-axis" />
                {Array.from({ length: d.steps }, (_, s) => (
                  <circle key={s} cx={xAt(s, d.steps)} cy={y} r={2.5} className="swasn-step" />
                ))}
                <line x1={xAt(la, d.steps)} x2={xAt(lb, d.steps)} y1={y} y2={y} className={differs ? 'swasn-gap is-red' : 'swasn-gap'} />
                <circle cx={xAt(la, d.steps)} cy={y} r={7} className="swasn-dot is-a" />
                <rect x={xAt(lb, d.steps) - 6} y={y - 6} width={12} height={12} className="swasn-dot is-b" />
                <text x={X1 + 22} y={y + 5} className={differs ? 'swasn-note is-red' : 'swasn-note'}>
                  <tspan data-lang-en>{differs ? 'differs' : 'close enough'}</tspan>
                  <tspan data-lang-vi>{differs ? 'lệch nhau' : 'gần nhau'}</tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className={verdict.kind === 'split' ? 'swasn-verdict is-bad' : 'swasn-verdict'} aria-live="polite">
        {verdict.kind === 'same' && (
          <>
            <span data-lang-en>No need differs by the margin, so one component is fine. Splitting would add a part to build and keep in step for nothing.</span>
            <span data-lang-vi>Không nhu cầu nào lệch quá ngưỡng, nên một component là đủ. Tách ra chỉ thêm một phần phải xây và giữ cho khớp mà chẳng được gì.</span>
          </>
        )}
        {verdict.kind === 'harder-side' && (
          <>
            <span data-lang-en>{`Only ${join(verdict.differing, 'en')} ${verdict.differing.length === 1 ? 'differs' : 'differ'}, and ${verdict.harderSide === 'a' ? 'the bidders need' : 'the auctioneer needs'} more of ${verdict.differing.length === 1 ? 'it' : 'them'}. Build one component for that side; the other side gets more than it needs, which costs little.`}</span>
            <span data-lang-vi>{`Chỉ ${join(verdict.differing, 'vi')} lệch nhau, và ${verdict.harderSide === 'a' ? 'người đặt giá' : 'auctioneer'} cần nhiều hơn. Làm một component cho bên khó hơn; bên kia được nhiều hơn mức cần, tốn rất ít.`}</span>
          </>
        )}
        {verdict.kind === 'split' && (
          <>
            <span data-lang-en>{`Split. On ${join(verdict.pullsA, 'en')} the bidders need more; on ${join(verdict.pullsB, 'en')} the auctioneer needs more. No single setting gives both.`}</span>
            <span data-lang-vi>{`Nên tách. Ở ${join(verdict.pullsA, 'vi')}, người đặt giá cần nhiều hơn; ở ${join(verdict.pullsB, 'vi')}, auctioneer cần nhiều hơn. Không có một mức chung nào cho cả hai.`}</span>
          </>
        )}
      </p>
      {!mounted && (
        <p className="swasn-note-static">
          <span data-lang-en>{`Shown for ${preset.en} with the bidders at ${num(a.users, 'en')} people and the auctioneer alone.`}</span>
          <span data-lang-vi>{`Đang hiện cho ${preset.vi}: ${num(a.users, 'vi')} người đặt giá và một auctioneer.`}</span>
        </p>
      )}
    </div>
  );
}
