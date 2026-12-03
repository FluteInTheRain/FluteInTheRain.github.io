import React, { useEffect, useId, useState } from 'react';
import {
  AREAS,
  SCHEMA_SERVICES,
  TABLE_CHANGES,
  affectedServices,
  isLockedArea,
  tableChangeById,
  type LibraryMode,
  type TableChangeId,
} from './swa-servicebased-model';

// "Change a table: who gets redeployed?" (arch-service-based). The reader picks one table change and one
// way to package the table classes (one library for every table, or one library per schema area). The
// drawing shows the libraries on top and the six services under them; a service that must be rebuilt is
// framed in red. Logic: swa-servicebased-model.ts. Deterministic first render; controls stay hidden until
// hydration so without JavaScript the reader sees the starting drawing and the table.

const W = 640;
const SVC_W = 100;
const SVC_GAP = 8;
const LIB_W = 120;
const LIB_GAP = 10;

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export default function SwaSchemaDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [changeId, setChangeId] = useState<TableChangeId>('invoice');
  const [mode, setMode] = useState<LibraryMode>('one');

  const change = tableChangeById(changeId);
  const hit = affectedServices(change.area, mode);
  const other: LibraryMode = mode === 'one' ? 'perArea' : 'one';
  const otherHit = affectedServices(change.area, other);
  const total = SCHEMA_SERVICES.length;
  const locked = isLockedArea(change.area);

  const labels = { change: `${uid}-c`, mode: `${uid}-m`, chart: `${uid}-d` };
  const chartEn = `${mode === 'one' ? 'One entity library for all tables' : 'One entity library per area: ' + AREAS.map((a) => a.id).join(', ')}. The change "${change.en}" (${change.table}) forces ${hit.length} of ${total} services to be rebuilt and redeployed: ${hit.join(', ')}.`;
  const chartVi = `${mode === 'one' ? 'Một thư viện entity cho mọi bảng' : 'Mỗi vùng một thư viện entity: ' + AREAS.map((a) => a.id).join(', ')}. Thay đổi "${change.vi}" (${change.table}) buộc ${hit.length} trên ${total} service phải build và deploy lại: ${hit.join(', ')}.`;

  const H = 168;
  const svcX = (i: number) => 2 + i * (SVC_W + SVC_GAP);

  return (
    <div className="swasc">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={labels.change} en="Which table change to make" vi="Chọn thay đổi ở bảng" />
          <div className="sd-group swasc-wrap" role="group" aria-labelledby={labels.change}>
            {TABLE_CHANGES.map((c) => (
              <button key={c.id} type="button" className={changeId === c.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={changeId === c.id} onClick={() => setChangeId(c.id)}>
                <span data-lang-en>{c.en}</span>
                <span data-lang-vi>{c.vi}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="sd-controls">
          <Sr id={labels.mode} en="How the table classes are packaged" vi="Cách đóng gói các class bảng" />
          <div className="sd-group" role="group" aria-labelledby={labels.mode}>
            {(['one', 'perArea'] as LibraryMode[]).map((m) => (
              <button key={m} type="button" className={mode === m ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode === m} onClick={() => setMode(m)}>
                <span data-lang-en>{m === 'one' ? 'one library for every table' : 'one library per area'}</span>
                <span data-lang-vi>{m === 'one' ? 'một thư viện cho mọi bảng' : 'mỗi vùng một thư viện'}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="swasc-line">
        <span data-lang-en>
          <b>Change:</b> {change.en} (<code>{change.table}</code>).
        </span>
        <span data-lang-vi>
          <b>Thay đổi:</b> {change.vi} (<code>{change.table}</code>).
        </span>
      </p>

      <div className="swasc-chart-wrap">
        <Sr id={labels.chart} en={chartEn} vi={chartVi} />
        <svg viewBox={`0 0 ${W} ${H}`} className="swasc-chart" role="img" aria-labelledby={labels.chart}>
          {mode === 'one' ? (
            <g>
              <rect x={2} y={4} width={W - 4} height={44} rx={8} className="swasc-lib is-hit" />
              <text x={W / 2} y={31} textAnchor="middle" className="swasc-libname is-hit">
                <tspan data-lang-en>entity library: all tables</tspan>
                <tspan data-lang-vi>thư viện entity: mọi bảng</tspan>
              </text>
            </g>
          ) : (
            AREAS.map((a, i) => {
              const x = 2 + i * (LIB_W + LIB_GAP);
              const on = a.id === change.area;
              return (
                <g key={a.id}>
                  <rect x={x} y={4} width={LIB_W} height={44} rx={8} className={on ? 'swasc-lib is-hit' : 'swasc-lib'} />
                  <text x={x + LIB_W / 2} y={31} textAnchor="middle" className={on ? 'swasc-libname is-hit' : 'swasc-libname'}>
                    {a.id}
                    {isLockedArea(a.id) ? (
                      <>
                        {' '}
                        <tspan data-lang-en>(locked)</tspan>
                        <tspan data-lang-vi>(khóa)</tspan>
                      </>
                    ) : null}
                  </text>
                </g>
              );
            })
          )}
          <text x={W / 2} y={84} textAnchor="middle" className="swasc-note">
            <tspan data-lang-en>{hit.length === total ? 'every service links the changed library' : 'only these services link the changed library'}</tspan>
            <tspan data-lang-vi>{hit.length === total ? 'service nào cũng nạp thư viện vừa đổi' : 'chỉ những service này nạp thư viện vừa đổi'}</tspan>
          </text>
          {SCHEMA_SERVICES.map((s, i) => {
            const on = hit.includes(s.id);
            return (
              <g key={s.id}>
                <rect x={svcX(i)} y={104} width={SVC_W} height={56} rx={8} className={on ? 'swasc-svc is-hit' : 'swasc-svc'} />
                <text x={svcX(i) + SVC_W / 2} y={129} textAnchor="middle" className={on ? 'swasc-svcname is-hit' : 'swasc-svcname'}>
                  {s.id}
                </text>
                <text x={svcX(i) + SVC_W / 2} y={148} textAnchor="middle" className="swasc-note">
                  <tspan data-lang-en>{on ? 'redeploy' : 'untouched'}</tspan>
                  <tspan data-lang-vi>{on ? 'deploy lại' : 'không đụng'}</tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>
            {hit.length} / {total}
          </b>
          <span>
            <span data-lang-en>services redeployed</span>
            <span data-lang-vi>service phải deploy lại</span>
          </span>
        </div>
        <div className="sd-stat">
          <b>
            {otherHit.length} / {total}
          </b>
          <span>
            <span data-lang-en>with {other === 'one' ? 'one library for every table' : 'one library per area'}</span>
            <span data-lang-vi>nếu {other === 'one' ? 'một thư viện cho mọi bảng' : 'mỗi vùng một thư viện'}</span>
          </span>
        </div>
      </div>

      <p className={mode === 'one' && otherHit.length < hit.length ? 'swasc-verdict is-bad' : 'swasc-verdict'}>
        <span data-lang-en>
          {mode === 'one'
            ? `With one library for every table, this change redeploys ${hit.length} of ${total} services. With one library per area it would redeploy ${otherHit.length}.`
            : `With one library per area, this change redeploys ${hit.length} of ${total} ${plural(total, 'service', 'services')}. With one library for every table it would redeploy ${otherHit.length}.`}{' '}
          {locked
            ? 'The common area is used by every service, so it is locked in version control and only the database owners change it. Splitting libraries cannot help here.'
            : hit.length < total && mode === 'perArea'
              ? 'The services that never use this area stay as they are.'
              : ''}
        </span>
        <span data-lang-vi>
          {mode === 'one'
            ? `Với một thư viện cho mọi bảng, thay đổi này làm ${hit.length} trên ${total} service phải deploy lại. Với mỗi vùng một thư viện thì chỉ ${otherHit.length}.`
            : `Với mỗi vùng một thư viện, thay đổi này làm ${hit.length} trên ${total} service phải deploy lại. Với một thư viện cho mọi bảng thì là ${otherHit.length}.`}{' '}
          {locked
            ? 'Vùng common được mọi service dùng, nên bị khóa trong version control và chỉ chủ database mới được sửa. Tách thư viện không giúp được gì ở đây.'
            : hit.length < total && mode === 'perArea'
              ? 'Những service không dùng vùng này giữ nguyên.'
              : ''}
        </span>
      </p>

      <div className="swasc-table-wrap">
        <table className="swasc-table">
          <thead>
            <tr>
              <th>
                <span data-lang-en>Service</span>
                <span data-lang-vi>Service</span>
              </th>
              <th>
                <span data-lang-en>Table areas it uses</span>
                <span data-lang-vi>Vùng bảng nó dùng</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {SCHEMA_SERVICES.map((s) => (
              <tr key={s.id}>
                <td className={hit.includes(s.id) ? 'is-best' : undefined}>{s.id}</td>
                <td className={s.areas.includes(change.area) ? 'is-best' : undefined}>{s.areas.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
