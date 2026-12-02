import React, { useEffect, useId, useState } from 'react';
import { CRITERIA, DEFAULT_WEIGHTS, OPTIONS_LW, isClose, rank, type LwOption } from './swa-thinking-model';

// "Pick the least worst promotions option" for Silicon Sandwiches. The reader sets how much the
// business cares about four things; the three options re-rank. An option's score only shows once
// its downside has been opened, so the cons get read. When the top two are within a quarter point
// the demo says to ask the business instead of guessing. Scores per option are this post's
// judgement from the kata's context and are listed in the caption.
// Without JS (and on the first render) everything shows at the default weights.
// The model lives in swa-thinking-model.ts (tested in src/utils/swa-thinking-model.test.ts).

type Txt = { en: string; vi: string };

const TEXT: Record<LwOption['id'], { name: Txt; down: Txt }> = {
  A: {
    name: { en: 'A. One shared promotions engine that shop owners configure', vi: 'A. Một hệ thống khuyến mãi dùng chung, chủ cửa hàng tự cấu hình' },
    down: { en: 'Takes the longest to build before the first deal goes live, and a shop can only run the kinds of deal the engine supports.', vi: 'Phải xây lâu nhất mới chạy được ưu đãi đầu tiên, và cửa hàng chỉ chạy được những kiểu ưu đãi mà hệ thống hỗ trợ.' },
  },
  B: {
    name: { en: 'B. Each franchise runs its own promotions add-on', vi: 'B. Mỗi cửa hàng nhượng quyền tự chạy add-on khuyến mãi riêng' },
    down: { en: 'Many owners, many add-ons: running costs multiply, and customer data ends up in systems run by people who are not technical.', vi: 'Nhiều chủ, nhiều add-on: chi phí vận hành nhân lên, và dữ liệu khách nằm rải rác trong các hệ thống do người không rành kỹ thuật quản lý.' },
  },
  C: {
    name: { en: 'C. Head office enters each shop\'s deals by hand', vi: 'C. Văn phòng chính nhập tay ưu đãi cho từng cửa hàng' },
    down: { en: 'The work grows with every new shop and every new country, and a shop has to wait for head office to change a deal.', vi: 'Khối lượng việc tăng theo mỗi cửa hàng và mỗi nước mới mở, và cửa hàng muốn đổi ưu đãi phải chờ văn phòng chính.' },
  },
};

const fmt = (x: number, lang: 'en' | 'vi') => x.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function SwaThinkingLeastWorstDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  const [weights, setWeights] = useState<number[]>(DEFAULT_WEIGHTS);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  useEffect(() => setMounted(true), []);
  // the clicked button unmounts; move focus to the revealed downside so keyboard users keep their place
  const [focusId, setFocusId] = useState<string | null>(null);
  useEffect(() => {
    if (focusId) document.getElementById(`${uid}-down-${focusId}`)?.focus();
  }, [focusId, uid]);

  const ranked = rank(weights);
  // keep the fixed A/B/C order until every downside is open, so the order does not leak the result
  const allZero = weights.every((w) => w === 0);
  const revealedAll = OPTIONS_LW.every((o) => !mounted || open[o.id]);
  const tie = !allZero && isClose(ranked[0].score, ranked[1].score);
  const listed = revealedAll ? ranked : [...ranked].sort((a, b) => a.id.localeCompare(b.id));

  return (
    <div className="swalw">
      {mounted && (
        <div className="swalw-sliders">
          {CRITERIA.map((c, i) => (
            <div key={c.id} className="swalw-slider">
              <label htmlFor={`${uid}-${c.id}`}>
                <span data-lang-en>{c.en}</span>
                <span data-lang-vi>{c.vi}</span>
              </label>
              <input
                id={`${uid}-${c.id}`}
                type="range"
                min={0}
                max={5}
                value={weights[i]}
                onChange={(e) => setWeights((w) => w.map((v, j) => (j === i ? Number(e.target.value) : v)))}
              />
              <b className="swalw-w">{weights[i]}</b>
            </div>
          ))}
        </div>
      )}
      {!mounted && (
        <p className="swalw-note">
          <span data-lang-en>Scores below give the four concerns equal weight.</span>
          <span data-lang-vi>Điểm bên dưới tính khi bốn mối quan tâm nặng ngang nhau.</span>
        </p>
      )}

      <ol className="swalw-list">
        {listed.map((r) => {
          const shown = !mounted || open[r.id];
          return (
            <li key={r.id} className="swalw-item">
              <div className="swalw-head">
                <p className="swalw-name">
                  <span data-lang-en>{TEXT[r.id].name.en}</span>
                  <span data-lang-vi>{TEXT[r.id].name.vi}</span>
                </p>
                <b className="swalw-score">
                  {shown ? (
                    <>
                      <span data-lang-en>{fmt(r.score, 'en')}</span>
                      <span data-lang-vi>{fmt(r.score, 'vi')}</span>
                    </>
                  ) : (
                    '?'
                  )}
                </b>
              </div>
              {shown ? (
                <p className="swalw-down" id={`${uid}-down-${r.id}`} tabIndex={-1}>
                  <b>
                    <span data-lang-en>Downside: </span>
                    <span data-lang-vi>Điểm yếu: </span>
                  </b>
                  <span data-lang-en>{TEXT[r.id].down.en}</span>
                  <span data-lang-vi>{TEXT[r.id].down.vi}</span>
                </p>
              ) : (
                <button type="button" className="sd-btn" onClick={() => {
                    setOpen((o) => ({ ...o, [r.id]: true }));
                    setFocusId(r.id);
                  }}>
                  <span data-lang-en>Read the downside to see the score</span>
                  <span data-lang-vi>Đọc điểm yếu để xem điểm</span>
                </button>
              )}
            </li>
          );
        })}
      </ol>

      <p className={tie && revealedAll ? 'swalw-verdict is-tie' : 'swalw-verdict'} aria-live="polite">
        {allZero ? (
          <>
            <span data-lang-en>With every weight at zero there is nothing to compare. Someone has to say what matters.</span>
            <span data-lang-vi>Mọi trọng số đều bằng 0 thì không có gì để so. Phải có người nói điều gì quan trọng.</span>
          </>
        ) : !revealedAll ? (
          <>
            <span data-lang-en>Open every downside before you trust the ranking.</span>
            <span data-lang-vi>Hãy mở hết các điểm yếu rồi mới tin vào thứ hạng.</span>
          </>
        ) : tie ? (
          <>
            <span data-lang-en>The top two are within a quarter point. The numbers cannot settle this: ask the business which concern matters more.</span>
            <span data-lang-vi>Hai lựa chọn đầu chỉ cách nhau chưa tới 0,25 điểm. Con số không quyết được: hãy hỏi phía kinh doanh xem điều gì quan trọng hơn.</span>
          </>
        ) : (
          <>
            <span data-lang-en>Least worst for these weights: {TEXT[ranked[0].id].name.en.slice(0, 1)}. Change one weight and see whether it still holds.</span>
            <span data-lang-vi>Ít tệ nhất với các trọng số này: {TEXT[ranked[0].id].name.vi.slice(0, 1)}. Thử đổi một trọng số xem kết quả có còn giữ không.</span>
          </>
        )}
      </p>
    </div>
  );
}
