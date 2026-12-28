import { useState } from 'react';
import '../../styles/fe03.css';
import { Choice, T } from './FeText.tsx';

type Justify = 'flex-start' | 'center' | 'space-between';
type Align = 'stretch' | 'center' | 'flex-start';
type Flex = '0 1 auto' | '1' | 'auto';
type Title = 'short' | 'long';
type Min = 'auto' | '0';

const same = <V extends string>(...values: V[]) => values.map((v) => ({ value: v, en: v, vi: v }));

export default function Fe03FlexDemo() {
  const [justify, setJustify] = useState<Justify>('flex-start');
  const [align, setAlign] = useState<Align>('stretch');
  const [flex, setFlex] = useState<Flex>('0 1 auto');
  const [title, setTitle] = useState<Title>('short');
  const [min, setMin] = useState<Min>('auto');
  const item = { flex, minWidth: min === '0' ? 0 : undefined };
  const stuck = title === 'long' && min === 'auto';
  return (
    <div className="fek">
      <Choice label="justify-content" value={justify} onChange={setJustify} options={same<Justify>('flex-start', 'center', 'space-between')} />
      <Choice label="align-items" value={align} onChange={setAlign} options={same<Align>('stretch', 'center', 'flex-start')} />
      <Choice label="flex" value={flex} onChange={setFlex} options={same<Flex>('0 1 auto', '1', 'auto')} />
      <Choice label="title" value={title} onChange={setTitle} options={[{ value: 'short', en: 'Short', vi: 'Ngắn' }, { value: 'long', en: 'Very long', vi: 'Rất dài' }]} />
      <Choice label="min-width" value={min} onChange={setMin} options={same<Min>('auto', '0')} />
      <div className="fek03-scroll fek03-narrow">
        <div className="fek03-flex" style={{ justifyContent: justify, alignItems: align }}>
          <div style={item}>A</div>
          <div style={item}><span className="fek03-name">{title === 'long' ? 'Hand-painted ceramic mug with a very long product name' : 'Mug'}</span></div>
          <div style={item}>C</div>
        </div>
      </div>
      <p className={stuck ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {stuck && <T en="The long item will not go below its content width, so the row overflows sideways. Set min-width to 0." vi="Item dài không chịu hẹp hơn nội dung, nên hàng bị tràn ngang. Đặt min-width thành 0 xem." />}
        {title === 'long' && min === '0' && <T en="Now the item may shrink, and its text is cut with an ellipsis." vi="Giờ item co được, chữ bị cắt bằng dấu ba chấm." />}
        {title === 'short' && flex === '0 1 auto' && <T en="Items are as wide as their content, so there is free space for justify-content to place. Try flex 1, then a very long title." vi="Item rộng đúng bằng nội dung nên còn chỗ trống cho justify-content chia. Thử flex 1, rồi đổi sang tiêu đề rất dài." />}
        {title === 'short' && flex === '1' && <T en="Each item starts from zero and takes an equal share. No space is left, so justify-content changes nothing." vi="Item nào cũng xuất phát từ 0 và được chia đều. Không còn chỗ trống nên justify-content chẳng đổi được gì." />}
        {title === 'short' && flex === 'auto' && <T en="Items start from their content and then share what is left, so wider content stays wider." vi="Item xuất phát từ nội dung rồi mới chia phần thừa, nên nội dung rộng hơn thì vẫn rộng hơn." />}
      </p>
    </div>
  );
}
