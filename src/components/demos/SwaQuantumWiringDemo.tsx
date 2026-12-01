import React, { useId, useState } from 'react';
import {
  PARTS,
  LINKS,
  PRESETS,
  quanta,
  conflictsIn,
  crossingSyncLinks,
  type LinkId,
  type LinkKind,
  type PartId,
} from './swa-quantum-model';

// "Draw the wires, count the quanta" (arch-quantum-scope). The reader switches Going Green's
// links on and off; parts joined by a shared database or a shared library fall into one quantum
// (static coupling), sync calls and queues do not merge but a sync call across two quanta is
// flagged. Each quantum lists the needs it now has to meet and the ones that pull against each
// other. Deterministic first render (the "one database" preset). Logic: swa-quantum-model.ts.

type PresetKey = keyof typeof PRESETS;
const PRESET_LABELS: { key: PresetKey; en: string; vi: string }[] = [
  { key: 'oneDb', en: 'Everything on one database', vi: 'Tất cả chung một database' },
  { key: 'threeClusters', en: 'The three clusters', vi: 'Ba cụm nhu cầu' },
  { key: 'internalShared', en: 'Internal database shared', vi: 'Database nội bộ dùng chung' },
];

const KIND_LABEL: Record<LinkKind, { en: string; vi: string }> = {
  db: { en: 'shared database', vi: 'database chung' },
  lib: { en: 'shared library', vi: 'thư viện chung' },
  sync: { en: 'waits for an answer', vi: 'gọi và chờ' },
  queue: { en: 'queue', vi: 'hàng đợi' },
};

const NEED_LABEL = {
  scale: { en: 'scale for Saturday crowds', vi: 'chịu được đám đông cuối tuần' },
  deploy: { en: 'deploy several times a week', vi: 'deploy vài lần mỗi tuần' },
  audit: { en: 'every change audited', vi: 'mọi thay đổi đều được kiểm toán' },
} as const;

const CONFLICT_LABEL = {
  'deploy-vs-audit': {
    en: 'Frequent deploys now need the auditors: a new phone model waits for sign-off.',
    vi: 'Muốn deploy thường xuyên giờ phải qua kiểm toán: thêm một mẫu điện thoại mới cũng phải chờ duyệt.',
  },
  'scale-mismatch': {
    en: 'Crowd-level scale for everyone: you pay to scale parts only staff use.',
    vi: 'Phần nào cũng phải scale theo đám đông: bạn trả tiền scale cho cả những phần chỉ nhân viên dùng.',
  },
} as const;

const partName = (id: PartId) => PARTS.find((p) => p.id === id)!;
const sameSet = (a: Set<LinkId>, b: LinkId[]) => a.size === b.length && b.every((x) => a.has(x));

