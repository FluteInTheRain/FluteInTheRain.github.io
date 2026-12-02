import React, { useId, useState } from 'react';
import {
  BASE_EDGES,
  IMPORTS,
  IMPORT_IDS,
  checkRules,
  edgesFor,
  freeze,
  ratchet,
  type Comp,
  type Edge,
  type ImportId,
  type RuleId,
  type Violation,
} from './swa-fitness-model';

// "Accept the auto-import, watch the build": Going, Going, Gone components (Richards & Ford ch. 8,
// written as code names). The reader answers IDE-style auto-import prompts; three structure rules
// rerun like an ArchUnit-style test in the build. "Freeze" works like ArchUnit's FreezingArchRule.
// The logic lives in swa-fitness-model.ts (tested in src/utils/swa-fitness-model.test.ts).
// No randomness: server and client render the same first frame.

const W = 660;
const H = 330;
const BW = 156;
const BH = 40;
const POS: Record<Comp, { x: number; y: number }> = {
  BidCapture: { x: 20, y: 30 },
  AuctioneerCapture: { x: 20, y: 170 },
  BidTracker: { x: 252, y: 100 },
  BidStreamer: { x: 484, y: 30 },
  VideoStreamer: { x: 484, y: 170 },
  AuctionSession: { x: 252, y: 260 },
  Payment: { x: 484, y: 274 },
};

const PROMPTS: Record<ImportId, { en: string; vi: string }> = {
  'payment-receipt': {
    en: 'Needs the item name for the receipt.',
    vi: 'Cần tên món hàng để in lên biên lai.',
  },
  'streamer-echo': {
    en: 'Wants to show "bid received" a little sooner.',
    vi: 'Muốn báo "đã nhận giá" sớm hơn một chút.',
  },
  'tracker-closed': {
    en: 'Wants to reject bids after the hammer falls.',
    vi: 'Muốn từ chối các lượt đặt giá sau khi búa đã gõ.',
  },
  'video-overlay': {
    en: 'Wants to show the current high bid over the video.',
    vi: 'Muốn hiện giá cao nhất hiện tại đè lên video.',
  },
};

const RULES: Record<RuleId, { en: string; vi: string }> = {
  'no-cycles': { en: 'No cycles between components', vi: 'Không có vòng phụ thuộc giữa các component' },
  'streamers-read-only': {
    en: 'Streamers only read: they never import BidCapture or AuctioneerCapture',
    vi: 'Streamer chỉ đọc: không bao giờ import BidCapture hay AuctioneerCapture',
  },
  'payment-no-callback': { en: 'Payment never calls back into the auction', vi: 'Payment không bao giờ gọi ngược vào phiên đấu giá' },
};

function describe(v: Violation, lang: 'en' | 'vi'): string {
  if (v.rule === 'no-cycles') {
    if (v.comps.length === 2) {
      return lang === 'en' ? `${v.comps[0]} and ${v.comps[1]} depend on each other` : `${v.comps[0]} và ${v.comps[1]} phụ thuộc lẫn nhau`;
    }
    return lang === 'en' ? `${v.comps.join(', ')} form a loop` : `${v.comps.join(', ')} tạo thành một vòng`;
  }
  return lang === 'en' ? `${v.comps[0]} imports ${v.comps[1]}` : `${v.comps[0]} import ${v.comps[1]}`;
}

function geometry(e: Edge, offset: number) {
  const a = POS[e.from];
  const b = POS[e.to];
  let x1 = a.x + BW / 2;
  let y1 = a.y + BH / 2;
  let x2 = b.x + BW / 2;
  let y2 = b.y + BH / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  x1 += nx * offset; y1 += ny * offset; x2 += nx * offset; y2 += ny * offset;
  // clip each end to its box border (plus a small gap)
  const clip = (ux: number, uy: number) => Math.min((BW / 2 + 4) / Math.abs(ux || 1e-9), (BH / 2 + 4) / Math.abs(uy || 1e-9));
  const ux = dx / len;
  const uy = dy / len;
  const s = clip(ux, uy);
  const sx = x1 + ux * s;
  const sy = y1 + uy * s;
  const ex = x2 - ux * s;
  const ey = y2 - uy * s;
  const ang = Math.atan2(ey - sy, ex - sx);
  const h = 8;
  const p1 = [ex - h * Math.cos(ang - 0.45), ey - h * Math.sin(ang - 0.45)];
  const p2 = [ex - h * Math.cos(ang + 0.45), ey - h * Math.sin(ang + 0.45)];
  return {
    line: `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${(ex - 5 * Math.cos(ang)).toFixed(1)} ${(ey - 5 * Math.sin(ang)).toFixed(1)}`,
    head: `${ex.toFixed(1)},${ey.toFixed(1)} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`,
  };
}

