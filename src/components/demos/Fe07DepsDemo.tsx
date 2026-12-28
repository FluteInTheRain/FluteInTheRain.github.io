import { useEffect, useState } from 'react';
import { createLog, type Log } from '../../utils/fe-react-hooks-demos.ts';
import { Choice, T } from './FeText.tsx';
import Fe07LogPanel from './Fe07LogPanel.tsx';
import '../../styles/fe07.css';

type Mode = 'none' | 'empty' | 'id' | 'options';

function Room({ roomId, dark, mode, log }: { roomId: number; dark: boolean; mode: Mode; log: Log }) {
  const options = { roomId }; // a new object on every render
  log.push(`render  roomId=${roomId}`); // a side effect in render, on purpose, only to show the order
  const deps = mode === 'none' ? undefined : mode === 'empty' ? [] : mode === 'id' ? [roomId] : [options];
  useEffect(() => {
    log.push(`setup   roomId=${roomId}`);
    return () => log.push(`cleanup roomId=${roomId}`);
  }, deps); // the parent gives a new key when `mode` changes, so the length never changes
  useEffect(() => log.flush());
  return <p><T en="Room" vi="Phòng" /> {roomId}, <T en="theme" vi="giao diện" /> {dark ? 'dark' : 'light'}</p>;
}

export default function Fe07DepsDemo() {
  const [log] = useState(() => createLog(10));
  const [mode, setMode] = useState<Mode>('id');
  const [roomId, setRoomId] = useState(1);
  const [dark, setDark] = useState(false);
  const [shown, setShown] = useState(true);
  useEffect(() => log.flush()); // for the cleanup of a removed Room
  const restart = (next: Mode) => { setMode(next); setRoomId(1); setDark(false); setShown(true); log.clear(); };
  return (
    <div className="fek">
      <Choice label="deps" value={mode} onChange={restart} options={[{ value: 'none', en: 'no array', vi: 'không có array' }, { value: 'empty', en: '[]', vi: '[]' }, { value: 'id', en: '[roomId]', vi: '[roomId]' }, { value: 'options', en: '[options]', vi: '[options]' }]} />
      <div className="fek-card"><pre>{`const options = { roomId };
useEffect(() => {
  log('setup', roomId);
  return () => log('cleanup', roomId);
}${mode === 'none' ? '' : mode === 'empty' ? ', []' : mode === 'id' ? ', [roomId]' : ', [options]'});`}</pre></div>
      <div className="fek-row">
        <button type="button" className="sd-btn" disabled={!shown} onClick={() => setRoomId(roomId + 1)}><T en="Next room" vi="Sang phòng kế" /></button>
        <button type="button" className="sd-btn" disabled={!shown} onClick={() => setDark(!dark)}><T en="Change theme" vi="Đổi giao diện" /></button>
        <button type="button" className="sd-btn" onClick={() => setShown(!shown)}>{shown ? <T en="Remove Room" vi="Gỡ Room" /> : <T en="Show Room" vi="Hiện Room" />}</button>
        <button type="button" className="sd-btn" onClick={log.clear}><T en="Clear log" vi="Xóa log" /></button>
      </div>
      <div className="fek-cols two">
        <div className="fek-card">{shown ? <Room key={mode} roomId={roomId} dark={dark} mode={mode} log={log} /> : <p><T en="Room is not on screen" vi="Room không còn trên màn hình" /></p>}</div>
        <Fe07LogPanel log={log} />
      </div>
      <p className={mode === 'options' || mode === 'empty' ? 'fek-note bad' : 'fek-note'} aria-live="polite">
        {mode === 'none' && <T en="No array: cleanup and setup run after every render, the theme change included." vi="Không có array: render xong lần nào cũng cleanup rồi setup, kể cả khi chỉ đổi giao diện." />}
        {mode === 'empty' && <T en="[]: one setup when Room appears and one cleanup when it is removed. After Next room the effect still belongs to room 1, which is a bug here." vi="[]: setup một lần khi Room xuất hiện, cleanup một lần khi Room bị gỡ. Sang phòng khác rồi mà effect vẫn đang gắn với phòng 1, ở đây như vậy là bug." />}
        {mode === 'id' && <T en="[roomId]: a new room runs the old cleanup, then the new setup. A theme change renders Room and leaves the effect alone." vi="[roomId]: đổi phòng thì chạy cleanup cũ rồi setup mới. Đổi giao diện thì Room render lại nhưng effect đứng yên." />}
        {mode === 'options' && <T en="[options]: the object is new on every render, so Object.is always finds a change. Change the theme and watch the effect run again." vi="[options]: mỗi lần render là một object mới, nên Object.is lúc nào cũng thấy khác. Đổi giao diện rồi xem effect chạy lại." />}
      </p>
    </div>
  );
}
