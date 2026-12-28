import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { T } from './FeText.tsx';
import '../../styles/fe06.css';

/** Counts the commits of the component that calls it, and flashes its box. Writes to the DOM, so it causes no render. */
function useFlash() {
  const box = useRef<HTMLDivElement>(null);
  const out = useRef<HTMLElement>(null);
  const renders = useRef(0);
  useLayoutEffect(() => {
    renders.current++;
    if (out.current) out.current.textContent = String(renders.current);
    box.current?.classList.add('hit');
    const timer = setTimeout(() => box.current?.classList.remove('hit'), 700);
    return () => clearTimeout(timer);
  });
  return { box, out };
}

const Box = ({ name, flash, children }: { name: string; flash: ReturnType<typeof useFlash>; children?: ReactNode }) => (
  <div className="fek06-box" ref={flash.box}>
    <div className="fek06-head">
      <code>{name}</code>
      <span className="fek06-count"><T en="renders:" vi="số lần render:" /> <b ref={flash.out}>1</b></span>
    </div>
    {children}
  </div>
);

const Bump = ({ onClick, value }: { onClick: () => void; value: number }) => (
  <button type="button" className="sd-btn" onClick={onClick}><T en="Change my state" vi="Đổi state của tôi" /> ({value})</button>
);

const Row = () => <Box name="Row" flash={useFlash()} />;
const Passed = () => <Box name="Help (children)" flash={useFlash()} />;

const Cart = ({ children }: { children: ReactNode }) => {
  const [n, setN] = useState(0);
  const flash = useFlash();
  return (
    <Box name="Cart" flash={flash}>
      <div className="fek-row">
        <Bump value={n} onClick={() => setN(n + 1)} />
        <button type="button" className="sd-btn" onClick={() => setN(n)}><T en="Set the same value" vi="Set lại giá trị cũ" /></button>
      </div>
      <div className="fek06-inner">
        <Row />
        {children}
      </div>
    </Box>
  );
};

const Search = () => {
  const [n, setN] = useState(0);
  return <Box name="Search" flash={useFlash()}><Bump value={n} onClick={() => setN(n + 1)} /></Box>;
};

const Shop = () => {
  const [n, setN] = useState(0);
  return (
    <Box name="Shop" flash={useFlash()}>
      <Bump value={n} onClick={() => setN(n + 1)} />
      <Cart><Passed /></Cart>
      <Search />
    </Box>
  );
};

type Last = 'none' | 'shop' | 'cart' | 'same' | 'search';
const NOTE: Record<Last, { en: string; vi: string }> = {
  none: { en: 'Shop renders Cart, Search and Help; Cart renders Row. Change a state and watch which boxes light up.', vi: 'Shop render Cart, Search và Help; còn Cart render Row. Đổi một state rồi xem ô nào sáng lên.' },
  shop: { en: 'Shop changed, so everything it renders ran again, though no child received new data.', vi: 'State của Shop đổi nên mọi thứ nó render đều chạy lại, dù chẳng con nào nhận dữ liệu mới.' },
  cart: { en: 'Cart and Row ran. Help did not: Shop created that element and Shop did not run. Shop and Search stayed still.', vi: 'Cart và Row chạy lại. Help thì không: element đó do Shop tạo, mà Shop không chạy. Shop và Search đứng yên.' },
  same: { en: 'Same value by Object.is, so the children are skipped and no count goes up. React may call Cart itself once before stopping.', vi: 'Giá trị y cũ theo Object.is, nên các con được bỏ qua và không số nào tăng. React vẫn có thể gọi riêng Cart một lần rồi mới dừng.' },
  search: { en: 'Only Search ran. Its parent and its sibling are not affected.', vi: 'Chỉ Search chạy lại. Cha và anh em của nó không bị ảnh hưởng.' },
};
const which = (target: HTMLElement): Last | null => {
  const button = target.closest('button');
  if (!button) return null;
  const owner = button.closest('.fek06-box')?.querySelector('code')?.textContent;
  if (owner === 'Cart') return button === button.parentElement?.lastElementChild ? 'same' : 'cart';
  return owner === 'Search' ? 'search' : 'shop';
};

export default function Fe06TreeDemo() {
  const [run, setRun] = useState(0);
  const note = useRef<HTMLParagraphElement>(null);
  // The note is switched by hand: keeping it in state here would render the whole tree on every click.
  const show = (last: Last) => note.current?.querySelectorAll<HTMLElement>('[data-case]').forEach((s) => { s.hidden = s.dataset.case !== last; });
  return (
    <div className="fek">
      <div key={run} onClick={(e) => { const last = which(e.target as HTMLElement); if (last) show(last); }}>
        <Shop />
      </div>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => { setRun(run + 1); show('none'); }}><T en="Reset counts" vi="Đếm lại từ đầu" /></button>
      </div>
      <p className="fek-note" aria-live="polite" ref={note}>
        {(Object.keys(NOTE) as Last[]).map((k) => <span key={k} data-case={k} hidden={k !== 'none'}><T {...NOTE[k]} /></span>)}
      </p>
    </div>
  );
}
