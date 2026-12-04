import React, { useEffect, useId, useState } from 'react';
import { addPeopleVerdict, communicationPaths, SUB_TEAM_SIZE } from './swa-team-model';
import { B, Sr, num } from './SwaTeamBits';

// "When the team is too big" (arch-teams-negotiation-leadership). A team-size slider, a parallel-streams
// stepper and an "add four people" switch. Shows the n(n-1)/2 paths as a dot-and-line graph and whether the
// new people have separate work to do. Logic: swa-team-model.ts. Deterministic: dots sit on a circle.
// Controls stay hidden until hydration; without JavaScript the reader sees twelve people and 66 paths.

const ADDED = 4;

export default function SwaTeamSizeDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [size, setSize] = useState(12);
  const [streams, setStreams] = useState(1);
  const [added, setAdded] = useState(false);

  const total = size + (added ? ADDED : 0);
  const res = addPeopleVerdict(size, added ? ADDED : 0, streams);
  const cx = 160, cy = 150, r = 120;
  const pos = Array.from({ length: total }, (_, i) => {
    const a = (2 * Math.PI * i) / total - Math.PI / 2;
    return [Math.round((cx + r * Math.cos(a)) * 10) / 10, Math.round((cy + r * Math.sin(a)) * 10) / 10] as const;
  });
  const edges: [number, number][] = [];
  for (let i = 0; i < total; i++) for (let j = i + 1; j < total; j++) edges.push([i, j]);

  return (
    <div className="swatmd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <label className="swatmd-slider">
            <B en={`People in the team: ${size}`} vi={`Số người trong team: ${size}`} />
            <input type="range" min={3} max={20} step={1} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </label>
          <Sr id={`${uid}-s`} en="Separate streams of work" vi="Số luồng việc tách biệt" />
          <div className="sd-group" role="group" aria-labelledby={`${uid}-s`}>
            <span><B en="Separate work streams:" vi="Luồng việc tách biệt:" /></span>
            {[1, 2, 3].map((n) => (
              <button key={n} type="button" className={streams === n ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={streams === n} onClick={() => setStreams(n)}>{n}</button>
            ))}
          </div>
          <div className="sd-group">
            <button type="button" className={added ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={added} onClick={() => setAdded(!added)}>
              <B en={added ? 'Four people added' : 'Add four people'} vi={added ? 'Đã thêm bốn người' : 'Thêm bốn người'} />
            </button>
          </div>
        </div>
      </div>

      <div className="swatmd-chart-wrap">
        <Sr id={`${uid}-g`} en={`${total} dots on a circle, every pair joined by a line: ${communicationPaths(total)} lines.`} vi={`${total} chấm trên một vòng tròn, mỗi cặp nối bằng một đường: ${communicationPaths(total)} đường.`} />
        <svg className="swatmd-chart" viewBox="0 0 520 300" role="img" aria-labelledby={`${uid}-g`}>
          {edges.map(([i, j]) => (
            <line key={`${i}-${j}`} x1={pos[i][0]} y1={pos[i][1]} x2={pos[j][0]} y2={pos[j][1]} className="swatmd-edge" />
          ))}
          {pos.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={7} className={i >= size ? 'swatmd-dot is-new' : 'swatmd-dot'} />
          ))}
          <text x={320} y={110} className="t-strong">{num(communicationPaths(total), 'en')}<tspan data-lang-en> paths</tspan><tspan data-lang-vi> đường liên lạc</tspan></text>
          <text x={320} y={136}><tspan data-lang-en>{`${total} people, n(n-1)/2`}</tspan><tspan data-lang-vi>{`${total} người, n(n-1)/2`}</tspan></text>
          <text x={320} y={170}><tspan data-lang-en>{`sub-teams of about ${SUB_TEAM_SIZE}: ${res.subTeams}`}</tspan><tspan data-lang-vi>{`số team con khoảng ${SUB_TEAM_SIZE} người: ${res.subTeams}`}</tspan></text>
          <text x={320} y={194}><tspan data-lang-en>{`separate work streams: ${streams}`}</tspan><tspan data-lang-vi>{`luồng việc tách biệt: ${streams}`}</tspan></text>
        </svg>
      </div>

      <div className="sd-stats">
        <div className="sd-stat"><b>{res.before}</b><span><B en={`paths with ${size} people`} vi={`đường liên lạc với ${size} người`} /></span></div>
        <div className={added && res.verdict === 'warn' ? 'sd-stat is-bad' : 'sd-stat'}><b>{communicationPaths(size + ADDED)}</b><span><B en={`paths with ${size + ADDED} people`} vi={`đường liên lạc với ${size + ADDED} người`} /></span></div>
      </div>

      <p className={added && res.verdict === 'warn' ? 'swatmd-verdict is-bad' : 'swatmd-verdict'}>
        {!added ? (
          <B en={`Press "Add four people" to see what the offer does to a team of ${size}.`} vi={`Bấm “Thêm bốn người” để xem lời đề nghị đó làm gì với một team ${size} người.`} />
        ) : res.verdict === 'warn' ? (
          <B
            en={`${total} people make ${res.subTeams} sub-teams, but there ${streams === 1 ? 'is 1 stream' : `are ${streams} streams`} of separate work. People wait on the same files, and the project can finish later.`}
            vi={`${total} người thành ${res.subTeams} team con, nhưng chỉ có ${streams} luồng việc tách biệt. Mọi người chờ nhau trên cùng các file, và dự án có thể xong muộn hơn.`}
          />
        ) : (
          <B
            en={`${total} people make ${res.subTeams} sub-team${res.subTeams > 1 ? 's' : ''}, and there is separate work for each. Adding people can help here.`}
            vi={`${total} người thành ${res.subTeams} team con, và mỗi team có việc riêng. Thêm người ở đây có thể giúp được.`}
          />
        )}
      </p>
    </div>
  );
}
