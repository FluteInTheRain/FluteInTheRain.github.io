import React, { useEffect, useState } from 'react';
import {
  CANDIDATES,
  MAX_SLOTS,
  MAX_TOP,
  addCandidate,
  removeCandidate,
  toggleTop,
  tensionsAmong,
  effort,
  dropFirstHints,
  emptyBoard,
  type Board,
} from './swa-characteristics-model';

// Seven slots, keep three (the worksheet idea of Richards & Ford ch. 5, with this post's own layout
// and candidates). The reader fills slots from the Silicon Sandwiches candidates, ticks three, and
// sees the effort grow and the tensions appear. Nothing is graded. Without JS (first render) the
// candidates show as a static list.

const byId = new Map(CANDIDATES.map((c) => [c.id, c]));
const maxEffort = effort(CANDIDATES.map((c) => c.id).slice(0, MAX_SLOTS)) + 2;

export default function SwaCharacteristicsTopThreeDemo() {
  const [mounted, setMounted] = useState(false);
  const [board, setBoard] = useState<Board>(emptyBoard);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <ul className="swatt-static">
        {CANDIDATES.map((c) => (
          <li key={c.id}>
            <b>
              <span data-lang-en>{c.name.en}</span>
              <span data-lang-vi>{c.name.vi}</span>
            </b>{' '}
            <span data-lang-en>(from: {c.from.en})</span>
            <span data-lang-vi>(từ: {c.from.vi})</span>
          </li>
        ))}
      </ul>
    );
  }

  const tensions = tensionsAmong(board.slots);
  const e = effort(board.slots);
  const hints = dropFirstHints(board.slots);
  const placed = new Set([...board.slots, ...board.others]);

  return (
    <div className="swatt">
      <p className="swatt-label">
        <span data-lang-en>Candidates (click to add)</span>
        <span data-lang-vi>Ứng viên (bấm để thêm)</span>
      </p>
      <div className="swatt-pool" role="group" aria-label="Candidates">
        {CANDIDATES.map((c) => (
          <button key={c.id} type="button" className="swatt-chip" disabled={placed.has(c.id)} onClick={() => setBoard((b) => addCandidate(b, c.id))}>
            <span className="swatt-chip-name">
              <span data-lang-en>{c.name.en}</span>
              <span data-lang-vi>{c.name.vi}</span>
            </span>
            <span className="swatt-chip-from">
              <span data-lang-en>{c.from.en}</span>
              <span data-lang-vi>{c.from.vi}</span>
            </span>
          </button>
        ))}
      </div>

      <p className="swatt-label">
        <span data-lang-en>Seven slots. Tick your top three, in any order.</span>
        <span data-lang-vi>Bảy ô. Đánh dấu ba cái quan trọng nhất, không cần xếp thứ tự.</span>
      </p>
      <ol className="swatt-slots">
        {Array.from({ length: MAX_SLOTS }, (_, i) => {
          const id = board.slots[i];
          const c = id ? byId.get(id) : undefined;
          const ticked = id ? board.top.includes(id) : false;
          return (
            <li key={i} className={c ? (ticked ? 'swatt-slot is-top' : 'swatt-slot') : 'swatt-slot is-empty'}>
              {c ? (
                <>
                  <label className="swatt-tick">
                    <input type="checkbox" checked={ticked} disabled={!ticked && board.top.length >= MAX_TOP} onChange={() => setBoard((b) => toggleTop(b, c.id))} />
                    <span data-lang-en>{c.name.en}</span>
                    <span data-lang-vi>{c.name.vi}</span>
                  </label>
                  <button type="button" className="swatt-x" aria-label={`Remove ${c.name.en}`} onClick={() => setBoard((b) => removeCandidate(b, c.id))}>
                    ×
                  </button>
                </>
              ) : (
                <span className="swatt-free">
                  <span data-lang-en>empty</span>
                  <span data-lang-vi>trống</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {board.others.length > 0 && (
        <p className="swatt-others">
          <span data-lang-en>Others considered: </span>
          <span data-lang-vi>Đã cân nhắc nhưng không giữ: </span>
          {board.others.map((id, i) => {
            const c = byId.get(id)!;
            return (
              <span key={id}>
                {i > 0 && ', '}
                <button type="button" className="swatt-link" onClick={() => setBoard((b) => removeCandidate(b, id))}>
                  <span data-lang-en>{c.name.en}</span>
                  <span data-lang-vi>{c.name.vi}</span>
                </button>
              </span>
            );
          })}
        </p>
      )}

      <div className="swatt-cost" aria-live="polite">
        <p>
          <span data-lang-en>Work to design, build and keep running: {e} {e === 1 ? 'unit' : 'units'} (one per slot, one more per tension)</span>
          <span data-lang-vi>Công thiết kế, xây và duy trì: {e} đơn vị (mỗi ô một, mỗi cặp xung đột thêm một)</span>
        </p>
        <svg viewBox="0 0 300 12" preserveAspectRatio="none" className="swatt-bar" aria-hidden="true">
          <rect x="0" y="0" width="300" height="12" className="swatt-bar-bg" />
          <rect x="0" y="0" width={(300 * Math.min(e, maxEffort)) / maxEffort} height="12" className={tensions.length ? 'swatt-bar-fg is-hot' : 'swatt-bar-fg'} />
        </svg>
      </div>

      {tensions.length > 0 && (
        <ul className="swatt-tensions">
          {tensions.map((t) => (
            <li key={t.pair.join('-')}>
              <span data-lang-en>{t.note.en}</span>
              <span data-lang-vi>{t.note.vi}</span>
            </li>
          ))}
        </ul>
      )}

      {board.top.length === MAX_TOP && (
        <p className="swatt-fb">
          <span data-lang-en>
            Three picked. There is no single right answer. For Silicon Sandwiches the book would drop customizability or performance first{hints.length ? '; you have ' + hints.map((h) => byId.get(h)!.name.en.toLowerCase()).join(' and ') + ' in your slots, so ask which one you could hand to the application design instead' : ''}. Whatever you keep, say what you traded away.
          </span>
          <span data-lang-vi>
            Đã chọn đủ ba. Không có một đáp án đúng duy nhất. Với Silicon Sandwiches, sách sẽ bỏ customizability hoặc performance trước{hints.length ? '; trong các ô của bạn đang có ' + hints.map((h) => byId.get(h)!.name.vi).join(' và ') + ', hãy hỏi xem cái nào có thể giao lại cho phần thiết kế ứng dụng' : ''}. Giữ cái gì cũng được, miễn nói rõ mình đã đánh đổi điều gì.
          </span>
        </p>
      )}

      <button type="button" className="swatt-reset" onClick={() => setBoard(emptyBoard())}>
        <span data-lang-en>Start over</span>
        <span data-lang-vi>Làm lại</span>
      </button>
    </div>
  );
}
