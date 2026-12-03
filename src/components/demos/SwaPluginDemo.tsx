import React, { useEffect, useId, useState } from 'react';
import {
  DEVICES,
  HELPER,
  INCOMING,
  LINES_PER_BRANCH,
  addByCoreEdit,
  assess,
  coreChurn,
  ifElseLines,
  initialState,
  pluginFor,
  registerPlugin,
  type DeviceId,
  type State,
} from './swa-pipeline-model';

// "Add a device model" (arch-pipeline-and-microkernel). Going Green receives devices; three models are
// handled by branches in the core's if/else chain. Four new models arrive. For each one the reader picks
// the way: edit the core chain (one more branch) or write a plug-in (one registry entry, no core edit).
// The demo counts core edits, core lines and the models whose code sits in the file that changed, and
// shows a bar of lines added to the core. A tick box makes new plug-ins need screen-check version 2
// while version 1 is installed: the registry reports the clash and rejects the plug-in. All logic:
// swa-pipeline-model.ts. No randomness. Controls stay hidden until hydration, so without JavaScript the
// reader sees the starting table and counts with no dead buttons.

type Note =
  | { kind: 'core'; touched: number; device: DeviceId }
  | { kind: 'plugin'; device: DeviceId }
  | { kind: 'clash'; device: DeviceId }
  | null;

const devName = (id: DeviceId) => DEVICES.find((d) => d.id === id)!;
const nextOpen = (s: State, from: DeviceId): DeviceId => INCOMING.find((id) => id !== from && !assess(s, id).ok) ?? from;

function L({ en, vi }: { en: string; vi: string }) {
  return (
    <>
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </>
  );
}

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

