import { useState, type CSSProperties } from 'react';
import '../../styles/fe03.css';
import { Choice, T } from './FeText.tsx';

type Card = 'one' | 'auto' | 'faded' | 'three';

// Real CSS: the browser itself decides who covers whom.
const cards: Record<Card, { label: string; style: CSSProperties; on: boolean; en: string; vi: string }> = {
  one: { label: 'z-index: 1', style: { zIndex: 1 }, on: false, en: 'The card makes its own context ranked 1. The header is ranked 2, so 9999 never gets compared with it. Try the other buttons.', vi: 'Card tạo context riêng hạng 1. Header hạng 2, nên con số 9999 không hề được đem ra so với nó. Bấm thử các nút khác.' },
  auto: { label: 'z-index: auto', style: {}, on: true, en: 'The card creates no context, so the badge competes with the header directly: 9999 beats 2.', vi: 'Card không tạo context, nên badge so trực tiếp với header: 9999 thắng 2.' },
  faded: { label: 'opacity: .99', style: { opacity: 0.99 }, on: false, en: 'No z-index on the card, but opacity below 1 creates a context at level 0. The badge is trapped again.', vi: 'Card không có z-index, nhưng opacity nhỏ hơn 1 đã tạo một context ở mức 0. Badge lại bị nhốt.' },
  three: { label: 'z-index: 3', style: { zIndex: 3 }, on: true, en: 'The whole card, ranked 3, is now above the header. The fix is on the parent, not on the badge.', vi: 'Cả card hạng 3 giờ nằm trên header. Chỗ cần sửa là phần tử cha, không phải badge.' },
};

export default function Fe03StackDemo() {
  const [card, setCard] = useState<Card>('one');
  const now = cards[card];
  return (
    <div className="fek">
      <Choice label=".card" value={card} onChange={setCard} options={(Object.keys(cards) as Card[]).map((k) => ({ value: k, en: cards[k].label, vi: cards[k].label }))} />
      <div className="fek03-stack">
        <div className="fek03-header">header · z-index: 2</div>
        <div className="fek03-product" style={now.style}>
          .card
          <span className="fek03-badge">9999</span>
        </div>
      </div>
      <p className={now.on ? 'fek-note good' : 'fek-note bad'} aria-live="polite"><T en={now.en} vi={now.vi} /></p>
    </div>
  );
}
