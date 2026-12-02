import React, { useEffect, useId, useState } from 'react';
import {
  FIXED_FIRST,
  FIXED_LAST,
  POISON_ID,
  START_ROW,
  TRAY,
  checkRow,
  dollars,
  filterDef,
  runPipeline,
  tillRecords,
  type ErrorMode,
  type FilterId,
  type Role,
} from './swa-pipeline-model';

// "Build the nightly report" (arch-pipeline-and-microkernel). The reader arranges filters between a fixed
// producer and a fixed consumer, over a seeded till export of 12 records (Silicon Sandwiches). Each step
// shows how many records leave it. A filter that needs the grand total before it exists is flagged as a
// back-pipe and the row is not run. One record can be damaged (price missing) to compare three error
// policies. All logic: swa-pipeline-model.ts. No randomness. Controls stay hidden until hydration, so
// without JavaScript the reader sees the starting row with its counts and report, and no dead buttons.

const ROLE: Record<Role, { en: string; vi: string }> = {
  producer: { en: 'producer', vi: 'nguồn' },
  tester: { en: 'tester', vi: 'kiểm tra' },
  transformer: { en: 'transformer', vi: 'biến đổi' },
  consumer: { en: 'consumer', vi: 'đích' },
};

const MODES: { id: ErrorMode; en: string; vi: string }[] = [
  { id: 'stop', en: 'Stop the run', vi: 'Dừng cả lượt chạy' },
  { id: 'skip', en: 'Skip the record', vi: 'Bỏ qua bản ghi' },
  { id: 'deadLetter', en: 'Set it aside (dead letter)', vi: 'Để riêng ra (dead letter)' },
];

function L({ en, vi }: { en: string; vi: string }) {
  return (
    <>
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </>
  );
}

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

/** filter name for screen readers, appended to the up/down/remove buttons (aria-label cannot follow the language switch) */
function Who({ en, vi }: { en: string; vi: string }) {
  return (
    <span className="sr-only">
      <span data-lang-en> {en}</span>
      <span data-lang-vi> {vi}</span>
    </span>
  );
}

const money = (cents: number, lang: 'en' | 'vi') => (lang === 'en' ? dollars(cents) : `${dollars(cents).slice(1).replace('.', ',')} đô`);

