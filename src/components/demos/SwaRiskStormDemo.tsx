import React, { useEffect, useId, useState } from 'react';
import { STORM_AREAS, STORM_RATERS, riskBand, stormRound, type StormMode, type Verdict } from './swa-risk-model';
import { B, Sr, bandClass } from './SwaRiskBits';

// "Alone first or group first" (arch-risk-matrix-and-risk-storming). Five raters score five areas. Alone
// first: every note lands on the wall as written. Group first: in this model the first speaker's number
// becomes everyone's. Logic: swa-risk-model.ts. Deterministic. Controls stay hidden until hydration.

const VERDICT: Record<Verdict, { en: string; vi: string }> = {
  skip: { en: 'Skip: all agree', vi: 'Bỏ qua: ai cũng đồng ý' },
  discuss: { en: 'Discuss', vi: 'Bàn' },
  loneHighFlag: { en: 'Discuss: one high flag', vi: 'Bàn: một người báo mức cao' },
};

export default function SwaRiskStormDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [mode, setMode] = useState<StormMode>('alone');
  const [first, setFirst] = useState(0);

  const alone = stormRound(STORM_AREAS, 'alone');
  const rows = stormRound(STORM_AREAS, mode, first);
  const count = (v: Verdict) => rows.filter((r) => r.verdict === v).length;
  const maxOnWall = Math.max(...rows.flatMap((r) => r.shown));
  const maxAlone = Math.max(...alone.flatMap((r) => r.shown));
  const lost = mode === 'group' && maxOnWall < maxAlone;
  const speaker = STORM_RATERS[first];

  return (
    <div className="swarisk-demo">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={`${uid}-m`} en="Who goes first" vi="Ai đi trước" />
          <div className="sd-group" role="group" aria-labelledby={`${uid}-m`}>
            <button type="button" className={mode === 'alone' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode === 'alone'} onClick={() => setMode('alone')}>
              <B en="Alone first" vi="Chấm riêng trước" />
            </button>
            <button type="button" className={mode === 'group' ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode === 'group'} onClick={() => setMode('group')}>
              <B en="Group first" vi="Bàn chung trước" />
            </button>
          </div>
          {mode === 'group' ? (
            <>
              <Sr id={`${uid}-f`} en="Who speaks first" vi="Ai nói trước" />
              <div className="sd-group" role="group" aria-labelledby={`${uid}-f`}>
                <span><B en="Speaks first:" vi="Nói trước:" /></span>
                {STORM_RATERS.map((p, i) => (
                  <button key={p.id} type="button" className={first === i ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={first === i} onClick={() => setFirst(i)}>{p.en}</button>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>

      <p className="swarisk-hint">
        {mode === 'alone' ? (
          <B en="Each person wrote a number alone. This is the wall before anyone speaks." vi="Mỗi người đã tự ghi một con số. Đây là bức tường trước khi ai kịp nói." />
        ) : (
          <B en={`${speaker.en} speaks first, and say that number becomes everyone's.`} vi={`${speaker.vi} nói trước, và giả sử con số đó trở thành con số của cả nhóm.`} />
        )}
      </p>

      <div className="swarisk-scroll-x">
        <table className="swarisk-table" style={{ minWidth: 520 }}>
          <thead>
            <tr>
              <th><B en="Area" vi="Khu vực" /></th>
              {STORM_RATERS.map((p) => (
                <th key={p.id} className="num">{p.en}</th>
              ))}
              <th><B en="Team verdict" vi="Kết luận của nhóm" /></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id}>
                <td><B en={STORM_AREAS[i].en} vi={STORM_AREAS[i].vi} /></td>
                {r.shown.map((s, k) => (
                  <td key={k} className="num">
                    <span className={`swarisk-band ${bandClass(riskBand(s))}`} style={{ minWidth: 36 }}>{s}</span>
                  </td>
                ))}
                <td className={r.verdict === 'loneHighFlag' ? 'is-flag' : undefined} style={r.verdict === 'loneHighFlag' ? { color: 'var(--red)', fontWeight: 700 } : undefined}>
                  <B en={VERDICT[r.verdict].en} vi={VERDICT[r.verdict].vi} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="sd-stats" style={{ marginTop: 12 }}>
        <div className="sd-stat"><b>{count('skip')}</b><span><B en="areas skipped as agreed" vi="khu vực bỏ qua vì đã đồng ý" /></span></div>
        <div className="sd-stat"><b>{count('discuss')}</b><span><B en="areas to discuss" vi="khu vực cần bàn" /></span></div>
        <div className={count('loneHighFlag') === 0 && lost ? 'sd-stat is-bad' : 'sd-stat'}><b>{count('loneHighFlag')}</b><span><B en="lone high flags kept" vi="cờ mức cao lẻ được giữ lại" /></span></div>
        <div className={lost ? 'sd-stat is-bad' : 'sd-stat'}><b>{maxOnWall}</b><span><B en="highest score on the wall" vi="điểm cao nhất trên tường" /></span></div>
      </div>

      <p className={lost ? 'swarisk-verdict is-bad' : 'swarisk-verdict'}>
        {lost ? (
          <B
            en={`Somebody wrote a ${maxAlone} alone. With ${speaker.en} first, the highest number on the wall is ${maxOnWall}, so nobody ever talks about the live-bid stream.`}
            vi={`Có người đã ghi ${maxAlone} khi chấm riêng. Với ${speaker.vi} nói trước, con số cao nhất trên tường chỉ là ${maxOnWall}, nên không ai bàn tới luồng giá thầu trực tiếp.`}
          />
        ) : mode === 'alone' ? (
          <B
            en={`The ${maxAlone} for the live-bid stream is on the wall, so the team will ask what she has seen. Two areas are skipped, which saves their time.`}
            vi={`Con số ${maxAlone} cho luồng giá thầu trực tiếp nằm trên tường, nên nhóm sẽ hỏi chị ấy đã thấy chuyện gì. Hai khu vực được bỏ qua, tiết kiệm thời gian cho cả nhóm.`}
          />
        ) : (
          <B
            en={`${speaker.en} happened to be the one who rated the stream ${maxOnWall}, so this time the number survives. Pick someone else to go first.`}
            vi={`${speaker.vi} tình cờ là người chấm luồng giá thầu ${maxOnWall}, nên lần này con số đó còn sống. Thử chọn người khác nói trước.`}
          />
        )}
      </p>
    </div>
  );
}
