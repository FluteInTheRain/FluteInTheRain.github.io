import React, { useEffect, useId, useState } from 'react';
import { SAGA_STEPS, runSaga, type SagaStatus } from './swa-microservices-model';

// "After a winning bid, where does it fail?" (arch-soa-and-microservices). The reader picks which of four
// steps fails (or none) and walks through the run one frame at a time: the steps that finished are undone by
// hand, in reverse, and the order stays pending until the end. Logic: swa-microservices-model.ts.

const START_FAIL = 3;

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

const STATUS: Record<SagaStatus, { en: string; vi: string }> = {
  waiting: { en: 'not started', vi: 'chưa chạy' },
  done: { en: 'done', vi: 'xong' },
  failed: { en: 'failed', vi: 'thất bại' },
  undone: { en: 'undone by hand', vi: 'đã hoàn tác bằng code' },
};
const ORDER = {
  pending: { en: 'pending', vi: 'đang chờ' },
  done: { en: 'done', vi: 'hoàn tất' },
  rolledBack: { en: 'rolled back', vi: 'đã hoàn tác' },
};

export default function SwaSagaDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [failAt, setFailAt] = useState<number | null>(START_FAIL);
  const [frame, setFrame] = useState(0);

  const run = runSaga(SAGA_STEPS, failAt);
  const last = run.frames.length - 1;
  const f = run.frames[Math.min(frame, last)];
  const atEnd = frame >= last;
  const labels = { fail: `${uid}-f`, chart: `${uid}-d` };
  const doneCount = f.statuses.filter((s) => s === 'done').length;
  const undoneCount = f.statuses.filter((s) => s === 'undone').length;
  const failLabel = (v: number | null) => (v === null ? { en: 'Nothing fails', vi: 'Không gì hỏng' } : { en: SAGA_STEPS[v - 1].en, vi: SAGA_STEPS[v - 1].vi });

  const chartEn = `${f.label.en} ${SAGA_STEPS.map((s, i) => `${s.en}: ${STATUS[f.statuses[i]].en}`).join('. ')}. Order: ${ORDER[f.order].en}.`;
  const chartVi = `${f.label.vi} ${SAGA_STEPS.map((s, i) => `${s.vi}: ${STATUS[f.statuses[i]].vi}`).join('. ')}. Đơn: ${ORDER[f.order].vi}.`;

  const pick = (v: number | null) => {
    setFailAt(v);
    setFrame(0);
  };

  return (
    <div className="swasg">
      {mounted && (
        <>
          <div className="sd-controls">
            <Sr id={labels.fail} en="Which step fails" vi="Chọn bước bị hỏng" />
            <div className="sd-group swasg-wrap" role="group" aria-labelledby={labels.fail}>
              {[null, 1, 2, 3, 4].map((v) => (
                <button key={String(v)} type="button" className={failAt === v ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={failAt === v} onClick={() => pick(v)}>
                  <span data-lang-en>{failLabel(v).en}</span>
                  <span data-lang-vi>{failLabel(v).vi}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="sd-controls">
            <div className="sd-group">
              <button type="button" className="sd-btn" disabled={atEnd} onClick={() => setFrame(Math.min(frame + 1, last))}>
                <span data-lang-en>Next step</span>
                <span data-lang-vi>Bước tiếp</span>
              </button>
              <button type="button" className="sd-btn" onClick={() => { setFailAt(START_FAIL); setFrame(0); }}>
                <span data-lang-en>Start over</span>
                <span data-lang-vi>Làm lại từ đầu</span>
              </button>
            </div>
          </div>
        </>
      )}

      <p className="swasg-line">
        <span data-lang-en><b>Now:</b> {f.label.en}</span>
        <span data-lang-vi><b>Lúc này:</b> {f.label.vi}</span>
      </p>

      <Sr id={labels.chart} en={chartEn} vi={chartVi} />
      <ol className="swasg-steps" aria-labelledby={labels.chart}>
        {SAGA_STEPS.map((s, i) => {
          const st = f.statuses[i];
          return (
            <li key={s.id} className={`swasg-step is-${st}`}>
              <b>
                <span data-lang-en>{i + 1}. {s.en}</span>
                <span data-lang-vi>{i + 1}. {s.vi}</span>
              </b>
              <span className="swasg-st">
                <span data-lang-en>{STATUS[st].en}{st === 'undone' ? ` (${s.undoEn.toLowerCase()})` : ''}</span>
                <span data-lang-vi>{STATUS[st].vi}{st === 'undone' ? ` (${s.undoVi.toLowerCase()})` : ''}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>{doneCount}</b>
          <span>
            <span data-lang-en>steps saved</span>
            <span data-lang-vi>bước đang được lưu</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>{undoneCount}</b>
          <span>
            <span data-lang-en>steps undone by hand</span>
            <span data-lang-vi>bước đã hoàn tác bằng code</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>
            <span data-lang-en>{ORDER[f.order].en}</span>
            <span data-lang-vi>{ORDER[f.order].vi}</span>
          </b>
          <span>
            <span data-lang-en>the order is</span>
            <span data-lang-vi>trạng thái đơn</span>
          </span>
        </div>
      </div>

      <p className={f.order === 'rolledBack' ? 'swasg-verdict is-bad' : 'swasg-verdict'}>
        <span data-lang-en>
          {f.order === 'pending' ? 'While the steps run, the order sits in a pending state: nobody can say yet whether it will finish.' : f.order === 'done' ? 'Every step succeeded, so the order is done.' : `The run ended with the order rolled back. ${run.undoOrder.length === 0 ? 'Nothing had been saved, so there was nothing to undo.' : `${run.undoOrder.length} earlier ${run.undoOrder.length === 1 ? 'step was' : 'steps were'} undone by code, last saved first.`}`}
        </span>
        <span data-lang-vi>
          {f.order === 'pending' ? 'Trong lúc các bước chạy, đơn nằm ở trạng thái đang chờ: chưa ai nói được nó có xong hay không.' : f.order === 'done' ? 'Mọi bước đều thành công, nên đơn hoàn tất.' : `Lần chạy kết thúc với đơn bị hoàn tác. ${run.undoOrder.length === 0 ? 'Chưa có gì được lưu, nên không có gì để hoàn tác.' : `${run.undoOrder.length} bước trước đó được hoàn tác bằng code, bước lưu sau cùng hoàn tác trước.`}`}
        </span>
      </p>
    </div>
  );
}
