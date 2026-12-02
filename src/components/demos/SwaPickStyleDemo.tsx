import React, { useEffect, useId, useState } from 'react';
import {
  DEMANDS,
  DEMAND_TEXT,
  FIT,
  GIVES_UP_TEXT,
  PRESETS,
  STYLES,
  STYLE_NAME,
  WARNING_TEXT,
  allowed,
  recommend,
  type Answers,
  type Demand,
} from './swa-choosing-model';
import { B, Sr } from './SwaChoosingBits';

// "Pick the style" (arch-choosing-a-style-and-patterns). The reader answers the three forks and ticks what the
// brief demands. The recommendation, the runner-up, what it gives up and the warnings all come from
// swa-choosing-model.ts (tested). Deterministic, no randomness. Controls stay hidden until hydration, so without
// JavaScript the reader sees the first frame (Silicon Sandwiches) and no dead controls.

const START: Answers = PRESETS.sandwiches.answers;

const FORK1 = {
  one: { en: 'One set of needs for the whole system', vi: 'Cả hệ thống chỉ có một bộ nhu cầu' },
  many: { en: 'Parts with different needs', vi: 'Các phần có nhu cầu khác nhau' },
} as const;
const FORK2 = {
  shared: { en: 'One shared database', vi: 'Một database dùng chung' },
  'per-service': { en: 'Each service owns its data', vi: 'Mỗi service giữ dữ liệu riêng' },
} as const;
const FORK3 = {
  sync: { en: 'Call and wait', vi: 'Gọi rồi chờ' },
  async: { en: 'Send and move on where needed', vi: 'Gửi rồi đi tiếp ở chỗ cần' },
} as const;

