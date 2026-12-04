import React, { useEffect, useId, useState } from 'react';
import {
  KATAS, KATA_NAME, KATA_PLANS, LOOP_STEPS, changesFor, postUrl, rereadPosts, states, supersedes, type KataId,
} from './swa-summary-model';
import { B, Sr } from './SwaChoosingBits';

// "Does it still hold?" (arch-summary). Pick a kata and one change to its situation; the nine decisions of that
// kata turn red (revisit), dashed (holds, but watch) or stay grey (holds). The side list names the decision
// records to supersede and the posts to reread. Logic in swa-summary-model.ts (tested). Without JavaScript the
// reader sees the first frame: Silicon Sandwiches with millions of users.

const STATE_TEXT = {
  revisit: { en: 'revisit', vi: 'xem lại' },
  watch: { en: 'holds, watch it', vi: 'vẫn đúng, cần theo dõi' },
  holds: { en: 'holds', vi: 'vẫn đúng' },
} as const;

export default function SwaSummaryStillHoldsDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [k, setK] = useState<KataId>('sandwiches');
  const [ch, setCh] = useState('millions');
  const pick = (x: KataId) => { setK(x); setCh(changesFor(x)[0].id); };
  const st = states(k, ch);
  const plan = KATA_PLANS[k];
  const re = LOOP_STEPS.filter((s) => st[s.id] === 'revisit');
  const adrs = supersedes(k, ch);
  const posts = rereadPosts(k, ch);
  const change = changesFor(k).find((x) => x.id === ch)!;
  const ids = { kt: `${uid}-kt`, ch: `${uid}-ch`, cells: `${uid}-cells` };

  return (
    <div className="swasd">
      <div hidden={!mounted}>
        <Sr id={ids.kt} en="Which kata" vi="Kata nào" />
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-labelledby={ids.kt}>
            {KATAS.map((x) => (
              <button key={x} type="button" className={k === x ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={k === x} onClick={() => pick(x)}>
                <B en={KATA_NAME[x].en} vi={KATA_NAME[x].vi} />
              </button>
            ))}
          </div>
        </div>
        <Sr id={ids.ch} en="What changes" vi="Điều gì thay đổi" />
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-labelledby={ids.ch}>
            <span><B en="What changes:" vi="Điều gì thay đổi:" /></span>
            {changesFor(k).map((x) => (
              <button key={x.id} type="button" className={ch === x.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={ch === x.id} onClick={() => setCh(x.id)}>
                <B en={x.name.en} vi={x.name.vi} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="swasd-hint" id={ids.cells}>
        <B en={`${KATA_NAME[k].en}, after "${change.name.en.toLowerCase()}":`} vi={`${KATA_NAME[k].vi}, sau khi "${change.name.vi.toLowerCase()}":`} />
      </p>
      <ol className="swasd-cells" aria-labelledby={ids.cells}>
        {LOOP_STEPS.map((s, i) => (
          <li key={s.id} className={`is-${st[s.id]}`}>
            <b><B en={`${s.n}. ${s.name.en}`} vi={`${s.n}. ${s.name.vi}`} /></b>
            <B en={plan[i].decision.en} vi={plan[i].decision.vi} />
            <span className="st"><B en={STATE_TEXT[st[s.id]].en} vi={STATE_TEXT[st[s.id]].vi} /></span>
          </li>
        ))}
      </ol>
      <p className="swasd-verdict" aria-live="polite">
        <B
          en={re.length
            ? `${re.length} of 9 decisions to revisit: ${re.map((s) => s.name.en.toLowerCase()).join(', ')}. ${adrs.length ? `Supersede ADR ${adrs.join(', ')} with a new record; never edit the old one.` : 'Each one gets a new record that supersedes the old one; never edit the old one.'}`
            : 'Nothing to revisit. The dashed cells still hold, but they are the first place to look if the change keeps growing.'}
          vi={re.length
            ? `${re.length} trên 9 quyết định cần xem lại: ${re.map((s) => s.name.vi.toLowerCase()).join(', ')}. ${adrs.length ? `Viết bản ghi mới thay ADR ${adrs.join(', ')}; không sửa bản cũ.` : 'Mỗi quyết định có một bản ghi mới thay bản cũ; không sửa bản cũ.'}`
            : 'Không có gì phải xem lại. Các ô nét đứt vẫn đúng, nhưng là chỗ đầu tiên cần nhìn nếu thay đổi còn lớn thêm.'}
        />
      </p>
      {posts.length > 0 && (
        <>
          <p className="swasd-hint"><B en="Reread before you decide again:" vi="Đọc lại trước khi quyết định lần nữa:" /></p>
          <ul className="swasd-list">
            {posts.map((p) => (
              <li key={p}><a href={postUrl(p)}><B en={`Post ${p}`} vi={`Bài ${p}`} /></a></li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
