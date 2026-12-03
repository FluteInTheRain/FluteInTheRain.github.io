import React, { useEffect, useId, useState } from 'react';
import {
  CORE_PARTS,
  LOYALTY_PART,
  INITIATING_EVENT,
  partsChangedByAdding,
  runBroker,
  type PartId,
} from './swa-event-model';
import { B, Sr } from './SwaEventBits';

// "Place order #4102" (arch-event-driven-broker-mediator). The broker delivers "order placed" and every
// derived event after it; the reader can add a Loyalty part and break one part. Logic: swa-event-model.ts.
// Deterministic, no randomness. Controls stay hidden until hydration, so without JavaScript the reader
// sees the starting log (four parts, nothing broken) and no dead controls.

const BREAKABLE: (PartId | 'none')[] = ['none', 'kitchen', 'payment', 'stock', 'texting'];
const NAME: Record<string, { en: string; vi: string }> = {
  none: { en: 'nothing', vi: 'không có gì' },
  kitchen: { en: 'Kitchen', vi: 'Bếp' },
  payment: { en: 'Payment', vi: 'Thanh toán' },
  stock: { en: 'Stock', vi: 'Tồn kho' },
  texting: { en: 'Texting', vi: 'Nhắn tin' },
  loyalty: { en: 'Loyalty', vi: 'Tích điểm' },
};

export default function SwaBrokerDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [loyalty, setLoyalty] = useState(false);
  const [broken, setBroken] = useState<PartId | 'none'>('none');

  const parts = loyalty ? [...CORE_PARTS, LOYALTY_PART] : CORE_PARTS;
  const failures: PartId[] = broken === 'none' ? [] : [broken];
  const run = runBroker(parts, failures);
  const edited = partsChangedByAdding(CORE_PARTS, LOYALTY_PART, failures);
  const silent = parts.filter((p) => !run.steps.some((s) => s.part === p.id));
  const labels = { loyalty: `${uid}-l`, broken: `${uid}-b` };
  const nm = (id: string) => NAME[id];

  return (
    <div className="swaed">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <div className="sd-group">
            <button type="button" className={loyalty ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={loyalty} onClick={() => setLoyalty(!loyalty)}>
              <B en={loyalty ? 'Loyalty part added' : 'Add a Loyalty part'} vi={loyalty ? 'Đã thêm bên Tích điểm' : 'Thêm bên Tích điểm'} />
            </button>
          </div>
          <Sr id={labels.broken} en="Which part breaks" vi="Bên nào bị lỗi" />
          <div className="sd-group" role="group" aria-labelledby={labels.broken}>
            <span><B en="Break:" vi="Làm hỏng:" /></span>
            {BREAKABLE.map((id) => (
              <button key={id} type="button" className={broken === id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={broken === id} onClick={() => setBroken(id)}>
                <B en={nm(id).en} vi={nm(id).vi} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="swaed-hint">
        <B en={`Order #4102 is placed. The broker delivers "${INITIATING_EVENT}", then each event the parts announce.`} vi={`Đơn #4102 được đặt. Broker chuyển “${INITIATING_EVENT}” (đã có đơn mới), rồi từng event mà các bên thông báo thêm.`} />
      </p>
      <ol className="swaed-steps">
        {run.steps.map((s, i) => (
          <li key={i} className={s.status === 'failed' ? 'is-bad' : undefined}>
            <b><B en={`Round ${s.round}`} vi={`Vòng ${s.round}`} /></b>
            <span>
              <B
                en={`${nm(s.part).en} reacts to "${s.event}" and ${s.status === 'failed' ? 'fails: it announces nothing' : `announces "${s.emitted.join('", "')}"`}`}
                vi={`${nm(s.part).vi} phản ứng với “${s.event}” và ${s.status === 'failed' ? 'bị lỗi: không thông báo gì' : `thông báo “${s.emitted.join('”, “')}”`}`}
              />
            </span>
          </li>
        ))}
      </ol>

      <div className="sd-stats">
        <div className="sd-stat"><b>{run.done.length} / {parts.length}</b><span><B en="parts did their job" vi="bên làm xong việc" /></span></div>
        <div className="sd-stat"><b>{run.rounds}</b><span><B en="rounds until all idle" vi="vòng cho tới khi hết việc" /></span></div>
        <div className="sd-stat"><b>{edited}</b><span><B en="existing parts edited to add Loyalty" vi="bên cũ phải sửa để thêm Tích điểm" /></span></div>
      </div>

      <p className={run.failed.length > 0 ? 'swaed-verdict is-bad' : 'swaed-verdict'}>
        {run.failed.length === 0 ? (
          <B
            en={`All ${parts.length} parts ran, in ${run.rounds} rounds. Nobody was in charge: each part only knew the event it listens to.`}
            vi={`Cả ${parts.length} bên đều chạy, trong ${run.rounds} vòng. Không ai điều khiển: mỗi bên chỉ biết event mà nó lắng nghe.`}
          />
        ) : (
          <B
            en={`${nm(broken).en} failed, and the other parts that heard their event still ran.${silent.length ? ` ${silent.map((p) => p.en).join(', ')} never ran, because the event it waits for was never announced.` : ''} Nobody holds the state of order #4102.`}
            vi={`${nm(broken).vi} bị lỗi, còn các bên khác nghe được event của mình vẫn chạy.${silent.length ? ` ${silent.map((p) => p.vi).join(', ')} không chạy, vì event nó chờ chưa bao giờ được thông báo.` : ''} Không ai giữ trạng thái của đơn #4102.`}
          />
        )}
      </p>
    </div>
  );
}
