import { useState } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe06.css';

export default function Fe06ZeroDemo() {
  const [guard, setGuard] = useState<'count' | 'bool'>('count');
  const [count, setCount] = useState(2);
  const badge = <span className="fek06-badge"><T en="Items in cart" vi="Giỏ có hàng" /></span>;
  return (
    <div className="fek">
      <Choice label="guard" value={guard} onChange={setGuard} options={[{ value: 'count', en: 'count && …', vi: 'count && …' }, { value: 'bool', en: 'count > 0 && …', vi: 'count > 0 && …' }]} />
      <div className="fek-row">
        <button type="button" className="sd-btn" disabled={count === 0} onClick={() => setCount(count - 1)}>-1</button>
        <button type="button" className="sd-btn" onClick={() => setCount(count + 1)}>+1</button>
        <code className="fek06-code">count = {count}</code>
      </div>
      <div className="fek-card fek06-screen">
        <b><T en="On screen" vi="Trên màn hình" /></b>
        {guard === 'count' ? count && badge : count > 0 && badge}
      </div>
      <p className={guard === 'count' && count === 0 ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {count > 0 && <T en="Both forms show the badge. Now go down to 0." vi="Cách nào cũng hiện badge. Giờ giảm xuống 0 thử." />}
        {count === 0 && guard === 'count' && <T en="&& returned the 0 itself, and React draws numbers." vi="&& trả về chính số 0, mà React thì vẽ cả số." />}
        {count === 0 && guard === 'bool' && <T en="The comparison gave false, and React draws nothing for false." vi="Phép so sánh cho false, mà gặp false thì React không vẽ gì." />}
      </p>
    </div>
  );
}
