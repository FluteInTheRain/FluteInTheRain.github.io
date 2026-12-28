import { useState } from 'react';
import { insertTop, type Item } from '../../utils/fe-react-rendering-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe06.css';

const START: Item[] = [{ id: 1, name: 'Mug' }, { id: 2, name: 'Pen' }, { id: 3, name: 'Cap' }];
type Mode = 'index' | 'id';

// The row remembers its first text in state, and the input is uncontrolled. Both stay with the row, not with the name.
const Row = ({ name }: { name: string }) => {
  const [first] = useState(`note for ${name}`);
  return (
    <label className="fek06-item">
      <span>{name}</span>
      <input defaultValue={first} autoComplete="off" spellCheck={false} />
    </label>
  );
};

export default function Fe06KeyDemo() {
  const [mode, setMode] = useState<Mode>('index');
  const [items, setItems] = useState(START);
  const [run, setRun] = useState(0); // a new run gives every row a new key, so Reset remounts them
  const inserted = items.length > START.length;
  return (
    <div className="fek">
      <Choice label="key" value={mode} onChange={(m) => { setMode(m); setItems(START); setRun(run + 1); }} options={[{ value: 'index', en: 'index', vi: 'index' }, { value: 'id', en: 'item.id', vi: 'item.id' }]} />
      <div className="fek-row">
        <button type="button" className="sd-btn is-on" disabled={items.length >= 7} onClick={() => setItems(insertTop(items))}><T en="Insert at the top" vi="Chèn lên đầu" /></button>
        <button type="button" className="sd-btn" onClick={() => { setItems(START); setRun(run + 1); }}><T en="Reset" vi="Làm lại" /></button>
      </div>
      <div className="fek-card fek06-rows">
        {items.map((item, index) => <Row key={`${run}-${mode === 'index' ? index : item.id}`} name={item.name} />)}
      </div>
      <p className={inserted && mode === 'index' ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {!inserted && <T en="Each note matches its product. Edit one if you like, then insert a row." vi="Ghi chú nào đang đúng món đó. Sửa thử một ô rồi chèn một dòng." />}
        {inserted && mode === 'index' && <T en="Compare names and notes. The names moved down, the boxes with their text stayed at the same positions, and a new box appeared at the bottom." vi="So tên với ghi chú. Tên dịch xuống, còn các ô cùng chữ bên trong thì nằm yên tại vị trí cũ, ô mới lại mọc ra ở dưới cùng." />}
        {inserted && mode === 'id' && <T en="Every note stayed with its product, and the new row got a new box at the top." vi="Ghi chú vẫn đi theo đúng món, dòng mới có ô mới ở trên cùng." />}
      </p>
    </div>
  );
}
