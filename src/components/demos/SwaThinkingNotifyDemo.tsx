import React, { useEffect, useRef, useState } from 'react';
import { EVENTS, notifyState, type CostKey, type NotifyEvent, type NotifyOption } from './swa-thinking-model';

// A new Silicon Sandwiches order has to reach the kitchen, dispatch and the customer SMS. The
// reader picks how (one topic, a queue per receiver, or a topic with a queue per receiver), then
// fires three events and watches what each option pays. The costs are the ones Richards & Ford
// list for topics vs queues in ch. 2, retold in this post's own terms. Deterministic, no random.
// Without JS (and on the first render) a static table shows all three options after all events.
// The model lives in swa-thinking-model.ts (tested in src/utils/swa-thinking-model.test.ts).

type Txt = { en: string; vi: string };

const OPTIONS: { id: NotifyOption; label: Txt }[] = [
  { id: 'topic', label: { en: 'one topic', vi: 'một topic' } },
  { id: 'queues', label: { en: 'one queue per receiver', vi: 'mỗi bên nhận một queue' } },
  { id: 'both', label: { en: 'topic + a queue each', vi: 'topic + mỗi bên một queue' } },
];

const EVENT_TEXT: Record<NotifyEvent, Txt> = {
  'new-receiver': { en: 'Promotions wants every order, to build an order history.', vi: 'Bộ phận khuyến mãi muốn nhận mọi đơn để làm lịch sử đặt hàng.' },
  'private-field': { en: 'Dispatch needs the customer\'s address. Promotions must not see it.', vi: 'Bộ phận điều phối cần địa chỉ khách. Bộ phận khuyến mãi thì không được thấy.' },
  'lunch-rush': { en: 'Lunch rush: the SMS sender slows down.', vi: 'Giờ cao điểm trưa: bên gửi SMS chậm lại.' },
};

const OUTCOME: Record<NotifyEvent, Record<NotifyOption, Txt>> = {
  'new-receiver': {
    topic: { en: 'Promotions subscribes to the topic. The order service does not change.', vi: 'Khuyến mãi tự đăng ký vào topic. Order service giữ nguyên.' },
    queues: { en: 'The team adds a fourth queue and changes the order service to send to it.', vi: 'Team thêm queue thứ tư và phải sửa order service để gửi vào đó.' },
    both: { en: 'The team adds a queue for Promotions and subscribes it to the topic. The order service does not change.', vi: 'Team thêm một queue cho khuyến mãi rồi gắn nó vào topic. Order service giữ nguyên.' },
  },
  'private-field': {
    topic: { en: 'The address goes into the one shared message. All 4 receivers get it, Promotions included, and all 4 must accept the new format.', vi: 'Địa chỉ được thêm vào message dùng chung. Cả 4 bên nhận đều thấy, kể cả khuyến mãi, và cả 4 phải theo format mới.' },
    queues: { en: 'Only the dispatch message gets the address. One format changes; the other three receivers never see it.', vi: 'Chỉ message gửi cho điều phối có địa chỉ. Một format thay đổi; ba bên còn lại không bao giờ thấy địa chỉ.' },
    both: { en: 'Every queue gets a copy of the same message, so the address still reaches all 4 receivers and all 4 must accept the new format.', vi: 'Queue nào cũng nhận một bản sao của cùng một message, nên địa chỉ vẫn tới cả 4 bên và cả 4 phải theo format mới.' },
  },
  'lunch-rush': {
    topic: { en: 'The SMS sender falls behind, but nothing shows a backlog for it alone, so you cannot add SMS senders on that signal.', vi: 'Bên gửi SMS bị chậm, nhưng không có chỗ nào cho thấy riêng phần việc tồn của nó, nên không có tín hiệu để thêm máy gửi SMS.' },
    queues: { en: 'The SMS queue grows while the others stay short. You can see it and add SMS senders.', vi: 'Queue SMS dài ra trong khi các queue khác vẫn ngắn. Bạn nhìn thấy và thêm được máy gửi SMS.' },
    both: { en: 'The SMS queue grows on its own. You can see it and add SMS senders.', vi: 'Riêng queue SMS dài ra. Bạn nhìn thấy và thêm được máy gửi SMS.' },
  },
};

const COST_TEXT: Record<CostKey, Txt> = {
  'order-service-change': { en: 'the order service changed just to add a receiver', vi: 'phải sửa order service chỉ để thêm một bên nhận' },
  'many-channels': { en: 'more queues to run and watch', vi: 'thêm queue phải vận hành và theo dõi' },
  'address-leak': { en: 'the address reaches receivers that should not see it', vi: 'địa chỉ tới cả những bên không được phép thấy' },
  'format-change-all': { en: 'one format change touches every receiver', vi: 'đổi format một lần là mọi bên nhận phải đổi theo' },
  'backlog-hidden': { en: 'no backlog per receiver to watch or scale on', vi: 'không thấy việc tồn của từng bên để theo dõi hay mở rộng' },
};

const yesNo = (v: boolean | null): Txt => (v === null ? { en: '?', vi: '?' } : v ? { en: 'yes', vi: 'có' } : { en: 'no', vi: 'không' });

