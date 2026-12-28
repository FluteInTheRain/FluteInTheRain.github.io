import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe08.css';

interface Props { title?: string; options?: { currency: string }; onBuy?: () => void }

const ProductList = memo(function ProductList(_props: Props) {
  // Writing to a ref while rendering is impure. It is done here only to show how often the child really renders.
  const renders = useRef(0);
  renders.current += 1;
  return (
    <div className="fek08-box">
      <div className="fek08-head"><code>ProductList (memo)</code><span className="fek08-count"><T en="renders" vi="số lần render" />: <b>{renders.current}</b></span></div>
    </div>
  );
});

type Kind = 'string' | 'object' | 'function';

function Page({ kind, stable }: { kind: Kind; stable: boolean }) {
  const [clicks, setClicks] = useState(0);
  const keptOptions = useMemo(() => ({ currency: 'VND' }), []);
  const keptOnBuy = useCallback(() => {}, []);
  const props: Props =
    kind === 'string' ? { title: 'Mugs' }
      : kind === 'object' ? { options: stable ? keptOptions : { currency: 'VND' } }
        : { onBuy: stable ? keptOnBuy : () => {} };
  return (
    <div className="fek08-box">
      <div className="fek08-head"><code>Page</code><span className="fek08-count"><T en="renders" vi="số lần render" />: <b>{clicks + 1}</b></span></div>
      <button type="button" className="sd-btn" onClick={() => setClicks(clicks + 1)}><T en="Re-render Page" vi="Cho Page render lại" /></button>
      <ProductList {...props} />
    </div>
  );
}

const CODE: Record<Kind, [string, string]> = {
  string: ['<ProductList title="Mugs" />', '<ProductList title="Mugs" />'],
  object: ["<ProductList options={{ currency: 'VND' }} />", "const options = useMemo(() => ({ currency: 'VND' }), []);\n<ProductList options={options} />"],
  function: ['<ProductList onBuy={() => buy()} />', 'const onBuy = useCallback(() => buy(), []);\n<ProductList onBuy={onBuy} />'],
};

export default function Fe08MemoDemo() {
  const [kind, setKind] = useState<Kind>('string');
  const [fix, setFix] = useState<'off' | 'on'>('off');
  const stable = fix === 'on';
  const broken = kind !== 'string' && !stable;
  return (
    <div className="fek">
      <Choice label="prop" value={kind} onChange={setKind} options={[{ value: 'string', en: 'String', vi: 'String' }, { value: 'object', en: 'Object', vi: 'Object' }, { value: 'function', en: 'Function', vi: 'Function' }]} />
      <Choice label="memoize" value={fix} onChange={setFix} options={[{ value: 'off', en: 'Off', vi: 'Tắt' }, { value: 'on', en: 'On', vi: 'Bật' }]} />
      <div className="fek-card"><pre>{CODE[kind][stable ? 1 : 0]}</pre></div>
      <Page key={`${kind}-${fix}`} kind={kind} stable={stable} />
      <p className={broken ? 'fek-note bad' : 'fek-note good'} aria-live="polite">
        {kind === 'string' && <T en="Press the button. The same string is equal every time, so memo skips the child. No memoizing is needed." vi="Bấm nút. Chuỗi giống nhau thì lần nào so cũng bằng, nên memo bỏ qua component con. Không cần memo gì thêm." />}
        {broken && <T en="Press the button. The prop is created anew in each render, so memo sees a change and the child renders every time." vi="Bấm nút. Prop được tạo mới mỗi lần render, memo thấy là đã đổi nên component con lần nào cũng render." />}
        {kind !== 'string' && stable && <T en="Press the button. The same reference is passed every time, so memo skips the child again." vi="Bấm nút. Lần nào cũng truyền đúng reference cũ, nên memo lại bỏ qua được component con." />}
      </p>
    </div>
  );
}
