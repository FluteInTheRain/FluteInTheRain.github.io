import React, { useEffect, useState } from 'react';
import { CARDS, TEST_KEYS, classify, cardMismatches, type Answers, type Bin, type TestKey } from './swa-characteristics-model';

// Sort candidate requirements with the three tests of Richards & Ford ch. 4. Without JS (and on the
// first render) every card shows as a static list with the post's reading inside <details>; after
// hydration the reader picks a card, answers three yes/no questions and sees where it lands.

const QUESTIONS: Record<TestKey, { en: string; vi: string }> = {
  capability: { en: '1. Is it about how well the system works, not what it does?', vi: '1. Nó nói về việc hệ thống chạy tốt tới đâu, chứ không phải hệ thống làm gì?' },
  structural: { en: '2. Does it need its own structure, beyond good coding habits?', vi: '2. Nó có cần cấu trúc riêng, ngoài thói quen code tốt?' },
  critical: { en: '3. Would the system fail without it?', vi: '3. Thiếu nó thì hệ thống có thất bại không?' },
};

const BINS: Record<Bin, { en: string; vi: string }> = {
  architecture: { en: 'Architecture characteristic', vi: 'Architecture characteristic' },
  design: { en: 'Design concern', vi: 'Việc của design' },
  'leave-out': { en: 'Leave it out of the list', vi: 'Bỏ ra khỏi danh sách' },
};

const REASONS = {
  structural: { en: 'All three tests say yes.', vi: 'Cả ba câu đều trả lời có.' },
  'coding-hygiene': { en: 'A capability that matters, but good code can cover it.', vi: 'Một năng lực quan trọng, nhưng code tốt là đủ lo.' },
  feature: { en: 'It describes what the system does: a feature.', vi: 'Nó mô tả việc hệ thống làm: một tính năng.' },
  'not-critical': { en: 'The system can succeed without it, and every characteristic costs work.', vi: 'Thiếu nó hệ thống vẫn thành công, mà characteristic nào cũng tốn công.' },
};

type Partial3 = { [K in TestKey]: boolean | null };
const blank = (): Partial3 => ({ capability: null, structural: null, critical: null });

export default function SwaCharacteristicsThreeTestsDemo() {
  const [mounted, setMounted] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [ans, setAns] = useState<Partial3>(blank);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <ol className="swact-static">
        {CARDS.map((c) => (
          <li key={c.id}>
            <span data-lang-en>{c.text.en}</span>
            <span data-lang-vi>{c.text.vi}</span>
            <details>
              <summary>
                <span data-lang-en>Where this post puts it</span>
                <span data-lang-vi>Bài này xếp nó vào đâu</span>
              </summary>
              <p>
                <b>
                  <span data-lang-en>{BINS[c.bin].en}.</span>
                  <span data-lang-vi>{BINS[c.bin].vi}.</span>
                </b>{' '}
                <span data-lang-en>{c.why.en}</span>
                <span data-lang-vi>{c.why.vi}</span>
              </p>
            </details>
          </li>
        ))}
      </ol>
    );
  }

  const card = CARDS[cardIdx];
  const done = TEST_KEYS.every((k) => ans[k] !== null);
  const result = done ? classify(ans as Answers) : null;
  const diff = done ? cardMismatches(card, ans as Answers) : [];

  const choose = (i: number) => {
    setCardIdx(i);
    setAns(blank());
  };

  return (
    <div className="swact">
      <p className="swact-label">
        <span data-lang-en>Pick a requirement</span>
        <span data-lang-vi>Chọn một yêu cầu</span>
      </p>
      <div className="swact-cards" role="group" aria-label="Requirements">
        {CARDS.map((c, i) => (
          <button key={c.id} type="button" className={i === cardIdx ? 'swact-card is-on' : 'swact-card'} aria-pressed={i === cardIdx} onClick={() => choose(i)}>
            <span data-lang-en>{c.text.en}</span>
            <span data-lang-vi>{c.text.vi}</span>
            {!c.kata && (
              <span className="swact-tag">
                <span data-lang-en> (not the kata)</span>
                <span data-lang-vi> (ngoài kata)</span>
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="swact-qs">
        {TEST_KEYS.map((k) => (
          <div key={k} className="swact-q">
            <p>
              <span data-lang-en>{QUESTIONS[k].en}</span>
              <span data-lang-vi>{QUESTIONS[k].vi}</span>
            </p>
            <div className="swact-yn" role="group" aria-label={QUESTIONS[k].en}>
              {[true, false].map((v) => (
                <button key={String(v)} type="button" className={ans[k] === v ? 'swact-btn is-on' : 'swact-btn'} aria-pressed={ans[k] === v} onClick={() => setAns((p) => ({ ...p, [k]: v }))}>
                  <span data-lang-en>{v ? 'Yes' : 'No'}</span>
                  <span data-lang-vi>{v ? 'Có' : 'Không'}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="swact-out" aria-live="polite">
        {result === null ? (
          <p className="swact-wait">
            <span data-lang-en>Answer all three to see where it lands.</span>
            <span data-lang-vi>Trả lời đủ ba câu để xem nó rơi vào đâu.</span>
          </p>
        ) : (
          <>
            <p className={result.bin === 'architecture' ? 'swact-bin is-arch' : 'swact-bin'}>
              <span data-lang-en>Your answers put it here: {BINS[result.bin].en}. {REASONS[result.reason].en}</span>
              <span data-lang-vi>Theo câu trả lời của bạn: {BINS[result.bin].vi}. {REASONS[result.reason].vi}</span>
            </p>
            <p className={diff.length ? 'swact-fb is-off' : 'swact-fb'}>
              <b>
                {diff.length === 0 ? (
                  <>
                    <span data-lang-en>Same reading as this post.</span>
                    <span data-lang-vi>Giống cách bài này đọc.</span>
                  </>
                ) : (
                  <>
                    <span data-lang-en>This post answers question {diff.map((d) => TEST_KEYS.indexOf(d) + 1).join(' and ')} the other way, and puts it in: {BINS[card.bin].en}.</span>
                    <span data-lang-vi>Bài này trả lời ngược lại ở câu {diff.map((d) => TEST_KEYS.indexOf(d) + 1).join(' và ')}, và xếp nó vào: {BINS[card.bin].vi}.</span>
                  </>
                )}
              </b>{' '}
              <span data-lang-en>{card.why.en}</span>
              <span data-lang-vi>{card.why.vi}</span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
