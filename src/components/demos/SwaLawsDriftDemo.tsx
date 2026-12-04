import React, { useEffect, useId, useState } from 'react';
import {
  FACTORS,
  GG_YEARS,
  REUSE_OPTIONS,
  contextDrift,
  needsReanalysis,
  tallyPluses,
  weightedScores,
} from './swa-laws-model';
import { B, num } from './SwaLawsBits';

// "Same question, new answer" (arch-intersections-and-laws). Going Green recorded "shared library" for the
// assessment rules in year 1. Move the year: the context weights change, the factors that drifted light
// up, and when the weighted winner flips the card asks for a new analysis. The unweighted tally never
// moves. Logic: swa-laws-model.ts. Deterministic. Without JavaScript the reader sees year 1.

type Year = 1 | 2 | 3;
const nameOf = (id: string, lang: 'en' | 'vi') => REUSE_OPTIONS.find((o) => o.id === id)!.name[lang];
const sign = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export default function SwaLawsDriftDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [year, setYear] = useState<Year>(1);
  const [showTally, setShowTally] = useState(false);

  const recorded = GG_YEARS[1];
  const now = GG_YEARS[year];
  const drifted = contextDrift(recorded, now);
  const w = weightedScores(REUSE_OPTIONS, now);
  const tally = tallyPluses(REUSE_OPTIONS);
  const re = needsReanalysis(recorded, now, REUSE_OPTIONS);
  const lab = `${uid}-y`;
  const winEn = w.winners.map((id) => nameOf(id, 'en')).join(' and ');
  const winVi = w.winners.map((id) => nameOf(id, 'vi')).join(' và ');

  return (
    <div className="swalwd">
      <div className="swalwd-card">
        <B
          en={<><b>Recorded in year 1:</b> share the assessment rules between kiosk and website as a <b>shared library</b>. Why: one platform, one team, rules change about once a month, and every call must stay fast.</>}
          vi={<><b>Ghi lại ở năm 1:</b> kiosk và website dùng chung luật định giá qua một <b>thư viện dùng chung</b>. Lý do: một nền tảng, một team, luật đổi khoảng mỗi tháng một lần, và mọi lời gọi phải nhanh.</>}
        />
      </div>
      <div hidden={!mounted}>
        <div className="sd-controls">
          <label className="swalwd-slider">
            <span id={lab}><B en={`Today: year ${year}`} vi={`Hôm nay: năm ${year}`} /></span>
            <input type="range" min={1} max={3} step={1} value={year} aria-labelledby={lab} onChange={(e) => setYear(Number(e.target.value) as Year)} />
          </label>
          <div className="sd-group">
            <button type="button" className={showTally ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={showTally} onClick={() => setShowTally(!showTally)}>
              <B en="Show the unweighted tally" vi="Hiện bảng đếm không trọng số" />
            </button>
          </div>
        </div>
      </div>
      <div className="swalwd-table-wrap">
        <table className="swalwd-table">
          <thead>
            <tr>
              <th><B en="Factor" vi="Yếu tố" /></th>
              <th><B en="Weight, year 1" vi="Trọng số, năm 1" /></th>
              <th><B en={`Weight, year ${year}`} vi={`Trọng số, năm ${year}`} /></th>
              <th><B en="Library" vi="Thư viện" /></th>
              <th><B en="Service" vi="Service" /></th>
            </tr>
          </thead>
          <tbody>
            {FACTORS.map((f) => (
              <tr key={f.id} className={drifted.includes(f.id) ? 'is-bad' : ''}>
                <td><B en={f.name.en} vi={f.name.vi} /></td>
                <td>{recorded[f.id]}</td>
                <td>{now[f.id]}</td>
                <td>{sign(REUSE_OPTIONS[0].scores[f.id])}</td>
                <td>{sign(REUSE_OPTIONS[1].scores[f.id])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="sd-stats">
        <div className="sd-stat"><b>{num(w.totals.library, 'en')}</b><span><B en="library, weighted" vi="thư viện, có trọng số" /></span></div>
        <div className="sd-stat"><b>{num(w.totals.service, 'en')}</b><span><B en="service, weighted" vi="service, có trọng số" /></span></div>
        <div className={drifted.length ? 'sd-stat is-bad' : 'sd-stat'}><b>{drifted.length}</b><span><B en="factors that drifted (red rows)" vi="yếu tố đã trôi (dòng đỏ)" /></span></div>
        {showTally && (
          <div className="sd-stat"><b>{tally.totals.library} : {tally.totals.service}</b><span><B en="pluses, library : service" vi="số dấu cộng, thư viện : service" /></span></div>
        )}
      </div>
      <p className={re.needed ? 'swalwd-verdict is-bad' : 'swalwd-verdict'}>
        {re.flipped ? (
          <B
            en={`Re-run the analysis: with today's weights ${winEn} wins. Nothing in the year-1 record was wrong; the weights moved.`}
            vi={`Phân tích lại đi: với trọng số hôm nay, ${winVi} thắng. Bản ghi năm 1 không sai chỗ nào; chỉ là trọng số đã dịch chuyển.`}
          />
        ) : re.needed ? (
          <B en="A factor that weighed most in year 1 has moved. Re-run the analysis before the next change." vi="Một yếu tố nặng nhất ở năm 1 đã dịch chuyển. Phân tích lại trước lần thay đổi tới." />
        ) : drifted.length ? (
          <B en={`Some factors drifted, but the decision still holds: ${winEn} wins. Keep an eye on the red rows.`} vi={`Vài yếu tố đã trôi, nhưng quyết định vẫn đứng: ${winVi} thắng. Để mắt tới các dòng đỏ.`} />
        ) : (
          <B en={`The context is the one the record describes: ${winEn} wins.`} vi={`Bối cảnh đúng như bản ghi mô tả: ${winVi} thắng.`} />
        )}
        {showTally && (
          <>
            {' '}
            <B
              en={`The unweighted tally says library ${tally.totals.library} to ${tally.totals.service} in every year, so it never notices.`}
              vi={`Bảng đếm không trọng số luôn ra thư viện ${tally.totals.library} so với ${tally.totals.service} ở mọi năm, nên nó không bao giờ nhận ra.`}
            />
          </>
        )}
      </p>
    </div>
  );
}