export default function SwaQuantumWiringDemo() {
  const baseId = useId();
  const [onLinks, setOnLinks] = useState<Set<LinkId>>(() => new Set(PRESETS.oneDb));

  const groups = quanta(onLinks);
  const crossing = crossingSyncLinks(onLinks);
  const conflictCount = groups.reduce((n, g) => n + conflictsIn(g).length, 0);

  const toggle = (id: LinkId) =>
    setOnLinks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="swaqw">
      <div className="sd-controls">
        <div className="sd-group" role="group" aria-label="Start from a preset">
          <span>
            <span data-lang-en>Start from</span>
            <span data-lang-vi>Bắt đầu từ</span>
          </span>
          {PRESET_LABELS.map((p) => {
            const active = sameSet(onLinks, PRESETS[p.key]);
            return (
              <button key={p.key} type="button" className={active ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={active} onClick={() => setOnLinks(new Set(PRESETS[p.key]))}>
                <span data-lang-en>{p.en}</span>
                <span data-lang-vi>{p.vi}</span>
              </button>
            );
          })}
        </div>
      </div>

      <fieldset className="swaqw-links">
        <legend>
          <span data-lang-en>Links between the parts (tick to switch on)</span>
          <span data-lang-vi>Các mối nối giữa các phần (tick để bật)</span>
        </legend>
        {LINKS.map((l) => {
          const id = `${baseId}-${l.id}`;
          return (
            <div key={l.id} className="swaqw-link">
              <input id={id} type="checkbox" checked={onLinks.has(l.id)} onChange={() => toggle(l.id)} />
              <label htmlFor={id}>
                <span className={`swaqw-kind is-${l.kind}`}>
                  <span data-lang-en>{KIND_LABEL[l.kind].en}</span>
                  <span data-lang-vi>{KIND_LABEL[l.kind].vi}</span>
                </span>{' '}
                <span data-lang-en>{l.en}</span>
                <span data-lang-vi>{l.vi}</span>
              </label>
            </div>
          );
        })}
      </fieldset>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>{groups.length}</b>
          <span>
            <span data-lang-en>quanta</span>
            <span data-lang-vi>quantum</span>
          </span>
        </div>
        <div className={conflictCount > 0 ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>{conflictCount}</b>
          <span>
            <span data-lang-en>needs in conflict</span>
            <span data-lang-vi>cặp nhu cầu xung đột</span>
          </span>
        </div>
        <div className={crossing.length > 0 ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>{crossing.length}</b>
          <span>
            <span data-lang-en>waiting calls across quanta</span>
            <span data-lang-vi>lời gọi chờ đi xuyên quantum</span>
          </span>
        </div>
      </div>

      <div className="swaqw-quanta">
        {groups.map((g, i) => {
          const needs = [...new Set(g.flatMap((p) => partName(p).needs))];
          const conflicts = conflictsIn(g);
          return (
            <div key={g.join('+')} className={conflicts.length ? 'swaqw-q is-bad' : 'swaqw-q'}>
              <p className="swaqw-q-title">
                <span data-lang-en>Quantum {i + 1}</span>
                <span data-lang-vi>Quantum {i + 1}</span>
              </p>
              <p className="swaqw-parts">
                {g.map((p) => (
                  <span key={p} className="swaqw-part">
                    <span data-lang-en>{partName(p).en}</span>
                    <span data-lang-vi>{partName(p).vi}</span>
                  </span>
                ))}
              </p>
              <p className="swaqw-needs">
                <span data-lang-en>Must: {needs.map((n) => NEED_LABEL[n].en).join(', ')}</span>
                <span data-lang-vi>Phải: {needs.map((n) => NEED_LABEL[n].vi).join(', ')}</span>
              </p>
              {conflicts.map((c) => (
                <p key={c} className="swaqw-conflict">
                  <span data-lang-en>{CONFLICT_LABEL[c].en}</span>
                  <span data-lang-vi>{CONFLICT_LABEL[c].vi}</span>
                </p>
              ))}
            </div>
          );
        })}
      </div>

      <p className={conflictCount > 0 || crossing.length > 0 ? 'swaqw-verdict is-bad' : 'swaqw-verdict'}>
        {groups.length === 1 ? (
          <>
            <span data-lang-en>One quantum: however many services you deploy, the shared data makes them one unit with one set of characteristics, and every need above lands on all of it.</span>
            <span data-lang-vi>Chỉ một quantum: dù bạn deploy bao nhiêu service, phần dữ liệu dùng chung vẫn gói chúng thành một khối với một bộ đặc tính, và mọi nhu cầu ở trên đổ lên toàn bộ khối đó.</span>
          </>
        ) : conflictCount > 0 ? (
          <>
            <span data-lang-en>{groups.length} quanta, but at least one still holds needs that pull against each other. Look for the shared database or library that glued them.</span>
            <span data-lang-vi>{groups.length} quantum, nhưng vẫn còn ít nhất một quantum chứa những nhu cầu kéo ngược nhau. Hãy tìm database hoặc thư viện chung đã dính chúng lại.</span>
          </>
        ) : (
          <>
            <span data-lang-en>{groups.length} quanta and no quantum holds conflicting needs. Each can be scaled, deployed and audited on its own terms.</span>
            <span data-lang-vi>{groups.length} quantum và không quantum nào chứa nhu cầu xung đột. Mỗi khối được scale, deploy và kiểm toán theo cách riêng của nó.</span>
          </>
        )}
        {crossing.length > 0 && (
          <>
            {' '}
            <span data-lang-en>Quote still waits on Assessment across a boundary, so Quote is only up when Assessment is (next section).</span>
            <span data-lang-vi>Báo giá vẫn gọi và chờ Thẩm định qua ranh giới, nên Báo giá chỉ chạy được khi Thẩm định đang chạy (phần sau).</span>
          </>
        )}
      </p>

      <details className="swaqw-question">
        <summary>
          <span data-lang-en>From "one database": which link would you cut first, and what does it cost?</span>
          <span data-lang-vi>Từ "tất cả chung một database": bạn sẽ cắt mối nối nào trước, và cái giá là gì?</span>
        </summary>
        <p>
          <span data-lang-en>Cut "Assessment keeps its rules in the internal database" first: it alone frees the part that must change every week from the auditors. The cost is a second store, plus a way to copy what Accounting needs from it (the queue already carries "pay this customer").</span>
          <span data-lang-vi>Cắt mối "Thẩm định để quy tắc trong database nội bộ" trước: chỉ riêng mối này đã giải phóng phần phải thay đổi hằng tuần khỏi kiểm toán. Cái giá là thêm một nơi lưu dữ liệu, cộng với cách chép sang những gì Kế toán cần (hàng đợi đã mang lệnh "trả tiền khách").</span>
        </p>
      </details>
    </div>
  );
}
