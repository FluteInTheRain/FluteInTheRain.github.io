import { useEffect, useState } from 'react';
import { toTree, type TreeNode } from '../../utils/fe-html-demos.ts';
import { T } from './FeText.tsx';

const SAMPLES = [
  { id: 'p', code: '<p>Hello <div>a box</div></p>', en: 'A div in a paragraph', vi: 'div nằm trong đoạn văn' },
  { id: 'table', code: '<table><tr><td>42</td></tr></table>', en: 'A table without tbody', vi: 'Bảng thiếu tbody' },
  { id: 'li', code: '<ul><li>Mugs<li>Plates</ul>', en: 'List items never closed', vi: 'Mục danh sách quên đóng' },
  { id: 'ok', code: '<p>Hello <strong>you</strong></p>', en: 'Correct HTML', vi: 'HTML đúng' },
];

const Tree = ({ nodes }: { nodes: TreeNode[] }) => (
  <ul className="fek-tree">
    {nodes.map((n, i) => (
      <li key={i}><code className={n.text ? 'txt' : ''}>{n.label}</code>{n.children.length > 0 && <Tree nodes={n.children} />}</li>
    ))}
  </ul>
);

// DOMParser is the browser's own parser, and a document it creates never runs scripts or loads files.
export default function Fe02ParseDemo() {
  const [code, setCode] = useState(SAMPLES[0].code);
  const [tree, setTree] = useState<TreeNode[]>([]);
  useEffect(() => setTree(toTree(new DOMParser().parseFromString(code, 'text/html').body)), [code]);
  return (
    <div className="fek">
      <div className="fek-row">
        {SAMPLES.map((s) => (
          <button key={s.id} type="button" className={s.code === code ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={s.code === code} onClick={() => setCode(s.code)}><T en={s.en} vi={s.vi} /></button>
        ))}
      </div>
      <div className="fek-cols two">
        <label className="fek-card fek-code">
          <b><T en="What you type (edit it)" vi="Thứ bạn gõ (sửa thử đi)" /></b>
          <textarea rows={5} spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
        <div className="fek-card">
          <b><T en="The DOM the browser builds" vi="DOM mà trình duyệt dựng" /></b>
          <Tree nodes={tree} />
        </div>
      </div>
      <p className="fek-note"><T en="Compare the two sides: closing tags are added, elements appear, and a paragraph can end before you meant it to." vi="So hai bên: thẻ đóng được thêm vào, có phần tử tự xuất hiện, và đoạn văn có thể kết thúc sớm hơn bạn nghĩ." /></p>
    </div>
  );
}
