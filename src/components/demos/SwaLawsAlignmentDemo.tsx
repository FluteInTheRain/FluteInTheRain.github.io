import React, { useEffect, useState } from 'react';
import {
  FINDINGS,
  INTERSECTIONS,
  KATAS,
  QUALITY_NAMES,
  allAligned,
  auditKata,
  type IntersectionId,
  type KataId,
  type Marks,
} from './swa-laws-model';
import { B } from './SwaLawsBits';

// "Walk a design past each intersection" (arch-intersections-and-laws). Pick a kata; each of the eight
// intersections shows its question and one finding for that kata; mark it aligned or not, and the demo
// lists the promised qualities now at risk. Logic: swa-laws-model.ts. Deterministic. Controls stay hidden
// until hydration; without JavaScript the reader sees Going, Going, Gone with code and servers marked off.

const START: Marks = { ...allAligned(), implementation: false, infrastructure: false };

export default function SwaLawsAlignmentDemo() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [kata, setKata] = useState<KataId>('ggg');
  const [marks, setMarks] = useState<Marks>(START);

  const risks = auditKata(kata, marks);
  const style = KATAS.find((k) => k.id === kata)!.style;
  const flip = (id: IntersectionId) => setMarks({ ...marks, [id]: !marks[id] });
  const pick = (id: KataId) => { setKata(id); setMarks(START); };
  const causes = (q: string) => INTERSECTIONS.filter((i) => !marks[i.id] && FINDINGS[kata][i.id].risks.includes(q as never));

  return (
    <div className="swalwd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <div className="sd-group">
            {KATAS.map((k) => (
              <button key={k.id} type="button" className={kata === k.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={kata === k.id} onClick={() => pick(k.id)}>
                {k.name}
              </button>
            ))}
            <button type="button" className="sd-btn" onClick={() => setMarks(allAligned())}>
              <B en="Mark all aligned" vi="Đánh dấu tất cả khớp" />
            </button>
          </div>
        </div>
      </div>
      <p className="swalwd-hint">
        <B en={`Style picked: ${style.en}. Press a row to mark it aligned or not aligned.`} vi={`Style đã chọn: ${style.vi}. Bấm vào một dòng để đánh dấu khớp hoặc lệch.`} />
      </p>
      <ul className="swalwd-list">
        {INTERSECTIONS.map((i) => {
          const off = !marks[i.id];
          const f = FINDINGS[kata][i.id];
          return (
            <li key={i.id} className={off ? 'is-bad' : ''}>
              <div className="row">
                <b><B en={i.name.en} vi={i.name.vi} /></b>
                {mounted ? (
                  <button type="button" className={off ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={off} onClick={() => flip(i.id)}>
                    {off ? <B en="Not aligned" vi="Lệch" /> : <B en="Aligned" vi="Khớp" />}
                  </button>
                ) : (
                  <span className="st">{off ? <B en="Not aligned" vi="Lệch" /> : <B en="Aligned" vi="Khớp" />}</span>
                )}
              </div>
              <span className="q"><B en={i.question.en} vi={i.question.vi} /></span>
              <span className="f"><B en={f.text.en} vi={f.text.vi} /></span>
            </li>
          );
        })}
      </ul>
      <div className="sd-stats">
        <div className={risks.length ? 'sd-stat is-bad' : 'sd-stat'}><b>{INTERSECTIONS.filter((i) => !marks[i.id]).length}</b><span><B en="intersections not aligned" vi="giao điểm bị lệch" /></span></div>
        <div className={risks.length ? 'sd-stat is-bad' : 'sd-stat'}><b>{risks.length}</b><span><B en="promised qualities at risk" vi="chất lượng đã hứa đang gặp rủi ro" /></span></div>
      </div>
      <div className={risks.length ? 'swalwd-verdict is-bad' : 'swalwd-verdict'}>
        {risks.length === 0 ? (
          <B en="Nothing marked off: the style gets the chance to deliver what it was picked for." vi="Không có gì bị lệch: style có cơ hội cho đúng thứ nó được chọn vì nó." />
        ) : (
          risks.map((q) => (
            <div key={q}>
              <b><B en={QUALITY_NAMES[q].en} vi={QUALITY_NAMES[q].vi} /></b>
              {': '}
              <B en={causes(q).map((c) => c.name.en.toLowerCase()).join(', ')} vi={causes(q).map((c) => c.name.vi.toLowerCase()).join(', ')} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
