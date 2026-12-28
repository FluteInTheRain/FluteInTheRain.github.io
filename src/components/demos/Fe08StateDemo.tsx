import { useRef, useState } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe08.css';

// Writing to a ref while rendering is impure. It is done here only to show how often each part really renders.
function useRenders() {
  const count = useRef(0);
  count.current += 1;
  return count.current;
}

function Box({ name, children, renders }: { name: string; children?: React.ReactNode; renders: number }) {
  return (
    <div className="fek08-box">
      <div className="fek08-head"><code>{name}</code><span className="fek08-count"><T en="renders" vi="số lần render" />: <b>{renders}</b></span></div>
      {children}
    </div>
  );
}

const PRODUCTS = ['Blue mug', 'Green mug', 'Teapot'];

function Header() {
  return <Box name="Header" renders={useRenders()} />;
}
function Products() {
  return <Box name="ProductList" renders={useRenders()}><p className="fek08-small">{PRODUCTS.join(' · ')}</p></Box>;
}
function Field({ text, onText }: { text: string; onText: (v: string) => void }) {
  return <label className="fek-input"><T en="Search" vi="Tìm kiếm" /><input value={text} onChange={(e) => onText(e.target.value)} autoComplete="off" spellCheck={false} /></label>;
}
function OwnField() {
  const [text, setText] = useState('');
  return <Box name="SearchBox" renders={useRenders()}><Field text={text} onText={setText} /></Box>;
}
function LiftedField({ text, onText }: { text: string; onText: (v: string) => void }) {
  return <Box name="SearchBox" renders={useRenders()}><Field text={text} onText={onText} /></Box>;
}

function StateInPage() {
  const [text, setText] = useState('');
  return (
    <Box name="Page" renders={useRenders()}>
      <Header />
      <LiftedField text={text} onText={setText} />
      <Products />
    </Box>
  );
}
function StateInBox() {
  return (
    <Box name="Page" renders={useRenders()}>
      <Header />
      <OwnField />
      <Products />
    </Box>
  );
}

export default function Fe08StateDemo() {
  const [where, setWhere] = useState<'page' | 'box'>('page');
  return (
    <div className="fek">
      <Choice label="useState" value={where} onChange={setWhere} options={[{ value: 'page', en: 'In Page', vi: 'Đặt ở Page' }, { value: 'box', en: 'In SearchBox', vi: 'Đặt ở SearchBox' }]} />
      {where === 'page' ? <StateInPage key="page" /> : <StateInBox key="box" />}
      <p className={where === 'page' ? 'fek-note bad' : 'fek-note good'} aria-live="polite">
        {where === 'page'
          ? <T en="Type a few letters. Page owns the text, so each letter renders Page, Header, SearchBox and ProductList." vi="Gõ vài chữ. Chữ do Page giữ, nên mỗi phím làm Page, Header, SearchBox và ProductList cùng render." />
          : <T en="Type a few letters. SearchBox owns the text, so only its own counter goes up." vi="Gõ vài chữ. Chữ do SearchBox giữ, nên chỉ số của nó tăng." />}
      </p>
    </div>
  );
}
