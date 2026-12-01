import React, { useEffect, useState } from 'react';
import { countClose, spectrumFeedback } from './swa-demo-model';

// Place decisions on the spectrum from design to architecture (Richards & Ford: ch. 1 "guide,
// don't specify" and the Third Law; ch. 2 the three questions: strategic or tactical, effort to
// change, size of the trade-offs). Without JS (and on the first render) every decision shows as
// a static list with the reasoning inside <details>; after hydration the placing buttons appear.

type Decision = {
  en: string;
  vi: string;
  answer: number; // 0 design ... 4 architecture
  whyEn: string;
  whyVi: string;
};

const SCALE = [
  { en: 'Design', vi: 'Design' },
  { en: 'Leans design', vi: 'Nghiêng về design' },
  { en: 'In between', vi: 'Ở giữa' },
  { en: 'Leans architecture', vi: 'Nghiêng về architecture' },
  { en: 'Architecture', vi: 'Architecture' },
];

const DECISIONS: Decision[] = [
  {
    en: 'Split one big program into many small services',
    vi: 'Tách một chương trình lớn thành nhiều service nhỏ',
    answer: 4,
    whyEn: 'Weeks of planning, many teams, very hard to undo. You gain parts that grow and ship on their own, and pay with more moving parts and data that is harder to keep in sync. All three questions say architecture.',
    whyVi: 'Cần nhiều tuần lên kế hoạch, liên quan nhiều team, rất khó làm lại. Đổi lại, từng phần có thể mở rộng và deploy riêng, nhưng hệ thống có nhiều mảnh hơn và dữ liệu khó giữ khớp nhau hơn. Cả ba câu hỏi đều chỉ về phía architecture.',
  },
  {
    en: 'Only the business and services layers may access the database',
    vi: 'Chỉ tầng business và services được truy cập database',
    answer: 4,
    whyEn: 'A rule every team must follow, so that a database change never breaks a screen. This is the book\'s own example of an architecture decision.',
    whyVi: 'Đây là quy tắc mọi team phải theo, để sửa database không làm hỏng màn hình. Sách lấy đúng ví dụ này làm mẫu cho một architecture decision.',
  },
  {
    en: 'Use a reactive web framework for the frontend',
    vi: 'Frontend dùng một reactive web framework',
    answer: 3,
    whyEn: 'It sets a direction for every team but leaves the product to them. This is what "guide, don\'t specify" looks like.',
    whyVi: 'Quyết định này đặt hướng đi chung cho mọi team nhưng để team tự chọn sản phẩm cụ thể. Đó chính là tinh thần "guide, don\'t specify".',
  },
  {
    en: 'Send Auction-to-Payment calls through a message queue',
    vi: 'Cho Auction gọi Payment qua message queue',
    answer: 3,
    whyEn: 'It decides whether a slow service can drag down a fast one, it takes real work to change later, and it trades a quick answer for fewer failures. Mostly architecture.',
    whyVi: 'Nó quyết định một service chậm có kéo service nhanh chậm theo hay không, về sau muốn đổi lại khá tốn công, và đổi tốc độ phản hồi lấy việc ít lỗi hơn. Phần lớn là architecture.',
  },
  {
    en: 'Require one specific cache product, because only it is fast enough',
    vi: 'Bắt buộc dùng một sản phẩm cache cụ thể, vì chỉ nó đủ nhanh',
    answer: 3,
    whyEn: 'Picking a product is usually the team\'s call, but the book allows an exception: name the product when the whole system depends on what only it can do.',
    whyVi: 'Chọn sản phẩm thường là việc của team, nhưng sách có ngoại lệ: architect nên chỉ định sản phẩm khi cả hệ thống phụ thuộc vào thứ mà chỉ sản phẩm đó làm được.',
  },
  {
    en: 'Use React rather than Vue',
    vi: 'Dùng React thay vì Vue',
    answer: 1,
    whyEn: 'Once the architecture says "a reactive framework", picking the product is a technical decision for the team. The book uses exactly this example.',
    whyVi: 'Khi kiến trúc đã chốt "dùng reactive framework", chọn sản phẩm nào là quyết định kỹ thuật của team. Sách dùng đúng ví dụ này.',
  },
  {
    en: 'Split a large class into two smaller ones',
    vi: 'Tách một class lớn thành hai class nhỏ',
    answer: 0,
    whyEn: 'One developer, a few minutes, easy to undo. The trade-off (easier to read, one more class to manage) is small.',
    whyVi: 'Một developer, vài phút, muốn quay lại cũng dễ. Đánh đổi (dễ đọc hơn, thêm một class phải quản lý) là nhỏ.',
  },
  {
    en: 'Rearrange the fields on the checkout screen',
    vi: 'Sắp xếp lại các ô nhập trên màn hình thanh toán',
    answer: 0,
    whyEn: 'Little effort to make and little effort to change back. Design.',
    whyVi: 'Làm nhanh, đổi lại cũng nhanh. Đây là design.',
  },
];

