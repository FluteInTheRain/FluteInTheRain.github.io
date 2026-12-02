import React, { useEffect, useId, useState } from 'react';
import {
  ASSESSMENT_COLS,
  ASSESSMENT_ROWS,
  PREVIOUS_GRID,
  START_GRID,
  assessmentTotals,
  filterHigh,
  nextScore,
  riskBand,
  trend,
  type Grid,
  type Trend,
} from './swa-risk-model';
import { B, Sr, bandClass } from './SwaRiskBits';

// "Read the assessment" (arch-risk-matrix-and-risk-storming). Rows are qualities, columns are domains; click
// a cell to change its score, show only the high cells, show the direction since the last review. Logic:
// swa-risk-model.ts. Deterministic. Controls stay hidden until hydration; the first frame is the full grid.

const ARROW: Record<Trend, { glyph: string; en: string; vi: string }> = {
  worse: { glyph: '▲', en: 'worse', vi: 'xấu đi' },
  better: { glyph: '▼', en: 'better', vi: 'tốt lên' },
  steady: { glyph: '●', en: 'steady', vi: 'giữ nguyên' },
  none: { glyph: '–', en: 'no data', vi: 'chưa có số' },
};

const argmax = (xs: number[]) => xs.indexOf(Math.max(...xs));

export default function SwaRiskAssessmentDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [grid, setGrid] = useState<Grid>(START_GRID);
  const [onlyHigh, setOnlyHigh] = useState(false);
  const [showDir, setShowDir] = useState(false);

  const totals = assessmentTotals(grid);
  const shown = onlyHigh ? filterHigh(grid) : grid;
  const hotCol = argmax(totals.cols);
  const hotRow = argmax(totals.rows);
  const highCells = filterHigh(grid).flat().filter((c) => c !== null).length;
  const worse = grid.flat().filter((c, i) => trend(PREVIOUS_GRID[Math.floor(i / 3)][i % 3], c) === 'worse').length;

  const click = (r: number, c: number) => setGrid(grid.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? nextScore(v) : v)) : row)));

  return (
    <div className="swarisk-demo">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <div className="sd-group">
            <button type="button" className={onlyHigh ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={onlyHigh} onClick={() => setOnlyHigh(!onlyHigh)}>
              <B en="Show only 6 and above" vi="Chỉ hiện từ 6 trở lên" />
            </button>
            <button type="button" className={showDir ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={showDir} onClick={() => setShowDir(!showDir)}>
              <B en="Show direction since last review" vi="Hiện hướng so với lần chấm trước" />
            </button>
            <button type="button" className="sd-btn" onClick={() => setGrid(START_GRID)}>
              <B en="Reset scores" vi="Đặt lại điểm" />
            </button>
          </div>
        </div>
      </div>

      <p className="swarisk-hint">
        <B en="Click a cell to change its score (1, 2, 3, 4, 6, 9). Totals count every cell, even when low ones are hidden." vi="Bấm vào ô để đổi điểm (1, 2, 3, 4, 6, 9). Tổng luôn tính mọi ô, kể cả khi ẩn các ô thấp." />
      </p>

      <div className="swarisk-scroll-x">
        <div className="swarisk-grid" style={{ gridTemplateColumns: 'minmax(96px, auto) repeat(3, minmax(88px, 1fr)) minmax(56px, auto)', minWidth: 460 }}>
          <span />
          {ASSESSMENT_COLS.map((c) => (
            <span key={c.id} className="swarisk-head"><B en={c.en} vi={c.vi} /></span>
          ))}
          <span className="swarisk-head"><B en="Row total" vi="Tổng hàng" /></span>
          {ASSESSMENT_ROWS.map((row, r) => (
            <React.Fragment key={row.id}>
              <span className="swarisk-rowhead" id={`${uid}-r${r}`}><B en={row.en} vi={row.vi} /></span>
              {ASSESSMENT_COLS.map((col, c) => {
                const v = grid[r][c];
                const visible = shown[r][c] !== null;
                const t = trend(PREVIOUS_GRID[r][c], v);
                const cls = `swarisk-cell ${visible ? bandClass(riskBand(v)) : 'is-hidden'}`;
                const inner = (
                  <>
                    <b>{visible ? v : '·'}</b>
                    {showDir && mounted && visible ? <span><B en={`${ARROW[t].glyph} ${ARROW[t].en}`} vi={`${ARROW[t].glyph} ${ARROW[t].vi}`} /></span> : null}
                  </>
                );
                return mounted ? (
                  <button key={col.id} type="button" className={cls} aria-labelledby={`${uid}-r${r} ${uid}-c${c}`} onClick={() => click(r, c)}>
                    {inner}
                  </button>
                ) : (
                  <div key={col.id} className={cls}>{inner}</div>
                );
              })}
              <span className={r === hotRow ? 'swarisk-total is-top' : 'swarisk-total'}>{totals.rows[r]}</span>
            </React.Fragment>
          ))}
          <span className="swarisk-rowhead"><B en="Column total" vi="Tổng cột" /></span>
          {totals.cols.map((t, c) => (
            <span key={c} className={c === hotCol ? 'swarisk-total is-top' : 'swarisk-total'}>{t}</span>
          ))}
          <span />
        </div>
      </div>
      {ASSESSMENT_COLS.map((c, i) => (
        <Sr key={c.id} id={`${uid}-c${i}`} en={c.en} vi={c.vi} />
      ))}

      <div className="sd-stats">
        <div className="sd-stat is-bad"><b>{totals.cols[hotCol]}</b><span><B en="total of the hottest column" vi="tổng của cột nóng nhất" /></span></div>
        <div className="sd-stat"><b>{highCells}</b><span><B en="cells at 6 or more" vi="ô từ 6 điểm trở lên" /></span></div>
        <div className="sd-stat"><b>{worse}</b><span><B en="cells worse than last review" vi="ô xấu hơn lần trước" /></span></div>
      </div>
      <p className="swarisk-verdict is-bad">
        <B
          en={`Risk piles up in ${ASSESSMENT_COLS[hotCol].en.toLowerCase()} (column total ${totals.cols[hotCol]}) and in ${ASSESSMENT_ROWS[hotRow].en.toLowerCase()} (row total ${totals.rows[hotRow]}). The biggest single cell is ${totals.max}.`}
          vi={`Rủi ro dồn về ${ASSESSMENT_COLS[hotCol].vi.toLowerCase()} (tổng cột ${totals.cols[hotCol]}) và hàng ${ASSESSMENT_ROWS[hotRow].vi.toLowerCase()} (tổng hàng ${totals.rows[hotRow]}). Ô lớn nhất đơn lẻ là ${totals.max}.`}
        />
      </p>
    </div>
  );
}
