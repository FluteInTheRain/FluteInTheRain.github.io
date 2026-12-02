import React, { useEffect, useId, useState } from 'react';
import { EXAMPLE_LOG, lintAdr, statusLabel, supersede, type AdrDraft, type AdrRecord, type BusinessReason, type LintCode } from './swa-adr-model';
import { B, Sr } from './SwaAdrBits';

// "Check a record, then replace one" (arch-decisions-and-adrs). Part 1: a record with fields; a checklist
// shows which of five problems remain. Part 2: replace ADR 12 and see both records. Logic: swa-adr-model.ts.
// Deterministic. Controls stay hidden until hydration, so without JavaScript the reader sees the starting
// frames (a weak draft with three problems; the log before the replacement) and no dead controls.

const WEAK: AdrDraft = {
  title: '12. Queues',
  status: 'accepted',
  context: 'Bid Capture must pass every bid to two parts.',
  decision: 'I think messaging would be best.',
  consequences: [
    { text: 'Each part gets its own queue.', kind: 'good' },
    { text: '', kind: 'bad' },
  ],
  businessReason: null,
};
const GOOD: AdrDraft = {
  title: '12. Separate queues for bid streaming and bidder tracking',
  status: 'accepted',
  context: 'Bid Capture must pass every bid to two parts. Options: one topic, separate queues, or REST.',
  decision: 'We will use separate queues, because bids must reach one part in the exact order they were accepted.',
  consequences: [
    { text: 'Each part gets its own place to hold back work.', kind: 'good' },
    { text: 'The queues need clustering and high availability.', kind: 'bad' },
  ],
  businessReason: 'users',
};

const CHECKS: { code: LintCode; en: string; vi: string }[] = [
  { code: 'missing-section', en: 'Title, context, decision and at least one consequence are filled in', vi: 'Tiêu đề, bối cảnh, quyết định và ít nhất một hệ quả đã được điền' },
  { code: 'bad-status', en: 'The status is one of the real ones', vi: 'Trạng thái là một trong các trạng thái có thật' },
  { code: 'passive-decision', en: 'The decision starts with "We will"', vi: 'Quyết định mở đầu bằng "We will"' },
  { code: 'only-good-consequences', en: 'The consequences include a cost, not only benefits', vi: 'Hệ quả có cả một cái giá, không chỉ lợi ích' },
  { code: 'no-business-reason', en: 'A business reason is chosen', vi: 'Đã chọn một lý do kinh doanh' },
];
const TITLE_VI: Record<number, string> = {
  12: 'Hàng đợi riêng cho phát giá và theo dõi người trả giá',
  14: 'Một API gateway cho các bên gọi từ ngoài',
  18: 'Giao thức video trực tiếp có độ trễ thấp',
  19: 'Hàng đợi riêng cho từng phòng đấu giá',
};
const STATUS_OPTIONS = ['proposed', 'accepted', 'superseded', 'rfc', 'draft'];
const REASONS: { id: BusinessReason | ''; en: string; vi: string }[] = [
  { id: '', en: 'None yet', vi: 'Chưa có' },
  { id: 'cost', en: 'Cost', vi: 'Chi phí' },
  { id: 'time', en: 'Time to market', vi: 'Thời gian ra thị trường' },
  { id: 'users', en: 'User satisfaction', vi: 'Sự hài lòng của người dùng' },
  { id: 'strategy', en: 'Strategic positioning', vi: 'Vị thế chiến lược' },
];

export default function SwaAdrWorkbenchDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [rec, setRec] = useState<AdrDraft>(WEAK);
  const [log, setLog] = useState<AdrRecord[]>(EXAMPLE_LOG);

  const issues = lintAdr(rec);
  const set = (patch: Partial<AdrDraft>) => setRec({ ...rec, ...patch });
  const setCons = (i: number, patch: Partial<AdrDraft['consequences'][number]>) =>
    set({ consequences: rec.consequences.map((c, k) => (k === i ? { ...c, ...patch } : c)) });
  const replaced = log.length > EXAMPLE_LOG.length;
  const id = (name: string) => `${uid}-${name}`;
  const replace = () => setLog(supersede(EXAMPLE_LOG, 12, 'Separate queues for each auction hall'));

  return (
    <div className="swaad">
      <fieldset className="swaad-part">
        <legend><B en="1. Check a record" vi="1. Kiểm tra một bản ghi" /></legend>
        <div hidden={!mounted}>
          <div className="sd-controls">
            <button type="button" className="sd-btn" onClick={() => setRec(WEAK)}><B en="Start from the weak draft" vi="Bắt đầu từ bản nháp yếu" /></button>
            <button type="button" className="sd-btn" onClick={() => setRec(GOOD)}><B en="Load a complete record" vi="Nạp một bản ghi đầy đủ" /></button>
          </div>
          <div className="swaad-row is-pair">
            <label className="swaad-field">
              <span id={id('title')}><B en="Title" vi="Tiêu đề" /></span>
              <input type="text" value={rec.title} aria-labelledby={id('title')} onChange={(e) => set({ title: e.target.value })} />
            </label>
            <label className="swaad-field">
              <span id={id('status')}><B en="Status" vi="Trạng thái" /></span>
              <select value={rec.status} aria-labelledby={id('status')} onChange={(e) => set({ status: e.target.value })}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
          <label className="swaad-field">
            <span id={id('context')}><B en="Context: what forces the decision, and the options" vi="Bối cảnh: điều gì buộc phải quyết, và các lựa chọn" /></span>
            <textarea value={rec.context} aria-labelledby={id('context')} onChange={(e) => set({ context: e.target.value })} />
          </label>
          <label className="swaad-field">
            <span id={id('decision')}><B en="Decision, with the reason" vi="Quyết định, kèm lý do" /></span>
            <textarea value={rec.decision} aria-labelledby={id('decision')} onChange={(e) => set({ decision: e.target.value })} />
          </label>
          {rec.consequences.map((c, i) => (
            <div className="swaad-row is-pair" key={i}>
              <label className="swaad-field">
                <span id={id(`c${i}`)}><B en={`Consequence ${i + 1}`} vi={`Hệ quả ${i + 1}`} /></span>
                <input type="text" value={c.text} aria-labelledby={id(`c${i}`)} onChange={(e) => setCons(i, { text: e.target.value })} />
              </label>
              <label className="swaad-field">
                <span id={id(`k${i}`)}><B en="Is it good or bad?" vi="Tốt hay xấu?" /></span>
                <select value={c.kind} aria-labelledby={id(`k${i}`)} onChange={(e) => setCons(i, { kind: e.target.value as 'good' | 'bad' })}>
                  <option value="good">good (tốt)</option>
                  <option value="bad">bad (xấu)</option>
                </select>
              </label>
            </div>
          ))}
          <label className="swaad-field">
            <span id={id('reason')}><B en="Business reason" vi="Lý do kinh doanh" /></span>
            <select value={rec.businessReason ?? ''} aria-labelledby={id('reason')} onChange={(e) => set({ businessReason: (e.target.value || null) as BusinessReason | null })}>
              {REASONS.map((r) => <option key={r.id} value={r.id}>{`${r.en} (${r.vi.toLowerCase()})`}</option>)}
            </select>
          </label>
        </div>
        <Sr id={id('list')} en="Checklist for the record" vi="Danh sách kiểm tra cho bản ghi" />
        <ul className="swaad-list" aria-labelledby={id('list')}>
          {CHECKS.map((c) => {
            const bad = issues.includes(c.code);
            return (
              <li key={c.code} className={bad ? 'is-bad' : ''}>
                <b><B en={bad ? 'Fix' : 'OK'} vi={bad ? 'Sửa' : 'Ổn'} /></b>
                <span><B en={c.en} vi={c.vi} /></span>
              </li>
            );
          })}
        </ul>
        <p className={issues.length ? 'swaad-verdict is-bad' : 'swaad-verdict'}>
          {issues.length === 0 ? (
            <B en="All five checks pass. The next reader can see what was chosen, why, and what it costs." vi="Cả năm phép kiểm đều qua. Người đọc sau thấy được đã chọn gì, vì sao, và cái giá là gì." />
          ) : (
            <B
              en={`${issues.length} of 5 checks fail. A record like this brings back the same argument in a month.`}
              vi={`${issues.length} trên 5 phép kiểm chưa qua. Một bản ghi như vậy sẽ kéo cuộc cãi cũ quay lại sau một tháng.`}
            />
          )}
        </p>
      </fieldset>

      <fieldset className="swaad-part">
        <legend><B en="2. Replace a record" vi="2. Thay một bản ghi" /></legend>
        <div hidden={!mounted}>
          <div className="sd-controls">
            <button type="button" className="sd-btn" disabled={replaced} onClick={replace}>
              <B en="A second hall opens: replace ADR 12" vi="Mở thêm phòng đấu giá thứ hai: thay ADR 12" />
            </button>
            <button type="button" className="sd-btn" disabled={!replaced} onClick={() => setLog(EXAMPLE_LOG)}><B en="Undo" vi="Hoàn tác" /></button>
          </div>
        </div>
        <table className="swaad-table">
          <thead>
            <tr>
              <th>ADR</th>
              <th><B en="Title" vi="Tiêu đề" /></th>
              <th><B en="Status line" vi="Dòng trạng thái" /></th>
            </tr>
          </thead>
          <tbody>
            {[...log].sort((a, b) => a.id - b.id).map((r) => (
              <tr key={r.id} className={r.status === 'superseded' ? 'is-old' : r.supersedes !== undefined ? 'is-new' : ''}>
                <td>{r.id}</td>
                <td><B en={r.title} vi={TITLE_VI[r.id] ?? r.title} /></td>
                <td>{statusLabel(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="swaad-verdict">
          {replaced ? (
            <B
              en="The old record stays in the log and points to ADR 19. ADR 19 points back to ADR 12. Number 12 is not reused, and the next free number is 20."
              vi="Bản ghi cũ vẫn nằm trong log và chỉ tới ADR 19. ADR 19 chỉ ngược về ADR 12. Số 12 không được dùng lại, và số trống kế tiếp là 20."
            />
          ) : (
            <B
              en="Three records are accepted. The highest number so far is 18, so a replacement will be ADR 19."
              vi="Ba bản ghi đều đang Accepted. Số cao nhất tới giờ là 18, nên bản thay thế sẽ là ADR 19."
            />
          )}
        </p>
      </fieldset>
    </div>
  );
}
