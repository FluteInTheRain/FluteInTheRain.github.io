import { useState } from 'react';
import { handUpdate, isInStep, nextCount, type CartAction, type Places } from '../../utils/fe-react-rendering-demos.ts';
import { T } from './FeText.tsx';
import '../../styles/fe06.css';

const START = { data: 0, screen: { header: 0, panel: 0, pay: 0 } };
const ACTIONS: { id: CartAction; en: string; vi: string }[] = [
  { id: 'add', en: 'Add', vi: 'Thêm' },
  { id: 'remove', en: 'Remove', vi: 'Bớt' },
  { id: 'empty', en: 'Empty the cart', vi: 'Xóa giỏ' },
];

const Screen = ({ places, data }: { places: Places; data: number }) => (
  <>
    {(['header', 'panel', 'pay'] as const).map((key) => (
      <span key={key} className={places[key] === data ? 'fek06-num' : 'fek06-num bad'}>{key}: {places[key]}</span>
    ))}
  </>
);

export default function Fe06DriftDemo() {
  const [hand, setHand] = useState(START);
  const [count, setCount] = useState(0);
  const act = (action: CartAction) => {
    setHand((h) => handUpdate(h.screen, h.data, action));
    setCount((c) => nextCount(c, action));
  };
  const ok = isInStep(hand.screen, hand.data);
  return (
    <div className="fek">
      <p className="fek06-loose"><T en="Add a few items, then remove one or empty the cart." vi="Thêm vài món, rồi bớt một món hoặc xóa giỏ." /></p>
      <div className="fek-row">
        {ACTIONS.map((a) => <button key={a.id} type="button" className="sd-btn" onClick={() => act(a.id)}><T en={a.en} vi={a.vi} /></button>)}
        <button type="button" className="sd-btn" onClick={() => { setHand(START); setCount(0); }}><T en="Reset" vi="Làm lại" /></button>
      </div>
      <div className="fek-cols two">
        <div className={ok ? 'fek-card' : 'fek-card bad'}>
          <b><T en="Updated by hand" vi="Tự tay cập nhật" /> · data: {hand.data}</b>
          <Screen places={hand.screen} data={hand.data} />
        </div>
        <div className="fek-card good">
          <b><T en="Drawn from one state" vi="Vẽ từ một state" /> · count: {count}</b>
          <Screen places={{ header: count, panel: count, pay: count }} data={count} />
        </div>
      </div>
      <p className={ok ? 'fek-note' : 'fek-note bad'} aria-live="polite">
        {ok
          ? <T en="All three places match the data on both sides, so far." vi="Tới giờ cả ba chỗ ở hai bên đều khớp dữ liệu." />
          : <T en="On the left a handler forgot a place (in red). On the right nobody has a list of places to update." vi="Bên trái có handler quên mất một chỗ (màu đỏ). Bên phải thì chẳng ai phải nhớ danh sách chỗ cần cập nhật." />}
      </p>
    </div>
  );
}
