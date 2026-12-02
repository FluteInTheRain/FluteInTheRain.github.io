import React, { useEffect, useId, useState } from 'react';
import {
  LAB_LAYERS,
  LOG_LOOKUPS,
  LOG_ORDERING,
  canCall,
  sinkholeRatio,
  sinkholeVerdict,
  skippedLayers,
  skippingCalls,
  startingMarks,
  type LabLayerId,
  type Request,
} from './swa-layered-model';

// "Count the pass-through requests" (arch-layered-and-modular-monolith). Part 1: a fixed log of 30
// requests to the Silicon Sandwiches site. Each line says what the Business layer did; the reader
// ticks the ones that only pass through. The strip, the share and the verdict band follow the
// authors' rule of thumb (about 20% is normal, about 80% says the style does not fit). Part 2: open
// a layer on purpose and see which calls become legal. Logic: swa-layered-model.ts. No randomness;
// the controls stay hidden until hydration, so without JavaScript the reader sees the first log with
// its starting marks and the first lab frame, with no dead controls.

type LogId = 'ordering' | 'lookups';
const LOGS: Record<LogId, { log: Request[]; en: string; vi: string }> = {
  ordering: { log: LOG_ORDERING, en: 'A normal ordering day', vi: 'Một ngày đặt hàng bình thường' },
  lookups: { log: LOG_LOOKUPS, en: 'A day of mostly look-ups', vi: 'Một ngày chủ yếu là xem thông tin' },
};

const LAYER_NAME = (id: LabLayerId) => LAB_LAYERS.find((l) => l.id === id)!;
const CALL_ROWS: [LabLayerId, LabLayerId][] = [
  ['presentation', 'business'],
  ['business', 'services'],
  ['business', 'persistence'],
  ['presentation', 'services'],
  ['presentation', 'persistence'],
];

const BW = 600;
const CELL = BW / 30;

function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

const pct = (r: number, lang: 'en' | 'vi') => `${Math.round(r * 100).toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN')}%`;

