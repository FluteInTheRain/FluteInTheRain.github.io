import React, { useEffect, useId, useState } from 'react';
import {
  BAD_ORDER,
  ORDER_COUNT,
  brokerWithFailure,
  handleFailure,
  runMediator,
  type FailurePolicy,
  type PartId,
  type Wiring,
} from './swa-event-model';
import { B, Sr } from './SwaEventBits';

// "When something fails" (arch-event-driven-broker-mediator). Part 1: eight orders go through the
// Texting part and order 4 has a bad phone number; the reader picks what to do with it. Part 2: one
// order, an expired card, wired as a broker or with a mediator. Logic: swa-event-model.ts.
// Deterministic. Controls stay hidden until hydration, so without JavaScript the reader sees the
// starting frames (hand to repair; broker with an expired card) and no dead controls.

const POLICIES: { id: FailurePolicy; en: string; vi: string }[] = [
  { id: 'retry-forever', en: 'Retry forever', vi: 'Thử lại mãi' },
  { id: 'drop', en: 'Drop it', vi: 'Bỏ nó đi' },
  { id: 'repair', en: 'Hand to a repair part', vi: 'Giao cho bên sửa lỗi' },
];
const PART_NAME: Record<PartId, { en: string; vi: string }> = {
  kitchen: { en: 'Kitchen', vi: 'Bếp' },
  payment: { en: 'Payment', vi: 'Thanh toán' },
  stock: { en: 'Stock', vi: 'Tồn kho' },
  texting: { en: 'Texting', vi: 'Nhắn tin' },
  loyalty: { en: 'Loyalty', vi: 'Tích điểm' },
};
const STATUS: Record<string, { en: string; vi: string }> = {
  done: { en: 'done', vi: 'xong' },
  failed: { en: 'FAILED', vi: 'LỖI' },
  'not run': { en: 'not run', vi: 'chưa chạy' },
};
const orders = Array.from({ length: ORDER_COUNT }, (_, i) => i + 1);

