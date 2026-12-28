import { createContext, memo, useContext, useMemo, useRef, useState } from 'react';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe08.css';

const UserContext = createContext({ name: 'Lan' });

// Writing to a ref while rendering is impure. It is done here only to show how often each part really renders.
function useRenders() {
  const count = useRef(0);
  count.current += 1;
  return count.current;
}

const Line = ({ name, renders, children }: { name: string; renders: number; children: React.ReactNode }) => (
  <div className="fek08-box">
    <div className="fek08-head"><code>{name}</code><span className="fek08-count"><T en="renders" vi="số lần render" />: <b>{renders}</b></span></div>
    <p className="fek08-small">{children}</p>
  </div>
);

const Greeting = memo(function Greeting() {
  const user = useContext(UserContext);
  return <Line name="Greeting (memo)" renders={useRenders()}><T en="reads the context: Hi," vi="có đọc context: Chào" /> {user.name}</Line>;
});

const Logo = memo(function Logo() {
  return <Line name="Logo (memo)" renders={useRenders()}><T en="does not read the context" vi="không đọc context" /></Line>;
});

function Shop({ stable }: { stable: boolean }) {
  const [name, setName] = useState('Lan');
  const [cart, setCart] = useState(0);
  const memoized = useMemo(() => ({ name }), [name]);
  const value = stable ? memoized : { name };
  return (
    <UserContext value={value}>
      <div className="fek-row">
        <button type="button" className="sd-btn" onClick={() => setCart(cart + 1)}><T en="Add to cart" vi="Thêm vào giỏ" /> ({cart})</button>
        <button type="button" className="sd-btn" onClick={() => setName(name === 'Lan' ? 'Minh' : 'Lan')}><T en="Change user" vi="Đổi người dùng" /></button>
      </div>
      <Greeting />
      <Logo />
    </UserContext>
  );
}

export default function Fe08ContextDemo() {
  const [mode, setMode] = useState<'inline' | 'memo'>('inline');
  return (
    <div className="fek">
      <Choice label="value" value={mode} onChange={setMode} options={[{ value: 'inline', en: '{ name }, new each render', vi: '{ name }, mới mỗi lần render' }, { value: 'memo', en: 'useMemo', vi: 'useMemo' }]} />
      <Shop key={mode} stable={mode === 'memo'} />
      <p className={mode === 'inline' ? 'fek-note bad' : 'fek-note good'} aria-live="polite">
        {mode === 'inline'
          ? <T en="Press “Add to cart”. The cart is not in the context, yet Greeting renders again, memo or not, because the value is a new object." vi="Bấm “Thêm vào giỏ”. Giỏ không nằm trong context mà Greeting vẫn render, có memo cũng vậy, vì value là object mới." />
          : <T en="“Add to cart” leaves both children alone. “Change user” renders Greeting only, because it reads the context." vi="“Thêm vào giỏ” không động tới hai component con. “Đổi người dùng” chỉ làm Greeting render, vì nó đọc context." />}
      </p>
    </div>
  );
}