export default function SwaPickStyleDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [a, setA] = useState<Answers>(START);

  const r = recommend(a);
  const max = Math.max(1, ...r.ranking.map((x) => Math.abs(x.score)));
  const set = (patch: Partial<Answers>) => setA({ ...a, ...patch });
  const toggle = (d: Demand) => set({ demands: a.demands.includes(d) ? a.demands.filter((x) => x !== d) : [...a.demands, d] });
  const ids = { f1: `${uid}-f1`, f2: `${uid}-f2`, f3: `${uid}-f3`, dm: `${uid}-dm`, rk: `${uid}-rk` };
  const nm = STYLE_NAME[r.style];
  const ru = STYLE_NAME[r.runnerUp];
  const list = (items: { en: string; vi: string }[], lang: 'en' | 'vi') => items.map((x) => x[lang]);

  return (
    <div className="swacd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <div className="sd-group">
            <span><B en="Start from:" vi="Bắt đầu từ:" /></span>
            {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => (
              <button key={k} type="button" className="sd-btn" onClick={() => setA(PRESETS[k].answers)}>
                <B en={PRESETS[k].name.en} vi={PRESETS[k].name.vi} />
              </button>
            ))}
            <button type="button" className="sd-btn" onClick={() => setA(START)}>
              <B en="Start over" vi="Làm lại từ đầu" />
            </button>
          </div>
        </div>
        <Sr id={ids.f1} en="Fork 1: one quantum or several" vi="Ngã rẽ 1: một quantum hay nhiều" />
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-labelledby={ids.f1}>
            <span><B en="Fork 1:" vi="Ngã rẽ 1:" /></span>
            {(Object.keys(FORK1) as (keyof typeof FORK1)[]).map((k) => (
              <button key={k} type="button" className={a.quanta === k ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={a.quanta === k} onClick={() => set({ quanta: k })}>
                <B en={FORK1[k].en} vi={FORK1[k].vi} />
              </button>
            ))}
          </div>
        </div>
        <Sr id={ids.f2} en="Fork 2: where the data lives" vi="Ngã rẽ 2: dữ liệu nằm ở đâu" />
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-labelledby={ids.f2}>
            <span><B en="Fork 2:" vi="Ngã rẽ 2:" /></span>
            {(Object.keys(FORK2) as (keyof typeof FORK2)[]).map((k) => (
              <button key={k} type="button" className={a.data === k ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={a.data === k} onClick={() => set({ data: k })}>
                <B en={FORK2[k].en} vi={FORK2[k].vi} />
              </button>
            ))}
          </div>
        </div>
        <Sr id={ids.f3} en="Fork 3: call and wait, or send and move on" vi="Ngã rẽ 3: gọi rồi chờ, hay gửi rồi đi tiếp" />
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-labelledby={ids.f3}>
            <span><B en="Fork 3:" vi="Ngã rẽ 3:" /></span>
            {(Object.keys(FORK3) as (keyof typeof FORK3)[]).map((k) => (
              <button key={k} type="button" className={a.comm === k ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={a.comm === k} onClick={() => set({ comm: k })}>
                <B en={FORK3[k].en} vi={FORK3[k].vi} />
              </button>
            ))}
          </div>
        </div>
        <Sr id={ids.dm} en="What the brief demands" vi="Đề bài yêu cầu gì" />
        <fieldset className="swacd-part" aria-labelledby={ids.dm}>
          <legend><B en="What the brief demands" vi="Đề bài yêu cầu gì" /></legend>
          <div className="swacd-checks">
            {DEMANDS.map((d) => (
              <label key={d}>
                <input type="checkbox" checked={a.demands.includes(d)} onChange={() => toggle(d)} />
                <span><B en={DEMAND_TEXT[d].en} vi={DEMAND_TEXT[d].vi} /></span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <p className="swacd-hint">
        <B
          en={`Fork 1: ${FORK1[a.quanta].en.toLowerCase()}. Fork 2: ${FORK2[a.data].en.toLowerCase()}. Fork 3: ${FORK3[a.comm].en.toLowerCase()}. Demands: ${a.demands.length ? list(a.demands.map((d) => DEMAND_TEXT[d]), 'en').join('; ').toLowerCase() : 'none ticked'}.`}
          vi={`Ngã rẽ 1: ${FORK1[a.quanta].vi.toLowerCase()}. Ngã rẽ 2: ${FORK2[a.data].vi.toLowerCase()}. Ngã rẽ 3: ${FORK3[a.comm].vi.toLowerCase()}. Yêu cầu: ${a.demands.length ? list(a.demands.map((d) => DEMAND_TEXT[d]), 'vi').join('; ').toLowerCase() : 'chưa tick gì'}.`}
        />
      </p>

      <Sr id={ids.rk} en="Candidate styles, best first, with their points" vi="Các style được xét, tốt nhất trước, kèm điểm" />
      <ul className="swacd-rank" aria-labelledby={ids.rk}>
        {r.ranking.map((x, i) => (
          <li key={x.style} className={i === 0 ? 'is-top' : undefined}>
            <span><B en={STYLE_NAME[x.style].en} vi={STYLE_NAME[x.style].vi} /></span>
            <span className="bar" style={{ width: `${Math.max(4, (Math.max(0, x.score) / max) * 100)}%` }} />
            <span className="sc">{x.score}</span>
          </li>
        ))}
      </ul>

      <p className="swacd-verdict">
        <B
          en={`Best fit: ${nm.en}. Runner-up: ${ru.en}.${r.ranking[0].score === r.ranking[1].score ? ' They tie on points, so the cheaper one wins.' : ''}${r.why.length ? ` It carries: ${list(r.why.map((d) => DEMAND_TEXT[d]), 'en').join('; ').toLowerCase()}.` : ''}${r.unmet.length ? ` It does not carry: ${list(r.unmet.map((d) => DEMAND_TEXT[d]), 'en').join('; ').toLowerCase()}.` : ''}`}
          vi={`Hợp nhất: ${nm.vi}. Phương án thay thế: ${ru.vi}.${r.ranking[0].score === r.ranking[1].score ? ' Hai style bằng điểm, nên style rẻ hơn thắng.' : ''}${r.why.length ? ` Nó đáp ứng: ${list(r.why.map((d) => DEMAND_TEXT[d]), 'vi').join('; ').toLowerCase()}.` : ''}${r.unmet.length ? ` Nó không đáp ứng: ${list(r.unmet.map((d) => DEMAND_TEXT[d]), 'vi').join('; ').toLowerCase()}.` : ''}`}
        />
      </p>

      <p className="swacd-hint"><B en={`What ${nm.en} gives up:`} vi={`${nm.vi} phải đánh đổi:`} /></p>
      <ul className="swacd-list">
        {r.gives_up.map((g) => (
          <li key={g}><B en={GIVES_UP_TEXT[g].en} vi={GIVES_UP_TEXT[g].vi} /></li>
        ))}
      </ul>

      {r.conflict && (
        <p className="swacd-warn">
          <B
            en={`Conflict: "${DEMAND_TEXT[r.conflict.a].en.toLowerCase()}" and "${DEMAND_TEXT[r.conflict.b].en.toLowerCase()}" pull in opposite directions. The costly styles carry the second one, so you cannot get both at the top. Decide which matters more.`}
            vi={`Xung đột: "${DEMAND_TEXT[r.conflict.a].vi.toLowerCase()}" và "${DEMAND_TEXT[r.conflict.b].vi.toLowerCase()}" kéo về hai hướng ngược nhau. Các style đắt mới đáp ứng được yêu cầu thứ hai, nên không thể có cả hai ở mức cao nhất. Hãy quyết định cái nào quan trọng hơn.`}
          />
        </p>
      )}
      {r.warnings.map((w) => (
        <p key={w} className="swacd-warn"><B en={WARNING_TEXT[w].en} vi={WARNING_TEXT[w].vi} /></p>
      ))}

      <details className="swacd-rules">
        <summary><B en="The scoring rules" vi="Các quy tắc chấm điểm" /></summary>
        <p>
          <B
            en={`Each demand gives a style 0, 1 or 2 points. Fork 2 adds 1 to microservices for per-service data (and takes 1 from service-based), or takes 1 from microservices for a shared database. Fork 3 adds 1 to event-driven and space-based when you pick "send and move on". Fork 1 decides which styles are candidates: ${allowed('one').map((s) => STYLE_NAME[s].en).join(', ')} for one set of needs; ${allowed('many').map((s) => STYLE_NAME[s].en).join(', ')} for several. Ties go to the cheaper style.`}
            vi={`Mỗi yêu cầu cho một style 0, 1 hoặc 2 điểm. Ngã rẽ 2 cộng 1 cho microservices khi dữ liệu riêng từng service (và trừ 1 của service-based), hoặc trừ 1 của microservices khi dùng database chung. Ngã rẽ 3 cộng 1 cho event-driven và space-based khi chọn "gửi rồi đi tiếp". Ngã rẽ 1 quyết định style nào được xét: ${allowed('one').map((s) => STYLE_NAME[s].vi).join(', ')} cho một bộ nhu cầu; ${allowed('many').map((s) => STYLE_NAME[s].vi).join(', ')} cho nhiều bộ. Hòa điểm thì style rẻ hơn thắng.`}
          />
        </p>
        <div style={{ overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th><B en="Style" vi="Style" /></th>
              {DEMANDS.map((d) => <th key={d} className="c"><B en={DEMAND_TEXT[d].en} vi={DEMAND_TEXT[d].vi} /></th>)}
            </tr>
          </thead>
          <tbody>
            {STYLES.map((s) => (
              <tr key={s}>
                <td><B en={STYLE_NAME[s].en} vi={STYLE_NAME[s].vi} /></td>
                {DEMANDS.map((d) => <td key={d} className={FIT[s][d] === 2 ? 'c two' : 'c'}>{FIT[s][d]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </details>
    </div>
  );
}