export default function SwaPluginDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [state, setState] = useState<State>(initialState());
  const [picked, setPicked] = useState<DeviceId>(INCOMING[0]);
  const [clash, setClash] = useState(false);
  const [note, setNote] = useState<Note>(null);

  const churn = coreChurn(state);
  const handled = assess(state, picked).ok;
  const maxLines = ifElseLines(INCOMING.length);

  const byCore = () => {
    const r = addByCoreEdit(state, picked);
    if (!r.ok) return;
    setState(r.state);
    setNote({ kind: 'core', touched: r.modelsTouched, device: picked });
    setPicked(nextOpen(r.state, picked));
  };
  const byPlugin = () => {
    const r = registerPlugin(state, pluginFor(picked, clash));
    if (!r.ok) {
      if (r.reason === 'dependency-clash') setNote({ kind: 'clash', device: picked });
      return;
    }
    setState(r.state);
    setNote({ kind: 'plugin', device: picked });
    setPicked(nextOpen(r.state, picked));
  };
  const reset = () => {
    setState(initialState());
    setPicked(INCOMING[0]);
    setClash(false);
    setNote(null);
  };

  const ids = { pick: `${uid}-p`, bar: `${uid}-b` };
  const BW = 480;
  const barEn = `Lines added to the core so far: ${churn.lines} of the ${maxLines} that four if/else branches would add. Plug-ins installed: ${state.plugins.length}.`;
  const barVi = `Số dòng đã thêm vào lõi: ${churn.lines} trên ${maxLines} dòng mà bốn nhánh if/else sẽ thêm. Số plug-in đã cài: ${state.plugins.length}.`;

  return (
    <div className="swapg">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={ids.pick} en="Which new model to add" vi="Chọn model mới cần thêm" />
          <div className="sd-group" role="group" aria-labelledby={ids.pick}>
            {INCOMING.map((id) => (
              <button key={id} type="button" className={picked === id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={picked === id} onClick={() => setPicked(id)}>
                {devName(id).en}
              </button>
            ))}
          </div>
        </div>
        <div className="sd-controls">
          <button type="button" className="sd-btn" onClick={byCore} disabled={handled}>
            <L en="Edit the core chain" vi="Sửa chuỗi if/else trong lõi" />
          </button>
          <button type="button" className="sd-btn" onClick={byPlugin} disabled={handled}>
            <L en="Write a plug-in" vi="Viết một plug-in" />
          </button>
          <button type="button" className="sd-btn" onClick={reset}>
            <L en="Start over" vi="Làm lại từ đầu" />
          </button>
        </div>
        <label className="swapg-check">
          <input type="checkbox" checked={clash} onChange={(e) => {
              setClash(e.target.checked);
              setNote(null);
            }} />
          <span>
            <L
              en={`New plug-ins need ${HELPER.name} version ${HELPER.wanted}, but version ${HELPER.installed} is installed`}
              vi={`Plug-in mới cần ${HELPER.name} bản ${HELPER.wanted}, nhưng đang cài bản ${HELPER.installed}`}
            />
          </span>
        </label>
      </div>

      <table className="swapg-table">
        <thead>
          <tr>
            <th>
              <L en="Model" vi="Model" />
            </th>
            <th>
              <L en="Kind" vi="Loại" />
            </th>
            <th>
              <L en="Who assesses it" vi="Ai đánh giá nó" />
            </th>
          </tr>
        </thead>
        <tbody>
          {DEVICES.map((d) => {
            const a = assess(state, d.id);
            return (
              <tr key={d.id} className={a.ok ? undefined : 'is-none'}>
                <td>{d.en}</td>
                <td>
                  <L en={d.kindEn} vi={d.kindVi} />
                </td>
                <td>
                  {a.ok && a.handledBy === 'core' && <L en="a branch in the core chain" vi="một nhánh trong chuỗi if/else của lõi" />}
                  {a.ok && a.handledBy === 'plugin' && <L en={`plug-in assess-${d.id}`} vi={`plug-in assess-${d.id}`} />}
                  {!a.ok && <L en="no handler yet: the core refuses it" vi="chưa có ai lo: lõi từ chối nhận" />}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>{churn.edits}</b>
          <span>
            <L en="edits to the core" vi="lần sửa lõi" />
          </span>
        </div>
        <div className={churn.lines > 0 ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>{churn.lines}</b>
          <span>
            <L en="lines added to the core" vi="dòng đã thêm vào lõi" />
          </span>
        </div>
        <div className="sd-stat">
          <b>{state.plugins.length}</b>
          <span>
            <L en="plug-ins installed" vi="plug-in đã cài" />
          </span>
        </div>
        <div className="sd-stat">
          <b>{note?.kind === 'core' ? note.touched : note?.kind === 'plugin' ? 1 : '-'}</b>
          <span>
            <L en="models touched by the last change" vi="model bị đụng tới ở lần thay đổi gần nhất" />
          </span>
        </div>
      </div>

      <div className="swapg-chart-wrap">
        <Sr id={ids.bar} en={barEn} vi={barVi} />
        <svg viewBox={`0 0 ${BW + 8} 44`} className="swapg-chart" role="img" aria-labelledby={ids.bar}>
          <rect x={4} y={8} width={BW} height={16} className="swapg-track" />
          <rect x={4} y={8} width={(churn.lines / maxLines) * BW} height={16} className="swapg-fill" />
          <text x={4} y={40}>
            <tspan data-lang-en>core lines added, out of {maxLines} if four branches were added</tspan>
            <tspan data-lang-vi>dòng thêm vào lõi, trên {maxLines} dòng nếu thêm bốn nhánh</tspan>
          </text>
        </svg>
      </div>

      <p className={note?.kind === 'clash' ? 'swapg-verdict is-bad' : 'swapg-verdict'}>
        {note === null && (
          <L
            en={`Four new models have no handler. Say each if/else branch adds ${LINES_PER_BRANCH} lines to the core. Pick a model, then pick a way.`}
            vi={`Bốn model mới chưa có ai lo. Giả sử mỗi nhánh if/else thêm ${LINES_PER_BRANCH} dòng vào lõi. Chọn một model, rồi chọn cách thêm.`}
          />
        )}
        {note?.kind === 'core' && (
          <L
            en={`${devName(note.device).en} is a new branch in the core. ${note.touched} models now share the code you just changed, so all ${note.touched} need testing again.`}
            vi={`${devName(note.device).en} là một nhánh mới trong lõi. ${note.touched} model giờ dùng chung đoạn code bạn vừa sửa, nên cả ${note.touched} đều phải test lại.`}
          />
        )}
        {note?.kind === 'plugin' && (
          <L
            en={`assess-${note.device} is now in the registry. The core was not edited, and only ${devName(note.device).en} is affected.`}
            vi={`assess-${note.device} đã nằm trong registry. Lõi không bị sửa, và chỉ ${devName(note.device).en} bị ảnh hưởng.`}
          />
        )}
        {note?.kind === 'clash' && (
          <L
            en={`Rejected: assess-${note.device} needs ${HELPER.name} ${HELPER.wanted}, but the registry has version ${HELPER.installed}. Untick the box, or upgrade ${HELPER.name} for every plug-in at once.`}
            vi={`Bị từ chối: assess-${note.device} cần ${HELPER.name} bản ${HELPER.wanted}, nhưng registry đang có bản ${HELPER.installed}. Bỏ tick ô trên, hoặc nâng ${HELPER.name} cho mọi plug-in cùng lúc.`}
          />
        )}
      </p>
    </div>
  );
}
