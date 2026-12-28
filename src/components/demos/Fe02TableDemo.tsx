import { useState } from 'react';
import { announceCell } from '../../utils/fe-html-demos.ts';
import { Choice, T } from './FeText.tsx';

const L = (en: string, vi: string) => ({ en, vi });
const COLS = [L('Price', 'Giá'), L('In stock', 'Còn hàng')];
const ROWS = [
  { name: L('Blue mug', 'Cốc xanh'), cells: ['120.000', '8'] },
  { name: L('White plate', 'Đĩa trắng'), cells: ['90.000', '15'] },
];

export default function Fe02TableDemo() {
  const [kind, setKind] = useState<'td' | 'th'>('td');
  const [at, setAt] = useState<[number, number]>([0, 1]);
  const real = kind === 'th';
  const Head = real ? 'th' : 'td';
  const [r, c] = at;
  const say = (lang: 'en' | 'vi') => announceCell(ROWS[r].cells[c], COLS[c][lang], ROWS[r].name[lang], real);
  return (
    <div className="fek">
      <Choice label="td / th" value={kind} onChange={setKind} options={[{ value: 'td', en: 'td in bold', vi: 'td in đậm' }, { value: 'th', en: 'th with scope', vi: 'th kèm scope' }]} />
      <div className="fek-cols two">
        <div className="fek-card">
          <table className="fek-table">
            <tbody>
              <tr><Head scope={real ? 'col' : undefined}><T en="Item" vi="Món" /></Head>{COLS.map((h) => <Head key={h.en} scope={real ? 'col' : undefined}><T {...h} /></Head>)}</tr>
              {ROWS.map((row, i) => (
                <tr key={row.name.en}>
                  <Head scope={real ? 'row' : undefined}><T {...row.name} /></Head>
                  {row.cells.map((v, j) => <td key={j}><button type="button" className={i === r && j === c ? 'on' : ''} aria-pressed={i === r && j === c} onClick={() => setAt([i, j])}>{v}</button></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={real ? 'fek-card good' : 'fek-card bad'}>
          <b><T en="A screen reader can say" vi="Screen reader có thể đọc" /></b>
          <p className="fek-say" aria-live="polite">“<T en={say('en')} vi={say('vi')} />”</p>
        </div>
      </div>
      <p className={real ? 'fek-note good' : 'fek-note bad'}>
        {real
          ? <T en="The number comes with its row and column." vi="Con số đi kèm tên hàng và tên cột." />
          : <T en="Pick a number. It is read alone: eight of what?" vi="Chọn một con số. Nó được đọc trơ trọi: 8 cái gì?" />}
      </p>
    </div>
  );
}
