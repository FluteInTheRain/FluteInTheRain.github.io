import React, { useEffect, useId, useState } from 'react';
import { KATAS, KATA_NAME, LOOP_STEPS, compare, postUrl, walk, type Cell, type KataId } from './swa-summary-model';
import { B, Sr } from './SwaChoosingBits';

// "Walk a kata" (arch-summary). Pick a kata and a step of the loop; the demo shows that kata's decision, one
// sentence of why, and a link to the post that owns it. "Compare" puts the three katas side by side for the
// same step. All text comes from swa-summary-model.ts (tested). Controls stay hidden until hydration, so
// without JavaScript the reader sees step 1 of the preset kata.

function CellCard({ cell, title }: { cell: Cell; title?: boolean }) {
  return (
    <div className="swasd-card">
      {title && <h4><B en={KATA_NAME[cell.kata].en} vi={KATA_NAME[cell.kata].vi} /></h4>}
      <p className="d"><B en={cell.decision.en} vi={cell.decision.vi} /></p>
      <p className="w"><B en={cell.why.en} vi={cell.why.vi} /></p>
      <a href={postUrl(cell.post)}><B en={`Reread post ${cell.post}`} vi={`Đọc lại bài ${cell.post}`} /></a>
    </div>
  );
}

export default function SwaSummaryKataWalkDemo({ kata = 'sandwiches' }: { kata?: KataId }) {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [k, setK] = useState<KataId>(kata);
  const [n, setN] = useState(1);
  const [cmp, setCmp] = useState(false);
  const s = LOOP_STEPS[n - 1];
  const ids = { kt: `${uid}-kt`, st: `${uid}-st`, out: `${uid}-out` };

  return (
    <div className="swasd">
      <div hidden={!mounted}>
        <Sr id={ids.kt} en="Which kata" vi="Kata nào" />
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-labelledby={ids.kt}>
            {KATAS.map((x) => (
              <button key={x} type="button" className={!cmp && k === x ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={!cmp && k === x} onClick={() => { setK(x); setCmp(false); }}>
                <B en={KATA_NAME[x].en} vi={KATA_NAME[x].vi} />
              </button>
            ))}
            <button type="button" className={cmp ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={cmp} onClick={() => setCmp(!cmp)}>
              <B en="Compare all three" vi="So sánh cả ba" />
            </button>
          </div>
        </div>
        <label className="swasd-slider">
          <span id={ids.st}><B en={`Step ${n} of 9`} vi={`Bước ${n} trên 9`} /></span>
          <input type="range" min={1} max={9} step={1} value={n} aria-labelledby={ids.st} onChange={(e) => setN(Number(e.target.value))} />
        </label>
      </div>
      <p className="swasd-hint" id={ids.out}>
        <B en={`Step ${n}: ${s.name.en}.`} vi={`Bước ${n}: ${s.name.vi}.`} />
      </p>
      <div className="swasd-cards" aria-live="polite" aria-labelledby={ids.out}>
        {cmp ? compare(n).map((c) => <CellCard key={c.kata} cell={c} title />) : <CellCard cell={walk(k, n)} title />}
      </div>
    </div>
  );
}
