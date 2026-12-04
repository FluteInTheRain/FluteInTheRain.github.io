import React, { useEffect, useId, useState } from 'react';
import {
  FACTOR_KEYS,
  FACTOR_VALUES,
  GOING_GREEN_MONTH_1,
  GOING_GREEN_MONTH_7,
  involvementReading,
  involvementScore,
  type FactorKey,
  type Factors,
  type Weights,
} from './swa-team-model';
import { B, Sr, num } from './SwaTeamBits';

// "How close to stand" (arch-teams-negotiation-leadership). Five factors, each less / middle / more
// (-20 / 0 / +20), an optional double weight per factor, a needle from -100 to +100 and a reading.
// Logic: swa-team-model.ts. Deterministic. Controls stay hidden until hydration, so without JavaScript the
// reader sees the month-one score (+80) and the factor values as text.

type L = { en: string; vi: string };
const FACTOR: Record<FactorKey, { name: L; values: [L, L, L] }> = {
  familiarity: {
    name: { en: 'Do they know each other?', vi: 'Mọi người đã quen nhau chưa?' },
    values: [{ en: 'know each other well', vi: 'đã quen nhau' }, { en: 'some are new', vi: 'vài người mới' }, { en: 'mostly new to each other', vi: 'phần lớn còn lạ nhau' }],
  },
  size: {
    name: { en: 'How many people?', vi: 'Bao nhiêu người?' },
    values: [{ en: '5 or fewer', vi: '5 người trở xuống' }, { en: '6 to 11', vi: '6 tới 11' }, { en: '12 or more', vi: '12 trở lên' }],
  },
  experience: {
    name: { en: 'How experienced?', vi: 'Kinh nghiệm ra sao?' },
    values: [{ en: 'mostly senior', vi: 'phần lớn là senior' }, { en: 'mixed', vi: 'lẫn lộn' }, { en: 'mostly junior', vi: 'phần lớn là junior' }],
  },
  complexity: {
    name: { en: 'How hard is the work?', vi: 'Việc khó tới đâu?' },
    values: [{ en: 'simple', vi: 'đơn giản' }, { en: 'medium', vi: 'vừa phải' }, { en: 'hard', vi: 'khó' }],
  },
  duration: {
    name: { en: 'How long does it run?', vi: 'Dự án kéo dài bao lâu?' },
    values: [{ en: '2 to 3 months', vi: '2 tới 3 tháng' }, { en: 'about 6 months', vi: 'khoảng 6 tháng' }, { en: '9 months or more', vi: '9 tháng trở lên' }],
  },
};

const READING: Record<string, L> = {
  'stay back': { en: 'Stay back: answer questions, keep the team on track, let them move.', vi: 'Đứng lùi lại: trả lời câu hỏi, giữ team đúng hướng, để họ tự chạy.' },
  balanced: { en: 'Balanced: in the team often, but not in every decision.', vi: 'Cân bằng: có mặt với team thường xuyên, nhưng không chen vào mọi quyết định.' },
  'stay close': { en: 'Stay close: pair, review often, make sure the hard parts go first. The code is still theirs.', vi: 'Đứng gần: pair, review thường xuyên, đảm bảo phần khó làm trước. Code vẫn là của họ.' },
};

const sign = (v: number) => (v > 0 ? `+${v}` : `${v}`);