function Stats({ option, n }: { option: NotifyOption; n: number }) {
  const s = notifyState(option, n);
  const items: { label: Txt; value: Txt; bad: boolean }[] = [
    { label: { en: 'channels to run', vi: 'kênh phải vận hành' }, value: { en: String(s.channels), vi: String(s.channels) }, bad: false },
    { label: { en: 'order service changes', vi: 'lần sửa order service' }, value: { en: String(s.orderServiceChanges), vi: String(s.orderServiceChanges) }, bad: s.costs.includes('order-service-change') },
    {
      label: { en: 'receivers that see the address', vi: 'bên nhận thấy địa chỉ' },
      value: s.addressReaders === null ? { en: '?', vi: '?' } : { en: `${s.addressReaders} of ${s.receivers}`, vi: `${s.addressReaders}/${s.receivers}` },
      bad: s.costs.includes('address-leak'),
    },
    { label: { en: 'SMS backlog visible', vi: 'thấy việc tồn của SMS' }, value: yesNo(s.backlogVisible), bad: s.backlogVisible === false },
  ];
  return (
    <div className="sd-stats">
      {items.map((it, i) => (
        <div key={i} className={it.bad ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>
            <span data-lang-en>{it.value.en}</span>
            <span data-lang-vi>{it.value.vi}</span>
          </b>
          <span>
            <span data-lang-en>{it.label.en}</span>
            <span data-lang-vi>{it.label.vi}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function StaticTable() {
  return (
    <div className="swathn-table-wrap">
      <table className="swathn-table">
        <thead>
          <tr>
            <th>
              <span data-lang-en>After all three events</span>
              <span data-lang-vi>Sau cả ba sự kiện</span>
            </th>
            {OPTIONS.map((o) => (
              <th key={o.id}>
                <span data-lang-en>{o.label.en}</span>
                <span data-lang-vi>{o.label.vi}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {EVENTS.map((e) => (
            <tr key={e}>
              <td>
                <span data-lang-en>{EVENT_TEXT[e].en}</span>
                <span data-lang-vi>{EVENT_TEXT[e].vi}</span>
              </td>
              {OPTIONS.map((o) => (
                <td key={o.id}>
                  <span data-lang-en>{OUTCOME[e][o.id].en}</span>
                  <span data-lang-vi>{OUTCOME[e][o.id].vi}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SwaThinkingNotifyDemo() {
  const [mounted, setMounted] = useState(false);
  const [option, setOption] = useState<NotifyOption>('topic');
  const [n, setN] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  useEffect(() => setMounted(true), []);
  // the clicked button unmounts; hand focus to the next action button so keyboard users keep their place
  useEffect(() => {
    if (!interacted.current) return;
    interacted.current = false;
    root.current?.querySelector<HTMLElement>('.swathn-fire, .swathn-reset')?.focus();
  }, [n]);

  if (!mounted) return <div className="swathn"><StaticTable /></div>;

  const s = notifyState(option, n);
  const choose = (o: NotifyOption) => {
    setOption(o);
    setN(0);
  };

  return (
    <div className="swathn" ref={root}>
      <div className="sd-controls">
        <div className="sd-group" role="group" aria-label="How the order service sends a new order">
          <span>
            <span data-lang-en>Send each new order through</span>
            <span data-lang-vi>Gửi mỗi đơn mới qua</span>
          </span>
          {OPTIONS.map((o) => (
            <button key={o.id} type="button" className={option === o.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={option === o.id} onClick={() => choose(o.id)}>
              <span data-lang-en>{o.label.en}</span>
              <span data-lang-vi>{o.label.vi}</span>
            </button>
          ))}
        </div>
      </div>

      <Stats option={option} n={n} />

      <ol className="swathn-events">
        {EVENTS.map((e, i) => (
          <li key={e} className={i < n ? 'is-done' : i === n ? 'is-next' : 'is-later'}>
            <p className="swathn-event">
              <span data-lang-en>{EVENT_TEXT[e].en}</span>
              <span data-lang-vi>{EVENT_TEXT[e].vi}</span>
            </p>
            {i < n && (
              <p className="swathn-outcome">
                <span data-lang-en>{OUTCOME[e][option].en}</span>
                <span data-lang-vi>{OUTCOME[e][option].vi}</span>
              </p>
            )}
            {i === n && (
              <button type="button" className="sd-btn swathn-fire" onClick={() => {
                  interacted.current = true;
                  setN(n + 1);
                }}>
                <span data-lang-en>Make it happen</span>
                <span data-lang-vi>Cho sự kiện xảy ra</span>
              </button>
            )}
          </li>
        ))}
      </ol>

      <div className={s.costs.length > 0 ? 'swathn-verdict is-bad' : 'swathn-verdict'} aria-live="polite">
        {n === 0 ? (
          <>
            <span data-lang-en>Nothing has happened yet, so every option looks free.</span>
            <span data-lang-vi>Chưa có sự kiện nào nên lựa chọn nào trông cũng như không tốn gì.</span>
          </>
        ) : s.costs.length === 0 ? (
          <>
            <span data-lang-en>No cost paid so far. Keep going.</span>
            <span data-lang-vi>Tới giờ chưa phải trả giá gì. Làm tiếp sự kiện sau.</span>
          </>
        ) : (
          <>
            <b>
              <span data-lang-en>Costs paid so far: </span>
              <span data-lang-vi>Cái giá đã trả: </span>
            </b>
            <span data-lang-en>{s.costs.map((c) => COST_TEXT[c].en).join('; ')}.</span>
            <span data-lang-vi>{s.costs.map((c) => COST_TEXT[c].vi).join('; ')}.</span>
          </>
        )}
        {n === EVENTS.length && (
          <>
            {' '}
            <button type="button" className="sd-btn swathn-reset" onClick={() => {
                interacted.current = true;
                setN(0);
              }}>
              <span data-lang-en>Start again</span>
              <span data-lang-vi>Làm lại</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
