import React, { useEffect, useId, useState } from 'react';
import { GOING_GREEN_SPLIT, ninesToPercent, splitCost, type Part } from './swa-team-model';
import { B, Sr, num } from './SwaTeamBits';

// "Hear the priority in the words" (arch-teams-negotiation-leadership). Four Going Green parts, each with a
// nines level and an "opening hours only" switch. Shows the downtime each may have per day and a relative
// effort (the post's own scale: x10 per extra nine) next to five nines everywhere. Logic: swa-team-model.ts.
// Starts on the owner's demand (five nines everywhere). Controls stay hidden until hydration.

type L = { en: string; vi: string };
const NAME: Record<string, L> = {
  quote: { en: 'Quote at the kiosk', vi: 'Quote ở kiosk' },
  pay: { en: 'Pay', vi: 'Pay' },
  assess: { en: 'Assess', vi: 'Assess' },
  report: { en: 'Report', vi: 'Report' },
};
const ALL_FIVE: Part[] = GOING_GREEN_SPLIT.map((p) => ({ ...p, nines: 5, openingHoursOnly: false }));

function dur(sec: number, lang: 'en' | 'vi'): string {
  if (sec >= 60) return `${num(sec / 60, lang, 1)} min`;
  if (sec >= 10) return `${num(sec, lang, 0)} s`;
  return `${num(sec, lang, sec >= 1 ? 1 : 2)} s`;
}

export default function SwaTeamNinesDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [parts, setParts] = useState<Part[]>(ALL_FIVE);
  const res = splitCost(parts);
  const set = (i: number, patch: Partial<Part>) => setParts(parts.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const isSplit = parts.every((p, i) => p.nines === GOING_GREEN_SPLIT[i].nines && p.openingHoursOnly === GOING_GREEN_SPLIT[i].openingHoursOnly);
  const isAllFive = parts.every((p) => p.nines === 5 && !p.openingHoursOnly);
  const share = Math.round((res.total / res.allAtFive) * 100);

  return (
    <div className="swatmd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={`${uid}-p`} en="Starting point" vi="Điểm xuất phát" />
          <div className="sd-group" role="group" aria-labelledby={`${uid}-p`}>
            <button type="button" className={isAllFive ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={isAllFive} onClick={() => setParts(ALL_FIVE)}>
              <B en="Five nines everywhere" vi="Năm số 9 cho mọi phần" />
            </button>
            <button type="button" className={isSplit ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={isSplit} onClick={() => setParts(GOING_GREEN_SPLIT)}>
              <B en="Split by part" vi="Chia theo từng phần" />
            </button>
          </div>
        </div>
      </div>

      <div className="swatmd-table-wrap">
        <table className="swatmd-table">
          <thead>
            <tr>
              <th><B en="Part" vi="Phần" /></th>
              <th><B en="Target" vi="Mục tiêu" /></th>
              <th><B en="Counted over" vi="Tính trong" /></th>
              <th><B en="Downtime allowed a day" vi="Được ngừng mỗi ngày" /></th>
              <th><B en="Effort" vi="Công sức" /></th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p, i) => (
              <tr key={p.id}>
                <td><B en={NAME[p.id].en} vi={NAME[p.id].vi} /></td>
                <td>
                  <span hidden={mounted}>{ninesToPercent(p.nines)}%</span>
                  <Sr id={`${uid}-t${i}`} en={`${NAME[p.id].en} target`} vi={`Mục tiêu của ${NAME[p.id].vi}`} />
                  <span hidden={!mounted} className="sd-group" role="group" aria-labelledby={`${uid}-t${i}`}>
                    {[2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" className={p.nines === n ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={p.nines === n} onClick={() => set(i, { nines: n })}>
                        {ninesToPercent(n)}
                      </button>
                    ))}
                  </span>
                </td>
                <td>
                  <span hidden={mounted}><B en={p.openingHoursOnly ? '12 opening hours' : '24 hours'} vi={p.openingHoursOnly ? '12 giờ mở cửa' : '24 giờ'} /></span>
                  <button hidden={!mounted} type="button" className={p.openingHoursOnly ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={p.openingHoursOnly} onClick={() => set(i, { openingHoursOnly: !p.openingHoursOnly })}>
                    <B en={p.openingHoursOnly ? '12 opening hours' : '24 hours'} vi={p.openingHoursOnly ? '12 giờ mở cửa' : '24 giờ'} />
                  </button>
                </td>
                <td><B en={dur(res.perPart[i].downtimeSec, 'en')} vi={dur(res.perPart[i].downtimeSec, 'vi')} /></td>
                <td>{num(res.perPart[i].effort, 'en')}</td>
              </tr>
            ))}
            <tr className="is-total">
              <td colSpan={4}><B en="Total effort of this plan" vi="Tổng công sức của phương án này" /></td>
              <td>{num(res.total, 'en')}</td>
            </tr>
            <tr>
              <td colSpan={4}><B en="Five nines everywhere" vi="Năm số 9 cho mọi phần" /></td>
              <td>{num(res.allAtFive, 'en')}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className={share >= 50 ? 'swatmd-verdict is-bad' : 'swatmd-verdict'}>
        <B
          en={`This plan costs ${share}% of five nines everywhere. Effort is the post's own scale: 1 for 99%, ten times more for each extra nine. A part counted over opening hours can stop at night for maintenance.`}
          vi={`Phương án này tốn ${share}% so với năm số 9 cho mọi phần. Công sức là thang riêng của bài: 99% là 1, mỗi số 9 thêm vào tốn gấp mười. Phần nào chỉ tính trong giờ mở cửa thì được dừng ban đêm để bảo trì.`}
        />
      </p>
    </div>
  );
}
