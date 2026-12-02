import React, { useEffect, useId, useState } from 'react';
import {
  ACTIONS,
  BUCKETS,
  MANAGER_LIST,
  ROLE_STATEMENTS,
  SEED,
  evaluateBuckets,
  roleCheck,
  type Actor,
  type Assignment,
} from './swa-component-model';

// "Give every action a home" (arch-component-based-thinking). Nine things the people around Going,
// Going, Gone do; the reader picks a bucket for each. The model (swa-component-model.ts) says which
// buckets are reused across actors, which are named for a thing instead of a job, and which hold
// cards that do not belong together. Second step: spot the role statement that holds too much.
// First render is deterministic (the seeded start) and has no controls, so the page works without JS.

const ACTOR: Record<Actor, { en: string; vi: string }> = {
  bidder: { en: 'bidder', vi: 'người đặt giá' },
  auctioneer: { en: 'auctioneer', vi: 'auctioneer' },
  system: { en: 'the system', vi: 'hệ thống' },
};

const cardById = Object.fromEntries(ACTIONS.map((c) => [c.id, c]));
const bucketById = Object.fromEntries(BUCKETS.map((b) => [b.id, b]));

/** screen-reader label in both languages (aria-label alone cannot follow the language switch) */
function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

export default function SwaBucketSortDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  const [assign, setAssign] = useState<Assignment>(SEED);
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => setMounted(true), []);

  const report = evaluateBuckets(assign);
  const vagueBuckets = report.buckets.filter((b) => b.vague);
  const mixedBuckets = report.buckets.filter((b) => b.mixed && !b.vague);
  const reused = report.buckets.filter((b) => b.reused);

  const setHome = (cardId: string, bucketId: string) => {
    const next = { ...assign };
    if (bucketId === '') delete next[cardId];
    else next[cardId] = bucketId;
    setAssign(next);
  };

  const check = picked ? roleCheck(ROLE_STATEMENTS.find((s) => s.id === picked)!.en) : null;

  return (
    <div className="swabs" aria-labelledby={`${uid}-title`}>
      <Sr id={`${uid}-title`} en="Give every action a home: nine actions of the bidder, the auctioneer and the system, each assigned to a bucket" vi="Cho mỗi hành động một chỗ ở: chín hành động của người đặt giá, auctioneer và hệ thống, mỗi hành động được xếp vào một bucket" />

      {mounted && (
        <div className="sd-controls">
          <button type="button" className="sd-btn" onClick={() => setAssign(SEED)}>
            <span data-lang-en>Start over</span>
            <span data-lang-vi>Làm lại từ đầu</span>
          </button>
          <button type="button" className="sd-btn" onClick={() => setAssign(MANAGER_LIST)}>
            <span data-lang-en>Try the Manager list</span>
            <span data-lang-vi>Thử danh sách Manager</span>
          </button>
        </div>
      )}

      <ul className="swabs-cards">
        {ACTIONS.map((c) => {
          const b = assign[c.id] ? bucketById[assign[c.id]] : null;
          const misplaced = report.misplacedIds.includes(c.id);
          return (
            <li key={c.id} className={misplaced ? 'swabs-card is-bad' : 'swabs-card'}>
              <span className="swabs-actor">
                <span data-lang-en>{ACTOR[c.actor].en}</span>
                <span data-lang-vi>{ACTOR[c.actor].vi}</span>
              </span>
              <span className="swabs-text">
                <span data-lang-en>{c.en}</span>
                <span data-lang-vi>{c.vi}</span>
              </span>
              {mounted ? (
                <>
                  <Sr id={`${uid}-${c.id}`} en={`Bucket for: ${c.en}`} vi={`Bucket cho: ${c.vi}`} />
                  <select aria-labelledby={`${uid}-${c.id}`} value={assign[c.id] ?? ''} onChange={(e) => setHome(c.id, e.target.value)}>
                    <option value="">{'—'}</option>
                    {BUCKETS.map((bk) => (
                      <option key={bk.id} value={bk.id}>
                        {bk.en}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <b className="swabs-home">{b ? b.en : '—'}</b>
              )}
            </li>
          );
        })}
      </ul>

      <div className="swabs-buckets">
        {report.buckets.map((rb) => {
          const bk = bucketById[rb.id];
          const cls = ['swabs-bucket', rb.reused ? 'is-reused' : '', rb.vague || rb.mixed ? 'is-bad' : ''].join(' ');
          return (
            <div key={rb.id} className={cls}>
              <b>{bk.en}</b>
              <span className="swabs-n">
                <span data-lang-en>{rb.cardIds.length === 1 ? '1 action' : `${rb.cardIds.length} actions`}</span>
                <span data-lang-vi>{rb.cardIds.length} hành động</span>
              </span>
              {rb.reused && (
                <span className="swabs-tag">
                  <span data-lang-en>{`reused: ${rb.actors.length} actors`}</span>
                  <span data-lang-vi>{`dùng chung: ${rb.actors.length} tác nhân`}</span>
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className={report.done ? 'swabs-verdict' : 'swabs-verdict is-bad'} aria-live="polite">
        {report.done ? (
          <>
            <span data-lang-en>{`Every action has a home, and ${reused.length} of the ${report.buckets.length} buckets serve more than one actor. Each bucket reads as one job.`}</span>
            <span data-lang-vi>{`Hành động nào cũng có chỗ ở, và ${reused.length} trong ${report.buckets.length} bucket phục vụ hơn một tác nhân. Bucket nào cũng đọc lên là một việc.`}</span>
          </>
        ) : (
          <>
            {report.orphanIds.length > 0 && (
              <>
                <span data-lang-en>{`${report.orphanIds.length === 1 ? '1 action has' : `${report.orphanIds.length} actions have`} no home yet. `}</span>
                <span data-lang-vi>{`Còn ${report.orphanIds.length} hành động chưa có chỗ ở. `}</span>
              </>
            )}
            {vagueBuckets.length > 0 && (
              <>
                <span data-lang-en>{`${vagueBuckets.map((b) => bucketById[b.id].en).join(', ')}: named for a thing, so nobody can say what it does. `}</span>
                <span data-lang-vi>{`${vagueBuckets.map((b) => bucketById[b.id].en).join(', ')}: đặt tên theo một thứ, nên không ai nói được nó làm gì. `}</span>
              </>
            )}
            {mixedBuckets.length > 0 && (
              <>
                <span data-lang-en>{`${mixedBuckets.map((b) => bucketById[b.id].en).join(', ')} holds actions that are different jobs. `}</span>
                <span data-lang-vi>{`${mixedBuckets.map((b) => bucketById[b.id].en).join(', ')} đang chứa những hành động thuộc các việc khác nhau. `}</span>
              </>
            )}
            {vagueBuckets.length === 0 && mixedBuckets.length === 0 && report.orphanIds.length === 0 && (
              <>
                <span data-lang-en>Check the cards marked in red: a bucket named for another job does not fit them.</span>
                <span data-lang-vi>Xem các thẻ tô đỏ: bucket mang tên một việc khác không hợp với chúng.</span>
              </>
            )}
          </>
        )}
      </p>

      <h4 className="swabs-h">
        <span data-lang-en>Step 2: which role statement holds too much?</span>
        <span data-lang-vi>Bước 2: câu mô tả vai trò nào chứa quá nhiều?</span>
      </h4>
      <ul className="swabs-roles">
        {ROLE_STATEMENTS.map((s) => (
          <li key={s.id}>
            {mounted ? (
              <button type="button" className={picked === s.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={picked === s.id} onClick={() => setPicked(s.id)}>
                <span data-lang-en>{s.en}</span>
                <span data-lang-vi>{s.vi}</span>
              </button>
            ) : (
              <span>
                <span data-lang-en>{s.en}</span>
                <span data-lang-vi>{s.vi}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
      {mounted && check && (
        <p className={check.tooBig ? 'swabs-verdict is-bad' : 'swabs-verdict'} aria-live="polite">
          <span data-lang-en>{`${check.conjunctions} conjunction${check.conjunctions === 1 ? '' : 's'} and ${check.commas} comma${check.commas === 1 ? '' : 's'}. ${check.tooBig ? 'Two or more in total: this bucket probably has more than one job.' : 'Fewer than two in total: this reads as one job.'}`}</span>
          <span data-lang-vi>{`${check.conjunctions} từ nối và ${check.commas} dấu phẩy. ${check.tooBig ? 'Tổng từ hai trở lên: bucket này nhiều khả năng đang làm hơn một việc.' : 'Tổng dưới hai: câu này đọc lên là một việc.'}`}</span>
        </p>
      )}
    </div>
  );
}