const involves = (v: Violation, e: Edge) =>
  v.rule === 'no-cycles' ? v.comps.includes(e.from) && v.comps.includes(e.to) : v.comps[0] === e.from && v.comps[1] === e.to;

export default function SwaFitnessRulesDemo() {
  const graphLabel = `${useId()}-graph`;
  const [accepted, setAccepted] = useState<ImportId[]>([]);
  const [baseline, setBaseline] = useState<string[] | null>(null);

  const edges = edgesFor(accepted);
  const { results, buildPasses } = checkRules(edges, baseline);
  const fresh = results.flatMap((r) => r.fresh);
  const known = results.flatMap((r) => r.known);

  const toggle = (id: ImportId) => {
    const next = accepted.includes(id) ? accepted.filter((x) => x !== id) : [...accepted, id];
    setAccepted(next);
    if (baseline) setBaseline(ratchet(baseline, edgesFor(next)));
  };
  const toggleFreeze = () => setBaseline(baseline ? null : freeze(edges));

  const isImport = (e: Edge) => !BASE_EDGES.includes(e);
  const edgeClass = (e: Edge) => {
    if (fresh.some((v) => involves(v, e))) return 'swfr-edge is-bad';
    if (known.some((v) => involves(v, e))) return 'swfr-edge is-frozen';
    return isImport(e) ? 'swfr-edge is-new' : 'swfr-edge';
  };
  const hasReverse = (e: Edge) => edges.some((o) => o.from === e.to && o.to === e.from);
  const badComps = new Set(fresh.flatMap((v) => v.comps));

  return (
    <div className="swfr">
      <div className="swfr-prompts">
        {IMPORT_IDS.map((id) => {
          const on = accepted.includes(id);
          const e = IMPORTS[id];
          return (
            <div key={id} className={on ? 'swfr-prompt is-on' : 'swfr-prompt'}>
              <p className="swfr-prompt-file">
                <code>{e.from}</code>
              </p>
              <p className="swfr-prompt-text">
                <span data-lang-en>{PROMPTS[id].en} Import <code>{e.to}</code>?</span>
                <span data-lang-vi>{PROMPTS[id].vi} Import <code>{e.to}</code>?</span>
              </p>
              <button type="button" className={on ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={on} onClick={() => toggle(id)}>
                {on ? (
                  <>
                    <span data-lang-en>Imported (undo)</span>
                    <span data-lang-vi>Đã import (bỏ)</span>
                  </>
                ) : (
                  <>
                    <span data-lang-en>Yes, import</span>
                    <span data-lang-vi>Đồng ý import</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="swfr-graph-wrap">
        <span id={graphLabel} className="sr-only">
          <span data-lang-en>{`Seven auction components with ${edges.length} import arrows. ${fresh.length} rule violations fail the build, ${known.length} are frozen.`}</span>
          <span data-lang-vi>{`Bảy component của phiên đấu giá với ${edges.length} mũi tên import. ${fresh.length} vi phạm quy tắc làm build hỏng, ${known.length} vi phạm đã bị đóng băng.`}</span>
        </span>
        <svg viewBox={`0 0 ${W} ${H}`} className="swfr-graph" role="img" aria-labelledby={graphLabel}>
          {edges.map((e) => {
            const g = geometry(e, hasReverse(e) ? 6 : 0);
            return (
              <g key={`${e.from}>${e.to}`} className={edgeClass(e)}>
                <path d={g.line} />
                <polygon points={g.head} />
              </g>
            );
          })}
          {(Object.keys(POS) as Comp[]).map((c) => (
            <g key={c} className={badComps.has(c) ? 'swfr-box is-bad' : 'swfr-box'}>
              <rect x={POS[c].x} y={POS[c].y} width={BW} height={BH} rx="6" />
              <text x={POS[c].x + BW / 2} y={POS[c].y + 25} textAnchor="middle">{c}</text>
            </g>
          ))}
        </svg>
      </div>
      <p className="swfr-legend">
        <span data-lang-en>An arrow A → B means code in A imports B. Grey: today's code. Dark: an import you accepted. Red: breaks a rule. Dashed: a known, frozen violation.</span>
        <span data-lang-vi>Mũi tên A → B nghĩa là code trong A import B. Xám: code hiện tại. Đậm: import bạn vừa đồng ý. Đỏ: vi phạm quy tắc. Nét đứt: vi phạm cũ đã đóng băng.</span>
      </p>

      <div className="sd-controls">
        <div className="sd-group">
          <button type="button" className={baseline ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={!!baseline} onClick={toggleFreeze}>
            {baseline ? (
              <>
                <span data-lang-en>Frozen: {baseline.length} known violation{baseline.length === 1 ? '' : 's'} (unfreeze)</span>
                <span data-lang-vi>Đã đóng băng: {baseline.length} vi phạm cũ (bỏ đóng băng)</span>
              </>
            ) : (
              <>
                <span data-lang-en>Freeze today's violations</span>
                <span data-lang-vi>Đóng băng các vi phạm hiện có</span>
              </>
            )}
          </button>
        </div>
      </div>

      <ul className="swfr-rules">
        {results.map((r) => (
          <li key={r.rule} className={`swfr-rule is-${r.status}`}>
            <span className="swfr-rule-status">
              {r.status === 'pass' && (<><span data-lang-en>passes</span><span data-lang-vi>đạt</span></>)}
              {r.status === 'fail' && (<><span data-lang-en>fails</span><span data-lang-vi>lỗi</span></>)}
              {r.status === 'frozen' && (<><span data-lang-en>frozen</span><span data-lang-vi>đóng băng</span></>)}
            </span>
            <span className="swfr-rule-body">
              <span data-lang-en>{RULES[r.rule].en}</span>
              <span data-lang-vi>{RULES[r.rule].vi}</span>
              {r.fresh.map((v) => (
                <span key={v.key} className="swfr-msg is-bad">
                  <span data-lang-en>New: {describe(v, 'en')}.</span>
                  <span data-lang-vi>Mới: {describe(v, 'vi')}.</span>
                </span>
              ))}
              {r.known.map((v) => (
                <span key={v.key} className="swfr-msg">
                  <span data-lang-en>Known, frozen: {describe(v, 'en')}.</span>
                  <span data-lang-vi>Lỗi cũ, đã đóng băng: {describe(v, 'vi')}.</span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>

      <p className={buildPasses ? 'swfr-verdict' : 'swfr-verdict is-bad'}>
        {buildPasses ? (
          known.length ? (
            <>
              <span data-lang-en>Build passes. The {known.length} frozen violation{known.length === 1 ? ' is' : 's are'} still there and still listed, but only new ones fail. Undo a frozen import and it leaves the baseline for good: add it back and the build fails.</span>
              <span data-lang-vi>Build đạt. {known.length} vi phạm đã đóng băng vẫn còn đó và vẫn được liệt kê, nhưng chỉ vi phạm mới làm build lỗi. Bỏ một import đã đóng băng thì nó rời khỏi danh sách luôn: thêm lại là build lỗi.</span>
            </>
          ) : (
            <>
              <span data-lang-en>Build passes: every rule holds. Accept an import above and watch which rules rerun red.</span>
              <span data-lang-vi>Build đạt: mọi quy tắc đều được giữ. Thử đồng ý một import ở trên và xem quy tắc nào chuyển đỏ.</span>
            </>
          )
        ) : (
          <>
            <span data-lang-en>Build fails, minutes after the import, not a week later in code review. The developer sees which rule broke and why, while the change is still fresh.</span>
            <span data-lang-vi>Build lỗi ngay vài phút sau khi import, không phải một tuần sau lúc review code. Người viết thấy quy tắc nào bị phá và vì sao, khi thay đổi vẫn còn mới trong đầu.</span>
          </>
        )}
      </p>
    </div>
  );
}
