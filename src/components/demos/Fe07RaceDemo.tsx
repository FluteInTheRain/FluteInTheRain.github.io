import { useEffect, useRef, useState } from 'react';
import { PEOPLE, type PersonId } from '../../utils/fe-react-hooks-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe07.css';

type Timers = Set<ReturnType<typeof setTimeout>>;

function Profile({ userId, useFlag, timers }: { userId: PersonId; useFlag: boolean; timers: Timers }) {
  const [profile, setProfile] = useState<PersonId | null>(null);
  const [waiting, setWaiting] = useState(0);
  useEffect(() => {
    let ignore = false;
    setWaiting((n) => n + 1);
    // a simulated request: like a real one, it keeps going after the effect is cleaned up
    const t = setTimeout(() => {
      timers.delete(t);
      setWaiting((n) => n - 1);
      if (!(useFlag && ignore)) setProfile(userId);
    }, PEOPLE[userId].ms);
    timers.add(t);
    return () => { ignore = true; };
  }, [userId, useFlag, timers]);
  const wrong = waiting === 0 && profile !== null && profile !== userId;
  return (
    <>
      <div className={wrong ? 'fek-card bad' : 'fek-card'}>
        <p><T en="Selected" vi="Đang chọn" />: <strong>{PEOPLE[userId].name}</strong></p>
        <p><T en="Profile on screen" vi="Hồ sơ đang hiện" />: <strong>{profile ? PEOPLE[profile].name : '·'}</strong></p>
        <p><T en="Requests on the way" vi="Request chưa về" />: {waiting}</p>
      </div>
      <p className={wrong ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {waiting > 0 && <T en="Waiting. An answers slowest, Chi fastest." vi="Đang chờ. An trả lời lâu nhất, Chi nhanh nhất." />}
        {wrong && <T en="The screen shows another person than the one selected: an older answer arrived last and won." vi="Màn hình hiện một người, còn đang chọn người khác: câu trả lời cũ về sau cùng và đã thắng." />}
        {waiting === 0 && !wrong && !useFlag && <T en="Press “An, then Chi at once” and wait two seconds. With no flag, the answer that arrives last wins." vi="Bấm “Bấm An rồi Chi ngay” và đợi hai giây. Không có cờ thì câu trả lời nào về sau cùng sẽ thắng." />}
        {waiting === 0 && !wrong && useFlag && <T en="Each run of the effect has its own ignore. Cleanup turned the old ones on, so only the request of the selected person may set the screen." vi="Mỗi lần effect chạy có một biến ignore riêng. Cleanup đã bật cờ của các lần cũ, nên chỉ request của người đang chọn mới được ghi lên màn hình." />}
      </p>
    </>
  );
}

export default function Fe07RaceDemo() {
  const [flag, setFlag] = useState<'no' | 'yes'>('no');
  const [userId, setUserId] = useState<PersonId>('binh');
  const [run, setRun] = useState(0);
  const [timers] = useState<Timers>(() => new Set());
  const auto = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => { if (auto.current) clearTimeout(auto.current); timers.forEach(clearTimeout); timers.clear(); };
  useEffect(() => stop, []);
  const reset = (next = flag) => { stop(); setFlag(next); setUserId('binh'); setRun(run + 1); };
  const quick = () => { setUserId('an'); auto.current = setTimeout(() => setUserId('chi'), 150); };
  return (
    <div className="fek">
      <Choice label="ignore" value={flag} onChange={reset} options={[{ value: 'no', en: 'No flag', vi: 'Không có cờ' }, { value: 'yes', en: 'Set in cleanup', vi: 'Bật trong cleanup' }]} />
      <div className="fek-card"><pre>{`useEffect(() => {
${flag === 'yes' ? '  let ignore = false;\n' : ''}  fetchProfile(userId).then((data) => {
    ${flag === 'yes' ? 'if (!ignore) setProfile(data);' : 'setProfile(data);'}
  });
${flag === 'yes' ? '  return () => { ignore = true; };\n' : ''}}, [userId]);`}</pre></div>
      <div className="fek-row">
        {(Object.keys(PEOPLE) as PersonId[]).map((id) => (
          <button key={id} type="button" className={id === userId ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={id === userId} onClick={() => setUserId(id)}>{PEOPLE[id].name} ({PEOPLE[id].ms / 1000}s)</button>
        ))}
        <button type="button" className="sd-btn" onClick={quick}><T en="An, then Chi at once" vi="Bấm An rồi Chi ngay" /></button>
        <button type="button" className="sd-btn" onClick={() => reset()}><T en="Reset" vi="Làm lại" /></button>
      </div>
      <Profile key={run} userId={userId} useFlag={flag === 'yes'} timers={timers} />
    </div>
  );
}