export default function SwaSpectrumDemo() {
  const [mounted, setMounted] = useState(false);
  const [picks, setPicks] = useState<(number | null)[]>(() => DECISIONS.map(() => null));
  // the score uses each decision's first pick: the answer shows after it, so later picks would be free points
  const [firstPicks, setFirstPicks] = useState<(number | null)[]>(() => DECISIONS.map(() => null));
  useEffect(() => setMounted(true), []);

  const placed = picks.filter((p) => p !== null).length;
  const close = countClose(firstPicks, DECISIONS.map((d) => d.answer));

  const pick = (i: number, v: number) => {
    setPicks((prev) => prev.map((p, j) => (j === i ? v : p)));
    setFirstPicks((prev) => prev.map((p, j) => (j === i && p === null ? v : p)));
  };

  return (
    <div className="swasp">
      <p className="swasp-axis" aria-hidden="true">
        <span>
          <span data-lang-en>← Design: quick to decide, cheap to undo</span>
          <span data-lang-vi>← Design: quyết nhanh, dễ làm lại</span>
        </span>
        <span>
          <span data-lang-en>Architecture: long-lived, costly to undo →</span>
          <span data-lang-vi>Architecture: dùng lâu dài, khó làm lại →</span>
        </span>
      </p>
      {mounted && (
        <p className="swasp-score" aria-live="polite">
          <span data-lang-en>Placed {placed} of {DECISIONS.length}. Close to the book's reasoning on the first try: {close}.</span>
          <span data-lang-vi>Đã đặt {placed}/{DECISIONS.length}. Gần với lập luận của sách ngay lần đầu: {close}.</span>
        </p>
      )}
      <ol className="swasp-list">
        {DECISIONS.map((d, i) => {
          const p = picks[i];
          const fb = p === null ? null : spectrumFeedback(p, d.answer);
          return (
            <li key={i} className="swasp-item">
              <p className="swasp-q">
                <span data-lang-en>{d.en}</span>
                <span data-lang-vi>{d.vi}</span>
              </p>
              {mounted ? (
                <>
                  <div className="swasp-scale" role="group" aria-label={`Where does "${d.en}" sit?`}>
                    {SCALE.map((s, v) => {
                      const cls = ['swasp-step'];
                      if (p === v) cls.push('is-picked');
                      if (p !== null && v === d.answer) cls.push('is-answer');
                      return (
                        <button key={v} type="button" className={cls.join(' ')} aria-pressed={p === v} onClick={() => pick(i, v)}>
                          <span data-lang-en>{s.en}</span>
                          <span data-lang-vi>{s.vi}</span>
                        </button>
                      );
                    })}
                  </div>
                  {p !== null && fb !== null && (
                    <p className={fb === 'close' ? 'swasp-fb' : 'swasp-fb is-off'}>
                      <b>
                        {fb === 'close' ? (
                          <>
                            <span data-lang-en>Close. The book's reasoning puts it at "{SCALE[d.answer].en}".</span>
                            <span data-lang-vi>Gần đúng. Theo lập luận của sách, nó nằm ở "{SCALE[d.answer].vi}".</span>
                          </>
                        ) : (
                          <>
                            <span data-lang-en>The book's reasoning puts it further {fb === 'toward-design' ? 'toward design' : 'toward architecture'}: "{SCALE[d.answer].en}".</span>
                            <span data-lang-vi>Theo lập luận của sách, nó nằm xa hơn về phía {fb === 'toward-design' ? 'design' : 'architecture'}: "{SCALE[d.answer].vi}".</span>
                          </>
                        )}
                      </b>{' '}
                      <span data-lang-en>{d.whyEn}</span>
                      <span data-lang-vi>{d.whyVi}</span>
                    </p>
                  )}
                </>
              ) : (
                <details className="swasp-static">
                  <summary>
                    <span data-lang-en>Where the book's reasoning puts it</span>
                    <span data-lang-vi>Theo lập luận của sách thì nằm ở đâu</span>
                  </summary>
                  <p>
                    <b>
                      <span data-lang-en>{SCALE[d.answer].en}.</span>
                      <span data-lang-vi>{SCALE[d.answer].vi}.</span>
                    </b>{' '}
                    <span data-lang-en>{d.whyEn}</span>
                    <span data-lang-vi>{d.whyVi}</span>
                  </p>
                </details>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
