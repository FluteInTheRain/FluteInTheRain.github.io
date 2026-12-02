import React, { useEffect, useId, useState } from 'react';
import { MATRIX_RISKS, rankRisks, type MatrixRisk } from './swa-risk-model';
import { B, Sr, BAND_NAME, bandClass } from './SwaRiskBits';

// "Rate five risks" (arch-risk-matrix-and-risk-storming). Impact 1 to 3, likelihood 1 to 3 or "not sure"
// (counts as 3), score = product, ranked list underneath. Logic: swa-risk-model.ts. Deterministic. The
// controls stay hidden until hydration, so without JavaScript the reader sees the ranked starting list.

type Likelihood = MatrixRisk['likelihood'];

export default function SwaRiskMatrixDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [risks, setRisks] = useState<MatrixRisk[]>(MATRIX_RISKS);

  const set = (id: string, patch: Partial<MatrixRisk>) => setRisks(risks.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const ranked = rankRisks(risks);
  const highs = ranked.filter((r) => r.band === 'high').length;
  const guessed = ranked.filter((r) => r.likelihood === 'unknown').length;
  const top = ranked[0];

  return (
    <div className="swarisk-demo">
      <p className="swarisk-hint">
        <B en="Impact: how bad if it happens (1 low, 2 medium, 3 high). Likelihood: how likely (same scale). Not sure counts as 3." vi="Tác động: nếu xảy ra thì tệ đến đâu (1 thấp, 2 vừa, 3 cao). Khả năng xảy ra: dùng cùng thang. Chưa rõ thì tính là 3." />
      </p>
      <div className="swarisk-scroll-x">
        <table className="swarisk-table">
          <thead>
            <tr>
              <th><B en="Risk" vi="Rủi ro" /></th>
              <th><B en="Impact" vi="Tác động" /></th>
              <th><B en="Likelihood" vi="Khả năng" /></th>
              <th className="num"><B en="Score" vi="Điểm" /></th>
              <th><B en="Band" vi="Mức" /></th>
              <th className="num"><B en="Rank" vi="Hạng" /></th>
            </tr>
          </thead>
          <tbody>
            {risks.map((r) => {
              const s = ranked.find((x) => x.id === r.id)!;
              const rank = ranked.indexOf(s) + 1;
              const nameId = `${uid}-n-${r.id}`;
              return (
                <tr key={r.id}>
                  <td id={nameId}><B en={r.en} vi={r.vi} /></td>
                  <td>
                    {mounted ? (
                      <div className="sd-group" role="group" aria-labelledby={nameId}>
                        <Sr id={`${uid}-i-${r.id}`} en="Impact" vi="Tác động" />
                        {[1, 2, 3].map((n) => (
                          <button key={n} type="button" className={r.impact === n ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={r.impact === n} aria-describedby={`${uid}-i-${r.id}`} onClick={() => set(r.id, { impact: n })}>{n}</button>
                        ))}
                      </div>
                    ) : (
                      <b>{r.impact}</b>
                    )}
                  </td>
                  <td>
                    {mounted ? (
                      <div className="sd-group" role="group" aria-labelledby={nameId}>
                        <Sr id={`${uid}-l-${r.id}`} en="Likelihood" vi="Khả năng xảy ra" />
                        {([1, 2, 3, 'unknown'] as Likelihood[]).map((n) => (
                          <button key={String(n)} type="button" className={r.likelihood === n ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={r.likelihood === n} aria-describedby={`${uid}-l-${r.id}`} onClick={() => set(r.id, { likelihood: n })}>
                            {n === 'unknown' ? <B en="Not sure" vi="Chưa rõ" /> : n}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <b>{r.likelihood === 'unknown' ? <B en="Not sure" vi="Chưa rõ" /> : r.likelihood}</b>
                    )}
                  </td>
                  <td className="num"><b>{s.score}</b></td>
                  <td><span className={`swarisk-band ${bandClass(s.band)}`}><B en={BAND_NAME[s.band].en} vi={BAND_NAME[s.band].vi} /></span></td>
                  <td className="num">{rank}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="sd-stats" style={{ marginTop: 12 }}>
        <div className={highs > 0 ? 'sd-stat is-bad' : 'sd-stat'}><b>{highs}</b><span><B en="risks in the high band" vi="rủi ro ở mức cao" /></span></div>
        <div className="sd-stat"><b>{top.score}</b><span><B en="highest score" vi="điểm cao nhất" /></span></div>
        <div className="sd-stat"><b>{guessed}</b><span><B en="likelihoods counted as 3" vi="khả năng tính là 3" /></span></div>
      </div>

      <p className={top.band === 'high' ? 'swarisk-verdict is-bad' : 'swarisk-verdict'}>
        <B
          en={`Fix first: ${top.en.toLowerCase()} (${top.impact} x ${top.likelihoodUsed} = ${top.score}).${top.likelihood === 'unknown' ? ' Its likelihood is a guess, so find out before spending money.' : ''}`}
          vi={`Sửa trước: ${top.vi.charAt(0).toLowerCase()}${top.vi.slice(1)} (${top.impact} x ${top.likelihoodUsed} = ${top.score}).${top.likelihood === 'unknown' ? ' Khả năng của nó mới là phỏng đoán, nên tìm hiểu trước khi bỏ tiền.' : ''}`}
        />
      </p>
    </div>
  );
}
