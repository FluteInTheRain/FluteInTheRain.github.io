import React, { useEffect, useId, useState } from 'react';
import { wrap } from './swa-c4-draw';
import { FIX_FOR_ISSUE, FIX_ORDER, UNREADABLE, applyFixes, diagramIssues, type FixId } from './swa-c4-model';
import type { EdgeGeom } from './swa-c4-layout';
import { B, Box, Edge, KeyRow, Sr, T, type DrawBox } from './SwaC4Svg';

// "Fix the whiteboard" (arch-diagramming-c4). The reader applies five fixes to the unreadable diagram and
// watches the faults a stranger would hit go from five to zero. Logic: diagramIssues and applyFixes in
// swa-c4-model.ts. Deterministic. Controls stay hidden until hydration, so without JavaScript the reader sees
// the unreadable starting frame.

const FIX_TEXT: Record<FixId, { en: string; vi: string; check: { en: string; vi: string } }> = {
  title: { en: 'Add a title', vi: 'Thêm tiêu đề', check: { en: 'A title says what this is a picture of', vi: 'Có tiêu đề nói đây là hình của cái gì' } },
  key: { en: 'Add a key', vi: 'Thêm chú giải', check: { en: 'A key explains the shapes and lines', vi: 'Có chú giải cho các hình và đường' } },
  labels: { en: 'Label the arrows', vi: 'Ghi nhãn mũi tên', check: { en: 'Every arrow says what it carries', vi: 'Mọi mũi tên nói nó mang gì' } },
  cue: { en: 'Add a second cue to the red box', vi: 'Thêm dấu hiệu thứ hai cho hộp đỏ', check: { en: 'No box is told apart by colour alone', vi: 'Không hộp nào chỉ khác bằng màu' } },
  technology: { en: 'Say what each box is', vi: 'Ghi rõ mỗi hộp là gì', check: { en: 'Every box says what it is and what it runs on', vi: 'Mọi hộp nói nó là gì và chạy bằng gì' } },
};
const LABEL_VI = ['Đặt sandwich', 'Gửi đơn hàng, JSON/HTTPS', 'Đọc và ghi đơn hàng, SQL', 'Gửi phiếu món cho', 'Trừ tiền thẻ, HTTPS'];

const PLACE: Record<string, { x: number; y: number; w: number; h: number }> = {
  Customer: { x: 10, y: 70, w: 100, h: 56 },
  Site: { x: 200, y: 70, w: 100, h: 56 },
  Orders: { x: 390, y: 70, w: 100, h: 56 },
  'Pay Co': { x: 580, y: 70, w: 100, h: 56 },
  Cook: { x: 580, y: 222, w: 100, h: 56 },
  DB: { x: 200, y: 214, w: 100, h: 72 },
};
// the model's edge order is Customer>Site, Site>Orders, Orders>DB, Orders>Cook, Orders>Pay Co
const EDGE_GEOM: EdgeGeom[] = [
  { pts: [[110, 98], [200, 98]], lx: 155, ly: 60, la: 'middle', max: 11 },
  { pts: [[300, 98], [390, 98]], lx: 345, ly: 60, la: 'middle', max: 11 },
  { pts: [[410, 126], [410, 250], [300, 250]], lx: 355, ly: 212, la: 'middle', max: 14 },
  { pts: [[470, 126], [470, 250], [580, 250]], lx: 525, ly: 227, la: 'middle', max: 13 },
  { pts: [[490, 98], [580, 98]], lx: 535, ly: 60, la: 'middle', max: 11 },
];
const EDGE_GEOM_FOR_MODEL = EDGE_GEOM;