export default function SwaPipelineDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [row, setRow] = useState<FilterId[]>([...START_ROW]);
  const [poison, setPoison] = useState(false);
  const [mode, setMode] = useState<ErrorMode>('stop');

  const result = runPipeline(row, tillRecords(poison), mode);
  const problems = checkRow(row);
  const badIds = new Set(problems.map((p) => p.filter));
  const free = TRAY.filter((id) => !row.includes(id));
  const full: FilterId[] = [FIXED_FIRST, ...row, FIXED_LAST];

  const add = (id: FilterId) => setRow([...row, id]);
  const remove = (i: number) => setRow(row.filter((_, j) => j !== i));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= row.length) return;
    const next = [...row];
    [next[i], next[j]] = [next[j], next[i]];
    setRow(next);
  };

  const reset = () => {
    setRow([...START_ROW]);
    setPoison(false);
    setMode('stop');
  };

  const ids = { add: `${uid}-a`, mode: `${uid}-m` };
  const maxCount = Math.max(1, ...result.steps.map((s) => s.inCount), 12);
  const t = result.tally;

  return (
    <div className="swapl">
      <div hidden={!mounted}>
        <div className="sd-controls">
          {free.length > 0 && (
            <>
              <Sr id={ids.add} en="Filters you can add to the row" vi="Các filter bạn có thể thêm vào hàng" />
              <div className="sd-group" role="group" aria-labelledby={ids.add}>
                {free.map((id) => (
                  <button key={id} type="button" className="sd-btn" onClick={() => add(id)}>
                    <span data-lang-en>Add: {filterDef(id).en}</span>
                    <span data-lang-vi>Thêm: {filterDef(id).vi}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          <button type="button" className="sd-btn" onClick={reset}>
            <L en="Start over" vi="Làm lại từ đầu" />
          </button>
        </div>
        <div className="sd-controls">
          <label className="swapl-check">
            <input type="checkbox" checked={poison} onChange={(e) => setPoison(e.target.checked)} />
            <span>
              <L en={`Damage order ${POISON_ID}: its price is missing`} vi={`Làm hỏng đơn ${POISON_ID}: thiếu giá`} />
            </span>
          </label>
          {poison && (
            <>
              <Sr id={ids.mode} en="What to do with a record a filter cannot read" vi="Làm gì với bản ghi mà filter không đọc được" />
              <div className="sd-group" role="group" aria-labelledby={ids.mode}>
                {MODES.map((m) => (
                  <button key={m.id} type="button" className={mode === m.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>
                    <L en={m.en} vi={m.vi} />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <ol className="swapl-row">
        {full.map((id, i) => {
          const f = filterDef(id);
          const mid = i - 1;
          const step = result.steps[i];
          const isBad = badIds.has(id);
          const halted = result.halted?.at === id;
          return (
            <li key={`${id}-${i}`} className={isBad ? 'is-bad' : halted ? 'is-halt' : undefined}>
              <div className="swapl-head">
                <span className="swapl-role">
                  <L en={ROLE[f.role].en} vi={ROLE[f.role].vi} />
                </span>
                <span className="swapl-name">
                  <L en={f.en} vi={f.vi} />
                </span>
                {mounted && mid >= 0 && mid < row.length && (
                  <span className="swapl-btns">
                    <button type="button" className="sd-btn" onClick={() => move(mid, -1)} disabled={mid === 0}>
                      <L en="up" vi="lên" />
                      <Who en={f.en} vi={f.vi} />
                    </button>
                    <button type="button" className="sd-btn" onClick={() => move(mid, 1)} disabled={mid === row.length - 1}>
                      <L en="down" vi="xuống" />
                      <Who en={f.en} vi={f.vi} />
                    </button>
                    <button type="button" className="sd-btn" onClick={() => remove(mid)}>
                      <L en="remove" vi="bỏ" />
                      <Who en={f.en} vi={f.vi} />
                    </button>
                  </span>
                )}
              </div>
              <div className="swapl-job">
                {isBad ? (
                  <L
                    en="This filter needs the grand total, and no step before it can supply one. A pipe only runs forward, so the row cannot run."
                    vi="Filter này cần tổng cuối, mà bước nào đứng trước nó cũng chưa tính ra. Pipe chỉ chạy một chiều, nên hàng này không chạy được."
                  />
                ) : (
                  <L en={f.jobEn} vi={f.jobVi} />
                )}
              </div>
              {step && !problems.length && (
                <div className="swapl-count">
                  <span className="swapl-bar" style={{ width: `${(step.outCount / maxCount) * 100}%` }} />
                  <span className="swapl-n">
                    {halted ? (
                      <L en={`halted: order ${result.halted?.recordId} has no price`} vi={`dừng: đơn ${result.halted?.recordId} không có giá`} />
                    ) : (
                      <L
                        en={`${step.outCount} ${f.role === 'consumer' ? 'orders counted' : 'records go on'}${step.dropped ? `, ${step.dropped} dropped` : ''}${step.failed ? `, ${step.failed} failed` : ''}`}
                        vi={`${step.outCount} ${f.role === 'consumer' ? 'đơn được cộng' : 'bản ghi đi tiếp'}${step.dropped ? `, ${step.dropped} bị bỏ` : ''}${step.failed ? `, ${step.failed} lỗi` : ''}`}
                      />
                    )}
                  </span>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {result.report && (
        <div className="sd-stats">
          {Object.entries(result.report.perShop).map(([shop, cents]) => (
            <div className="sd-stat" key={shop}>
              <b>
                <span data-lang-en>{money(cents, 'en')}</span>
                <span data-lang-vi>{money(cents, 'vi')}</span>
              </b>
              <span>{shop}</span>
            </div>
          ))}
          <div className="sd-stat">
            <b>
              <span data-lang-en>{money(result.report.total, 'en')}</span>
              <span data-lang-vi>{money(result.report.total, 'vi')}</span>
            </b>
            <span>
              <L en="total in the report" vi="tổng trong báo cáo" />
            </span>
          </div>
        </div>
      )}

      {result.deadLetters.length > 0 && (
        <p className="swapl-aside">
          <L
            en={`Set aside for a person to look at: order ${result.deadLetters.map((r) => r.id).join(', ')} (no price).`}
            vi={`Để riêng cho người xem lại: đơn ${result.deadLetters.map((r) => r.id).join(', ')} (không có giá).`}
          />
        </p>
      )}

      <p className={!result.valid || result.halted ? 'swapl-verdict is-bad' : 'swapl-verdict'}>
        {!result.valid && (
          <L
            en="Not run. Move the grand-total filter out, or the report would need a number that does not exist yet."
            vi="Không chạy. Bỏ filter dùng tổng cuối ra, nếu không báo cáo sẽ cần một con số chưa tồn tại."
          />
        )}
        {result.valid && result.halted && (
          <L
            en={`The run halted at "${filterDef(result.halted.at).en}" on order ${result.halted.recordId}. ${t.unprocessed} records were still waiting and no report was written.`}
            vi={`Lượt chạy dừng ở "${filterDef(result.halted.at).vi}" tại đơn ${result.halted.recordId}. Còn ${t.unprocessed} bản ghi chưa xử lý và chưa có báo cáo nào được ghi.`}
          />
        )}
        {result.valid && !result.halted && (
          <L
            en={`${t.total} records in: ${t.delivered} counted, ${t.dropped} dropped by testers, ${t.skipped} skipped, ${t.deadLettered} set aside. Nothing went missing without a count.`}
            vi={`${t.total} bản ghi vào: ${t.delivered} được cộng, ${t.dropped} bị bộ kiểm tra bỏ, ${t.skipped} bỏ qua, ${t.deadLettered} để riêng. Không có bản ghi nào biến mất mà không được đếm.`}
          />
        )}
      </p>
    </div>
  );
}