export default function SwaTeamElasticDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [factors, setFactors] = useState<Factors>(GOING_GREEN_MONTH_1);
  const [doubled, setDoubled] = useState<FactorKey | null>(null);

  const weights: Weights = doubled ? { [doubled]: 2 } : {};
  const score = involvementScore(factors, weights);
  const reading = involvementReading(score);
  const isMonth1 = FACTOR_KEYS.every((k) => factors[k] === GOING_GREEN_MONTH_1[k]);
  const isMonth7 = FACTOR_KEYS.every((k) => factors[k] === GOING_GREEN_MONTH_7[k]);

  // gauge: -100 on the left, +100 on the right
  const cx = 210, cy = 170, r = 140;
  const pt = (s: number, rr: number) => {
    const a = Math.PI * (1 - (s + 100) / 200);
    return [Math.round((cx + rr * Math.cos(a)) * 10) / 10, Math.round((cy - rr * Math.sin(a)) * 10) / 10] as const;
  };
  const arc = (from: number, to: number) => {
    const [x1, y1] = pt(from, r);
    const [x2, y2] = pt(to, r);
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const [nx, ny] = pt(score, r - 22);

  return (
    <div className="swatmd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={`${uid}-when`} en="Which moment" vi="Thời điểm nào" />
          <div className="sd-group" role="group" aria-labelledby={`${uid}-when`}>
            <button type="button" className={isMonth1 ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={isMonth1} onClick={() => setFactors(GOING_GREEN_MONTH_1)}>
              <B en="Month 1" vi="Tháng 1" />
            </button>
            <button type="button" className={isMonth7 ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={isMonth7} onClick={() => setFactors(GOING_GREEN_MONTH_7)}>
              <B en="Seven months later" vi="Bảy tháng sau" />
            </button>
          </div>
        </div>
      </div>

      <ul className="swatmd-rows">
        {FACTOR_KEYS.map((k) => {
          const f = FACTOR[k];
          const idx = FACTOR_VALUES.indexOf(factors[k] as -20 | 0 | 20);
          return (
            <li key={k}>
              <b>
                <B en={f.name.en} vi={f.name.vi} />
                <small><B en={`${f.values[idx].en} (${sign(factors[k])})`} vi={`${f.values[idx].vi} (${sign(factors[k])})`} /></small>
              </b>
              <Sr id={`${uid}-${k}`} en={f.name.en} vi={f.name.vi} />
              <span hidden={!mounted} className="sd-group" role="group" aria-labelledby={`${uid}-${k}`}>
                {FACTOR_VALUES.map((v, i) => (
                  <button key={v} type="button" className={factors[k] === v ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={factors[k] === v} onClick={() => setFactors({ ...factors, [k]: v })}>
                    {sign(v)}<Sr id={`${uid}-${k}-${i}`} en={` ${f.values[i].en}`} vi={` ${f.values[i].vi}`} />
                  </button>
                ))}
                <button type="button" className={doubled === k ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={doubled === k} onClick={() => setDoubled(doubled === k ? null : k)}>
                  <B en="weight ×2" vi="trọng số ×2" />
                </button>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="swatmd-chart-wrap">
        <Sr id={`${uid}-g`} en={`A half-circle gauge from -100 to +100; the needle points at ${score}.`} vi={`Đồng hồ nửa vòng từ -100 tới +100; kim chỉ vào ${num(score, 'vi', score % 1 ? 1 : 0)}.`} />
        <svg className="swatmd-chart" viewBox="0 0 420 228" role="img" aria-labelledby={`${uid}-g`}>
          <path d={arc(-100, -30)} className="swatmd-arc" />
          <path d={arc(-30, 30)} className="swatmd-arc-mid" />
          <path d={arc(30, 100)} className="swatmd-arc" />
          {[-100, -30, 30, 100].map((t) => {
            const [x1, y1] = pt(t, r - 9);
            const [x2, y2] = pt(t, r + 9);
            return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} className="swatmd-tick" />;
          })}
          <line x1={cx} y1={cy} x2={nx} y2={ny} className="swatmd-needle" />
          <circle cx={cx} cy={cy} r={6} className="swatmd-hub" />
          <text x={cx - r} y={cy + 24} textAnchor="middle">-100</text>
          <text x={cx + r} y={cy + 24} textAnchor="middle">+100</text>
          <text x={cx - r} y={cy + 42} textAnchor="middle"><tspan data-lang-en>armchair</tspan><tspan data-lang-vi>armchair</tspan></text>
          <text x={cx + r} y={cy + 42} textAnchor="middle"><tspan data-lang-en>control freak</tspan><tspan data-lang-vi>control freak</tspan></text>
          <text x={cx} y={cy + 32} textAnchor="middle" className="t-strong">{score > 0 ? '+' : ''}{score}</text>
        </svg>
      </div>

      <p className={reading === 'balanced' ? 'swatmd-verdict' : 'swatmd-verdict is-bad'}>
        <B en={READING[reading].en} vi={READING[reading].vi} />
      </p>
    </div>
  );
}