export default function SwaC4DoctorDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [fixed, setFixed] = useState<FixId[]>([]);

  const diagram = applyFixes(UNREADABLE, fixed);
  const issues = diagramIssues(diagram);
  const open = new Set(issues.map((c) => FIX_FOR_ISSUE[c]));
  const left = open.size;
  const named = fixed.includes('technology');
  const el = (n: string) => diagram.elements.find((e) => e.name === n)!;
  const toggle = (f: FixId) => setFixed((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));
  const lab = { svg: `${uid}-d` };

  const box = (name: string, kind: DrawBox['kind'], typeEn?: string, typeVi?: string): DrawBox => {
    const p = PLACE[name];
    const useType = named && typeEn !== undefined;
    return { ...p, kind, nameEn: name, nameVi: name, typeEn: useType ? typeEn : undefined, typeVi: useType ? typeVi : undefined };
  };
  const payCo = box('Pay Co', 'red', 'External', 'Bên ngoài');
  if (el('Pay Co').cue === 'both') payCo.shapeClass = 'sh-red-dash';
  const boxes: DrawBox[] = [
    box('Customer', named ? 'person' : 'plain', 'Person', 'Người'),
    { ...box('Site', named ? 'ours' : 'plain'), typeEn: named ? el('Site').technology : undefined, typeVi: named ? el('Site').technology : undefined },
    { ...box('Orders', named ? 'ours' : 'plain'), typeEn: named ? el('Orders').technology : undefined, typeVi: named ? el('Orders').technology : undefined },
    payCo,
    box('Cook', named ? 'person' : 'plain', 'Person', 'Người'),
    { ...box('DB', 'db'), typeEn: named ? el('DB').technology : undefined, typeVi: named ? el('DB').technology : undefined },
  ];
  const ariaEn = `${diagram.title || 'A diagram with no title'}. Six boxes and five arrows. ${diagram.edges[0].label ? 'Every arrow has a label.' : 'The arrows have no labels.'} ${diagram.hasKey ? 'A key is shown.' : 'There is no key.'} ${left} faults left.`;
  const ariaVi = `${diagram.title ? 'Sơ đồ container: trang đặt hàng Silicon Sandwiches' : 'Một sơ đồ không có tiêu đề'}. Sáu hộp và năm mũi tên. ${diagram.edges[0].label ? 'Mọi mũi tên đều có nhãn.' : 'Các mũi tên không có nhãn.'} ${diagram.hasKey ? 'Có chú giải.' : 'Không có chú giải.'} Còn ${left} lỗi.`;

  return (
    <div className="swac4d">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <div className="sd-group">
            {FIX_ORDER.map((f) => (
              <button key={f} type="button" className={fixed.includes(f) ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={fixed.includes(f)} onClick={() => toggle(f)}>
                <B en={FIX_TEXT[f].en} vi={FIX_TEXT[f].vi} />
              </button>
            ))}
            <button type="button" className="sd-btn" onClick={() => setFixed([])}>
              <B en="Start again" vi="Làm lại" />
            </button>
          </div>
        </div>
      </div>
      <p className="swac4d-hint">
        <B en="Press the fixes one at a time. The list under the drawing says what a stranger would still have to ask." vi="Bấm từng cách sửa một. Danh sách dưới hình cho biết người lạ còn phải hỏi gì." />
      </p>

      <div className="swac4 swac4d-draw">
        <Sr id={lab.svg} en={ariaEn} vi={ariaVi} />
        <svg viewBox="0 0 760 344" role="img" aria-labelledby={lab.svg}>
          <rect x={2} y={2} width={756} height={340} rx={8} className="sh-board" />
          {diagram.title && <T x={14} y={30} a="start" c="t-title" en={diagram.title} vi="Sơ đồ container: trang đặt hàng Silicon Sandwiches" />}
          {boxes.map((b) => (
            <Box key={b.nameEn} g={b} />
          ))}
          {diagram.edges.map((e, i) => {
            const geom = EDGE_GEOM_FOR_MODEL[i];
            const last = geom.pts[geom.pts.length - 1];
            const prev = geom.pts[geom.pts.length - 2];
            if (e.label === '') {
              const d = geom.pts.map((p, k) => `${k === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
              return (
                <g key={i}>
                  <path d={d} className="ln" />
                  <polygon points={headPts(prev, last)} className="hd" />
                </g>
              );
            }
            const lines = Math.max(wrap(e.label, geom.max).length, wrap(LABEL_VI[i], geom.max).length);
            return <Edge key={i} geom={{ ...geom, ly: last[1] - 8 - (lines - 1) * 15 }} en={e.label} vi={LABEL_VI[i]} />;
          })}
          {diagram.hasKey && (
            <KeyRow
              x={10}
              y={300}
              w={740}
              items={[
                { k: 'ext', en: 'Outside the company', vi: 'Bên ngoài công ty' },
                { k: 'db', en: 'Data store', vi: 'Nơi lưu dữ liệu' },
                { k: 'solid', en: 'Asks, waits for the answer', vi: 'Hỏi, chờ trả lời' },
              ]}
            />
          )}
        </svg>
      </div>

      <ul className="swac4d-list">
        {FIX_ORDER.map((f) => (
          <li key={f} className={open.has(f) ? 'is-bad' : undefined}>
            <b><B en={open.has(f) ? 'Fault' : 'Fixed'} vi={open.has(f) ? 'Lỗi' : 'Đã sửa'} /></b>
            <span><B en={FIX_TEXT[f].check.en} vi={FIX_TEXT[f].check.vi} /></span>
          </li>
        ))}
      </ul>

      <div className="sd-stats">
        <div className={left > 0 ? 'sd-stat is-bad' : 'sd-stat'}><b>{left} / 5</b><span><B en="faults a stranger would hit" vi="lỗi người lạ sẽ gặp" /></span></div>
      </div>
      <p className={left > 0 ? 'swac4d-verdict is-bad' : 'swac4d-verdict'}>
        {left > 0 ? (
          <B
            en={`${left} of the 5 faults are still there, so a stranger still has to ask the author. Each fix costs a few seconds on the page; each missing one costs a question in a meeting.`}
            vi={`Còn ${left} trên 5 lỗi, nên người lạ vẫn phải hỏi tác giả. Mỗi cách sửa tốn vài giây trên trang; mỗi lỗi bỏ sót tốn một câu hỏi trong cuộc họp.`}
          />
        ) : (
          <B
            en="No faults left. The same six boxes and five arrows can now be read alone, with nobody in the room."
            vi="Không còn lỗi nào. Cũng sáu hộp và năm mũi tên đó giờ đọc được một mình, không cần ai ngồi cạnh."
          />
        )}
      </p>
    </div>
  );
}

function headPts(a: [number, number], b: [number, number]): string {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const p = (t: number) => `${(b[0] - 10 * Math.cos(ang + t)).toFixed(1)},${(b[1] - 10 * Math.sin(ang + t)).toFixed(1)}`;
  return `${b[0].toFixed(1)},${b[1].toFixed(1)} ${p(0.45)} ${p(-0.45)}`;
}
