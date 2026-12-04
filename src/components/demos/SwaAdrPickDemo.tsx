import React, { useEffect, useId, useState } from 'react';
import { AREAS, SAMPLE_DECISIONS, compareAreas, isArchitectural, type Area, type Areas } from './swa-adr-model';
import { B, Sr } from './SwaAdrBits';

// "Does this decision need a record?" (arch-decisions-and-adrs). The reader picks one of eight decisions
// on the auction team and ticks which of the five areas it touches. Logic: swa-adr-model.ts. Deterministic.
// Controls stay hidden until hydration, so without JavaScript the reader sees a worked example (the queues,
// ticked the way we read them) and no dead controls.

const AREA_TEXT: Record<Area, { en: string; vi: string }> = {
  structure: { en: 'Structure: the parts, or how they are split', vi: 'Cấu trúc: các phần, hoặc cách chia chúng' },
  characteristics: { en: 'A quality: speed, safety, scale or similar', vi: 'Một chất lượng: tốc độ, an toàn, quy mô hoặc tương tự' },
  dependencies: { en: 'Dependencies: who relies on whom', vi: 'Phụ thuộc: bên nào dựa vào bên nào' },
  interfaces: { en: 'Interfaces: how parts talk to each other', vi: 'Giao tiếp: các phần nói chuyện với nhau thế nào' },
  construction: { en: 'Construction: tools, process, how code is built', vi: 'Cách xây: công cụ, quy trình, cách viết code' },
};
const AREA_SHORT: Record<Area, { en: string; vi: string }> = {
  structure: { en: 'structure', vi: 'cấu trúc' },
  characteristics: { en: 'a quality', vi: 'một chất lượng' },
  dependencies: { en: 'dependencies', vi: 'phụ thuộc' },
  interfaces: { en: 'interfaces', vi: 'giao tiếp' },
  construction: { en: 'construction', vi: 'cách xây' },
};
const list = (items: Area[], lang: 'en' | 'vi') => items.map((a) => AREA_SHORT[a][lang]).join(', ');

export default function SwaAdrPickDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [id, setId] = useState('fifo');
  const decision = SAMPLE_DECISIONS.find((d) => d.id === id)!;
  const [ticked, setTicked] = useState<Areas>(decision.areas);

  const pick = (next: string) => {
    setId(next);
    setTicked({ structure: false, characteristics: false, dependencies: false, interfaces: false, construction: false });
  };
  const verdict = isArchitectural(ticked);
  const diff = compareAreas(ticked, decision.areas);
  const same = diff.missed.length === 0 && diff.extra.length === 0;
  const ours = AREAS.filter((a) => decision.areas[a]);
  const lab = { pick: `${uid}-p`, areas: `${uid}-a` };

  return (
    <div className="swaad">
      <div hidden={!mounted}>
        <label className="swaad-field">
          <span id={lab.pick}><B en="A decision on the auction team" vi="Một quyết định của nhóm đấu giá" /></span>
          <select value={id} aria-labelledby={lab.pick} onChange={(e) => pick(e.target.value)}>
            {SAMPLE_DECISIONS.map((d) => (
              <option key={d.id} value={d.id}>{d.en}</option>
            ))}
          </select>
        </label>
        <Sr id={lab.areas} en="Which of the five areas does it touch" vi="Nó chạm tới những vùng nào trong năm vùng" />
        <ul className="swaad-checks" aria-labelledby={lab.areas}>
          {AREAS.map((a) => (
            <li key={a}>
              <label>
                <input type="checkbox" checked={ticked[a]} onChange={(e) => setTicked({ ...ticked, [a]: e.target.checked })} />
                <span><B en={AREA_TEXT[a].en} vi={AREA_TEXT[a].vi} /></span>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <p className="swaad-hint">
        <B en={`Decision: ${decision.en}.`} vi={`Quyết định: ${decision.vi}.`} />
      </p>
      <p className="swaad-verdict">
        {verdict ? (
          <B en="At least one area is ticked: this decision is worth a record." vi="Có ít nhất một vùng được đánh dấu: quyết định này đáng ghi thành bản ghi." />
        ) : (
          <B en="Nothing is ticked: just do it, no record needed." vi="Chưa đánh dấu vùng nào: cứ làm, không cần bản ghi." />
        )}
      </p>
      <p className="swaad-hint">
        {same ? (
          <B
            en={ours.length ? `Same as our reading: ${list(ours, 'en')}.` : 'Same as our reading: it touches none of the five.'}
            vi={ours.length ? `Giống cách đọc của mình: ${list(ours, 'vi')}.` : 'Giống cách đọc của mình: nó không chạm tới vùng nào trong năm vùng.'}
          />
        ) : (
          <B
            en={`We read it differently.${diff.missed.length ? ` We also tick: ${list(diff.missed, 'en')}.` : ''}${diff.extra.length ? ` We do not tick: ${list(diff.extra, 'en')}.` : ''}`}
            vi={`Mình đọc khác một chút.${diff.missed.length ? ` Mình còn đánh dấu: ${list(diff.missed, 'vi')}.` : ''}${diff.extra.length ? ` Mình không đánh dấu: ${list(diff.extra, 'vi')}.` : ''}`}
          />
        )}
      </p>
    </div>
  );
}