export default function SwaFailureDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [policy, setPolicy] = useState<FailurePolicy>('repair');
  const [wiring, setWiring] = useState<Wiring>('broker');
  const [resumed, setResumed] = useState(false);

  const r = handleFailure(policy);
  const med = runMediator('payment', resumed);
  const brk = brokerWithFailure('payment');
  const lab = { policy: `${uid}-p`, wiring: `${uid}-w` };
  const stateOf = (n: number) => (r.done.includes(n) ? 'done' : r.lost.includes(n) ? 'lost' : 'stuck');
  const seq = (list: number[]) => (list.length ? list.map((n) => `#${n}`).join(' ') : '–');

  return (
    <div className="swaed">
      <fieldset className="swaed-part">
        <legend><B en="1. A bad phone number" vi="1. Số điện thoại sai" /></legend>
        <div hidden={!mounted}>
          <Sr id={lab.policy} en="What to do with the message that cannot be handled" vi="Làm gì với message không xử lý được" />
          <div className="sd-group" role="group" aria-labelledby={lab.policy}>
            {POLICIES.map((p) => (
              <button key={p.id} type="button" className={policy === p.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={policy === p.id} onClick={() => setPolicy(p.id)}>
                <B en={p.en} vi={p.vi} />
              </button>
            ))}
          </div>
        </div>
        <p className="swaed-hint">
          <B
            en={`Eight orders reach the Texting part one after another. Order #${BAD_ORDER} has a bad phone number. Policy: ${POLICIES.find((p) => p.id === policy)!.en.toLowerCase()}.`}
            vi={`Tám đơn tới bên Nhắn tin lần lượt. Đơn #${BAD_ORDER} có số điện thoại sai. Cách xử lý: ${POLICIES.find((p) => p.id === policy)!.vi.toLowerCase()}.`}
          />
        </p>
        <ul className="swaed-orders">
          {orders.map((n) => (
            <li key={n} className={`is-${stateOf(n)}`}>
              <b>#{n}</b>
              <span><B en={stateOf(n) === 'done' ? 'sent' : stateOf(n) === 'lost' ? 'lost' : 'waiting'} vi={stateOf(n) === 'done' ? 'đã gửi' : stateOf(n) === 'lost' ? 'mất' : 'đang chờ'} /></span>
            </li>
          ))}
        </ul>
        <div className="sd-stats">
          <div className="sd-stat"><b>{r.done.length}</b><span><B en="orders sent" vi="đơn đã gửi" /></span></div>
          <div className={r.lost.length ? 'sd-stat is-bad' : 'sd-stat'}><b>{r.lost.length}</b><span><B en="orders lost" vi="đơn bị mất" /></span></div>
          <div className={r.stuck.length ? 'sd-stat is-bad' : 'sd-stat'}><b>{r.stuck.length}</b><span><B en="orders stuck" vi="đơn bị kẹt" /></span></div>
        </div>
        <p className="swaed-seq">
          <B en={`Sent, in this order: ${seq(r.done)}`} vi={`Đã gửi, theo thứ tự: ${seq(r.done)}`} />
        </p>
        <p className={r.blocked || r.lost.length ? 'swaed-verdict is-bad' : 'swaed-verdict'}>
          {policy === 'retry-forever' && (
            <B
              en={`Nobody is waiting on the call, so nothing throws an error to a caller: the queue just stops at #${BAD_ORDER} and ${r.stuck.length - 1} good orders wait behind it, so ${r.stuck.length} are stuck in all.`}
              vi={`Không ai đang chờ cuộc gọi nên không có lỗi nào ném ngược lên bên gọi: hàng đợi chỉ dừng ở #${BAD_ORDER} và ${r.stuck.length - 1} đơn tốt phải chờ phía sau, nên tổng cộng ${r.stuck.length} đơn bị kẹt.`}
            />
          )}
          {policy === 'drop' && (
            <B
              en={`The queue flows and the rest stay in order, but order #${BAD_ORDER} is gone for good and nobody knows it.`}
              vi={`Hàng đợi chạy tiếp và các đơn còn lại giữ nguyên thứ tự, nhưng đơn #${BAD_ORDER} mất hẳn và không ai biết.`}
            />
          )}
          {policy === 'repair' && (
            <B
              en={`Nothing is lost and nothing waits. The price: order #${BAD_ORDER} is sent last, after orders #5 to #${ORDER_COUNT} that arrived behind it.`}
              vi={`Không mất đơn nào và không đơn nào phải chờ. Cái giá: đơn #${BAD_ORDER} được gửi cuối cùng, sau các đơn #5 tới #${ORDER_COUNT} vốn tới sau nó.`}
            />
          )}
        </p>
      </fieldset>

      <fieldset className="swaed-part">
        <legend><B en="2. An expired card" vi="2. Thẻ hết hạn" /></legend>
        <div hidden={!mounted}>
          <Sr id={lab.wiring} en="How the four parts are wired" vi="Bốn bên được nối với nhau thế nào" />
          <div className="sd-controls">
            <div className="sd-group" role="group" aria-labelledby={lab.wiring}>
              {(['broker', 'mediator'] as Wiring[]).map((w) => (
                <button key={w} type="button" className={wiring === w ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={wiring === w} onClick={() => { setWiring(w); setResumed(false); }}>
                  <B en={w === 'broker' ? 'Broker' : 'Mediator'} vi={w === 'broker' ? 'Broker' : 'Mediator'} />
                </button>
              ))}
            </div>
            <div className="sd-group">
              <button type="button" className={resumed ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={resumed} disabled={wiring === 'broker'} onClick={() => setResumed(!resumed)}>
                <B en="Card fixed: resume" vi="Đã sửa thẻ: chạy tiếp" />
              </button>
            </div>
          </div>
        </div>
        <p className="swaed-hint">
          <B
            en={`One order, four parts, and the card is expired. Wiring: ${wiring}.`}
            vi={`Một đơn, bốn bên, và thẻ đã hết hạn. Cách nối: ${wiring}.`}
          />
        </p>
        <table className="swaed-table">
          <thead>
            <tr>
              <th><B en={wiring === 'broker' ? 'Part' : 'Step'} vi={wiring === 'broker' ? 'Bên' : 'Bước'} /></th>
              <th><B en="What happened" vi="Chuyện gì xảy ra" /></th>
            </tr>
          </thead>
          <tbody>
            {wiring === 'broker'
              ? (['kitchen', 'payment', 'stock', 'texting'] as PartId[]).map((id) => {
                  const failed = brk.failed.includes(id);
                  return (
                    <tr key={id} className={failed ? 'is-bad' : undefined}>
                      <td><B en={PART_NAME[id].en} vi={PART_NAME[id].vi} /></td>
                      <td><B en={failed ? STATUS.failed.en : STATUS.done.en} vi={failed ? STATUS.failed.vi : STATUS.done.vi} /></td>
                    </tr>
                  );
                })
              : med.steps.map((s) => (
                  <tr key={s.n} className={s.status === 'halted' ? 'is-bad' : undefined}>
                    <td><B en={`Step ${s.n}`} vi={`Bước ${s.n}`} /></td>
                    <td>
                      {s.parts.map((p, i) => (
                        <span key={p.part}>
                          {i > 0 && ', '}
                          <B en={`${PART_NAME[p.part].en} ${STATUS[p.status].en}`} vi={`${PART_NAME[p.part].vi} ${STATUS[p.status].vi}`} />
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        <p className={wiring === 'broker' || med.status === 'halted' ? 'swaed-verdict is-bad' : 'swaed-verdict'}>
          {wiring === 'broker' && (
            <B
              en="Kitchen, Stock and Texting all ran, because each only heard that an order was placed. The sandwich is made and nobody holds the order's state, so nothing can restart just the payment."
              vi="Bếp, Tồn kho và Nhắn tin đều đã chạy, vì mỗi bên chỉ nghe tin có đơn mới. Bánh đã làm xong và không ai giữ trạng thái của đơn, nên không gì chạy lại riêng bước thanh toán được."
            />
          )}
          {wiring === 'mediator' && med.status === 'halted' && (
            <B
              en="The mediator halted after step 1 and saved the order's state: Kitchen and Texting have not started. Stock already ran inside step 1, so someone must decide whether to keep or undo it."
              vi="Mediator dừng sau bước 1 và lưu trạng thái của đơn: Bếp và Nhắn tin chưa bắt đầu. Tồn kho đã chạy trong bước 1, nên ai đó phải quyết định giữ hay hoàn tác nó."
            />
          )}
          {wiring === 'mediator' && med.status === 'done' && (
            <B
              en="With the card fixed, the mediator restarts the order: Payment runs again, then steps 2 and 3 run once."
              vi="Thẻ đã được sửa, mediator chạy lại đơn: Thanh toán chạy lại, rồi bước 2 và 3 chạy một lần."
            />
          )}
        </p>
      </fieldset>
    </div>
  );
}