export default function SwaSinkholeDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [logId, setLogId] = useState<LogId>('ordering');
  const [marks, setMarks] = useState<boolean[]>(startingMarks(LOG_ORDERING));
  const [open, setOpen] = useState<LabLayerId[]>(['services']);

  const { log } = LOGS[logId];
  const passed = marks.filter(Boolean).length;
  const ratio = sinkholeRatio(marks);
  const verdict = sinkholeVerdict(marks);

  const pickLog = (id: LogId) => {
    setLogId(id);
    setMarks(startingMarks(LOGS[id].log));
  };
  const toggleMark = (i: number) => setMarks(marks.map((m, j) => (j === i ? !m : m)));
  const toggleOpen = (id: LabLayerId) => setOpen(open.includes(id) ? open.filter((x) => x !== id) : [...open, id]);

  const skips = skippingCalls(open);
  const skipped = skippedLayers(open);

  const bandY = 28;
  const markerX = ratio * BW;
  const lab = { logs: `${uid}-l`, strip: `${uid}-s`, band: `${uid}-b`, open: `${uid}-o` };

  const stripEn = `A strip of ${log.length} squares, one per request: ${passed} are marked as passing through, ${log.length - passed} do real work in the Business layer.`;
  const stripVi = `Dải ${log.length} ô vuông, mỗi ô là một request: ${passed} ô được đánh dấu là chỉ đi xuyên qua, ${log.length - passed} ô được xử lý thật ở tầng Business.`;
  const bandEn = `Verdict band from 0 to 100 percent: up to 20 percent is fine, 20 to 80 is watch, 80 and above is the wrong style. This log is at ${pct(ratio, 'en')}.`;
  const bandVi = `Thang đánh giá từ 0 đến 100 phần trăm: đến 20 phần trăm là ổn, từ 20 đến 80 là cần để ý, từ 80 trở lên là sai kiểu kiến trúc. Log này ở mức ${pct(ratio, 'vi')}.`;

  return (
    <div className="swask">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <Sr id={lab.logs} en="Which day's log to count" vi="Chọn log của ngày nào để đếm" />
          <div className="sd-group" role="group" aria-labelledby={lab.logs}>
            {(Object.keys(LOGS) as LogId[]).map((id) => (
              <button key={id} type="button" className={logId === id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={logId === id} onClick={() => pickLog(id)}>
                <span data-lang-en>{LOGS[id].en}</span>
                <span data-lang-vi>{LOGS[id].vi}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="swask-hint">
        <span data-lang-en>Each line is one request and what the Business layer did with it. {mounted ? 'Untick any line where you think Business did real work.' : 'Lines marked "passes through" did nothing in the middle layer.'}</span>
        <span data-lang-vi>Mỗi dòng là một request và việc tầng Business đã làm với nó. {mounted ? 'Bỏ tick ở dòng nào bạn nghĩ tầng Business đã làm việc thật.' : 'Dòng ghi "chỉ đi xuyên qua" nghĩa là tầng giữa không làm gì.'}</span>
      </p>
      <ul className="swask-log">
        {log.map((r, i) => (
          <li key={`${logId}-${r.id}`} className={marks[i] ? 'is-pass' : undefined}>
            {mounted ? (
              <label>
                <input type="checkbox" checked={marks[i]} onChange={() => toggleMark(i)} />
                <span>
                  <span data-lang-en>{r.en}</span>
                  <span data-lang-vi>{r.vi}</span>
                </span>
              </label>
            ) : (
              <span>
                <span data-lang-en>{r.en}</span>
                <span data-lang-vi>{r.vi}</span>
                {marks[i] && (
                  <span className="swask-tag">
                    <span data-lang-en> (passes through)</span>
                    <span data-lang-vi> (chỉ đi xuyên qua)</span>
                  </span>
                )}
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="swask-chart-wrap">
        <Sr id={lab.strip} en={stripEn} vi={stripVi} />
        <svg viewBox={`0 0 ${BW + 8} 40`} className="swask-chart" role="img" aria-labelledby={lab.strip}>
          {marks.map((m, i) => (
            <rect key={i} x={4 + i * CELL + 1} y={6} width={CELL - 2} height={26} rx={2} className={m ? 'swask-sq is-pass' : 'swask-sq'} />
          ))}
        </svg>
      </div>

      <div className="sd-stats">
        <div className="sd-stat">
          <b>
            {passed} / {log.length}
          </b>
          <span>
            <span data-lang-en>requests only pass through</span>
            <span data-lang-vi>request chỉ đi xuyên qua</span>
          </span>
        </div>
        <div className={verdict === 'wrong' ? 'sd-stat is-bad' : 'sd-stat'}>
          <b>
            <span data-lang-en>{pct(ratio, 'en')}</span>
            <span data-lang-vi>{pct(ratio, 'vi')}</span>
          </b>
          <span>
            <span data-lang-en>share of the log</span>
            <span data-lang-vi>tỷ lệ trong log</span>
          </span>
        </div>
      </div>

      <div className="swask-chart-wrap">
        <Sr id={lab.band} en={bandEn} vi={bandVi} />
        <svg viewBox={`0 0 ${BW + 8} 84`} className="swask-chart" role="img" aria-labelledby={lab.band}>
          <rect x={4} y={bandY} width={0.2 * BW} height={22} className="swask-zone is-fine" />
          <rect x={4 + 0.2 * BW} y={bandY} width={0.6 * BW} height={22} className="swask-zone is-watch" />
          <rect x={4 + 0.8 * BW} y={bandY} width={0.2 * BW} height={22} className="swask-zone is-wrong" />
          <text x={4 + 0.1 * BW} y={bandY + 16} textAnchor="middle" className="swask-zone-label">
            <tspan data-lang-en>normal</tspan>
            <tspan data-lang-vi>bình thường</tspan>
          </text>
          <text x={4 + 0.5 * BW} y={bandY + 16} textAnchor="middle" className="swask-zone-label">
            <tspan data-lang-en>watch it</tspan>
            <tspan data-lang-vi>cần để ý</tspan>
          </text>
          <text x={4 + 0.9 * BW} y={bandY + 16} textAnchor="middle" className="swask-zone-label">
            <tspan data-lang-en>wrong style</tspan>
            <tspan data-lang-vi>sai kiểu</tspan>
          </text>
          <text x={4 + 0.2 * BW} y={bandY + 40} textAnchor="middle" className="swask-tick">20%</text>
          <text x={4 + 0.8 * BW} y={bandY + 40} textAnchor="middle" className="swask-tick">80%</text>
          <polygon points={`${4 + markerX},${bandY - 2} ${4 + markerX - 7},${bandY - 14} ${4 + markerX + 7},${bandY - 14}`} className={verdict === 'wrong' ? 'swask-marker is-wrong' : 'swask-marker'} />
        </svg>
      </div>

      <p className={verdict === 'wrong' ? 'swask-verdict is-bad' : 'swask-verdict'}>
        {verdict === 'none' && (
          <>
            <span data-lang-en>The log is empty, so there is nothing to measure.</span>
            <span data-lang-vi>Log trống nên chưa có gì để đo.</span>
          </>
        )}
        {verdict === 'fine' && (
          <>
            <span data-lang-en>{pct(ratio, 'en')} pass through. That is at or below the usual 20%, so layers fit the traffic.</span>
            <span data-lang-vi>{pct(ratio, 'vi')} chỉ đi xuyên qua. Mức này bằng hoặc dưới ngưỡng 20% thường gặp, nên kiểu tầng vẫn hợp với lưu lượng.</span>
          </>
        )}
        {verdict === 'watch' && (
          <>
            <span data-lang-en>{pct(ratio, 'en')} pass through. That is above the usual 20% but below 80%: keep counting, and ask which layers could be opened.</span>
            <span data-lang-vi>{pct(ratio, 'vi')} chỉ đi xuyên qua. Mức này cao hơn 20% thường gặp nhưng chưa tới 80%: cứ tiếp tục đếm, và cân nhắc mở bớt tầng nào.</span>
          </>
        )}
        {verdict === 'wrong' && (
          <>
            <span data-lang-en>{pct(ratio, 'en')} pass through. At about 80% or more, the authors say layers are the wrong style for this traffic, or the layers should be opened.</span>
            <span data-lang-vi>{pct(ratio, 'vi')} chỉ đi xuyên qua. Từ khoảng 80% trở lên, các tác giả cho rằng kiểu tầng không hợp với lưu lượng này, hoặc nên mở bớt tầng.</span>
          </>
        )}
      </p>

      <fieldset className="swask-lab">
        <legend>
          <span data-lang-en>Open a layer on purpose</span>
          <span data-lang-vi>Chủ động mở một tầng</span>
        </legend>
        <div hidden={!mounted}>
          <Sr id={lab.open} en="Which layers are open" vi="Những tầng nào đang mở" />
          <div className="sd-group" role="group" aria-labelledby={lab.open}>
            {LAB_LAYERS.filter((l) => l.id === 'business' || l.id === 'services').map((l) => (
              <button key={l.id} type="button" className={open.includes(l.id) ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={open.includes(l.id)} onClick={() => toggleOpen(l.id)}>
                <span data-lang-en>{l.en} is {open.includes(l.id) ? 'open' : 'closed'}</span>
                <span data-lang-vi>{l.vi} đang {open.includes(l.id) ? 'mở' : 'đóng'}</span>
              </button>
            ))}
          </div>
        </div>
        <table className="swask-table">
          <thead>
            <tr>
              <th>
                <span data-lang-en>A call from … to …</span>
                <span data-lang-vi>Lời gọi từ … tới …</span>
              </th>
              <th>
                <span data-lang-en>Allowed?</span>
                <span data-lang-vi>Được phép?</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {CALL_ROWS.map(([f, t]) => {
              const ok = canCall(f, t, open);
              return (
                <tr key={`${f}-${t}`}>
                  <td>
                    {LAYER_NAME(f).en} → {LAYER_NAME(t).en}
                  </td>
                  <td className={ok ? 'is-ok' : 'is-no'}>
                    <span data-lang-en>{ok ? 'yes' : 'blocked'}</span>
                    <span data-lang-vi>{ok ? 'được' : 'bị chặn'}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className={skipped.includes('business') ? 'swask-verdict is-bad' : 'swask-verdict'}>
          {skips.length === 0 ? (
            <>
              <span data-lang-en>All layers are closed: every request has to walk through every layer, so any check in a layer is guaranteed to run. That is the price of the sinkhole above.</span>
              <span data-lang-vi>Mọi tầng đều đóng: request nào cũng phải đi qua từng tầng, nên check nào đặt trong một tầng chắc chắn được chạy. Cái giá của việc đó là sinkhole ở trên.</span>
            </>
          ) : (
            <>
              <span data-lang-en>
                {skips.length} {skips.length === 1 ? 'call now jumps' : 'calls now jump'} over a layer. Nothing a skipped layer ({skipped.map((id) => LAYER_NAME(id).en).join(', ')}) checks is guaranteed for those calls.
              </span>
              <span data-lang-vi>
                {skips.length} lời gọi giờ nhảy qua được một tầng. Mọi check nằm ở tầng bị bỏ qua ({skipped.map((id) => LAYER_NAME(id).vi).join(', ')}) không còn được đảm bảo cho những lời gọi đó.
              </span>
            </>
          )}
        </p>
      </fieldset>
    </div>
  );
}
