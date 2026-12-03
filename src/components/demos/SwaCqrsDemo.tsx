import React, { useEffect, useId, useState } from 'react';
import { CQRS_REASON_TEXT, CQRS_SKEW_LIMIT, cqrsAdvice } from './swa-choosing-model';
import { B, Sr, num } from './SwaChoosingBits';

// "One store or two?" (arch-choosing-a-style-and-patterns). Reads per second, writes per second and a lag budget
// go in; the verdict and its reason come out of cqrsAdvice in swa-choosing-model.ts (tested). Deterministic.
// Controls stay hidden until hydration, so without JavaScript the reader sees the first frame (1,000 reads, 10
// writes, 2 seconds of lag) and no dead controls.

const READS = [10, 100, 500, 1000, 5000];
const WRITES = [1, 10, 50, 100, 500];
const LAGS = [0, 1, 2, 5, 30];
const START = { reads: 1000, writes: 10, lag: 2 };

export default function SwaCqrsDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [s, setS] = useState(START);
  const adv = cqrsAdvice(s.reads, s.writes, s.lag);
  const peak = Math.max(s.reads, s.writes);
  const ids = { r: `${uid}-r`, w: `${uid}-w`, l: `${uid}-l` };
  const group = (id: string, label: { en: string; vi: string }, values: number[], key: 'reads' | 'writes' | 'lag', unit?: { en: string; vi: string }) => (
    <>
      <Sr id={id} en={label.en} vi={label.vi} />
      <div className="sd-group" role="group" aria-labelledby={id}>
        <span><B en={`${label.en}:`} vi={`${label.vi}:`} /></span>
        {values.map((v) => (
          <button key={v} type="button" className={s[key] === v ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={s[key] === v} onClick={() => setS({ ...s, [key]: v })}>
            <B en={`${num(v, 'en')}${unit ? ` ${unit.en}` : ''}`} vi={`${num(v, 'vi')}${unit ? ` ${unit.vi}` : ''}`} />
          </button>
        ))}
      </div>
    </>
  );

  return (
    <div className="swacd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          {group(ids.r, { en: 'Reads per second', vi: 'Đọc mỗi giây' }, READS, 'reads')}
        </div>
        <div className="sd-controls">
          {group(ids.w, { en: 'Writes per second', vi: 'Ghi mỗi giây' }, WRITES, 'writes')}
        </div>
        <div className="sd-controls">
          {group(ids.l, { en: 'Lag budget', vi: 'Ngưỡng trễ' }, LAGS, 'lag', { en: 's', vi: 's' })}
          <button type="button" className="sd-btn sd-run" onClick={() => setS(START)}><B en="Start over" vi="Làm lại từ đầu" /></button>
        </div>
      </div>

      <p className="swacd-hint">
        <B
          en={`${num(s.reads, 'en')} reads and ${num(s.writes, 'en')} writes per second. A reader may see data up to ${num(s.lag, 'en')} s old.`}
          vi={`${num(s.reads, 'vi')} lượt đọc và ${num(s.writes, 'vi')} lượt ghi mỗi giây. Người đọc có thể thấy dữ liệu cũ tới ${num(s.lag, 'vi')} giây.`}
        />
      </p>

      <div>
        <div className="swacd-bar-row">
          <span><B en="Reads" vi="Đọc" /></span>
          <span className="track"><span className="fill" style={{ width: `${(s.reads / peak) * 100}%` }} /></span>
          <span className="v"><B en={`${num(s.reads, 'en')} /s`} vi={`${num(s.reads, 'vi')} /s`} /></span>
        </div>
        <div className="swacd-bar-row">
          <span><B en="Writes" vi="Ghi" /></span>
          <span className="track"><span className="fill red" style={{ width: `${(s.writes / peak) * 100}%` }} /></span>
          <span className="v"><B en={`${num(s.writes, 'en')} /s`} vi={`${num(s.writes, 'vi')} /s`} /></span>
        </div>
      </div>

      <div className="sd-stats">
        <div className="sd-stat"><b><B en={`${num(adv.skew, 'en', adv.skew % 1 ? 1 : 0)}x`} vi={`${num(adv.skew, 'vi', adv.skew % 1 ? 1 : 0)}x`} /></b><span><B en={`bigger side vs smaller (split from ${CQRS_SKEW_LIMIT}x)`} vi={`bên lớn so với bên nhỏ (tách từ ${CQRS_SKEW_LIMIT}x)`} /></span></div>
        <div className={adv.verdict === 'split' ? 'sd-stat is-bad' : 'sd-stat'}><b>{adv.verdict === 'split' ? '2' : '1'}</b><span><B en="stores" vi="store" /></span></div>
      </div>

      <p className={adv.verdict === 'split' ? 'swacd-verdict is-bad' : 'swacd-verdict'}>
        <B
          en={`${adv.verdict === 'split' ? 'Split into a write store and a read copy.' : 'One store.'} ${CQRS_REASON_TEXT[adv.reason].en}`}
          vi={`${adv.verdict === 'split' ? 'Tách thành store ghi và bản sao đọc.' : 'Một store.'} ${CQRS_REASON_TEXT[adv.reason].vi}`}
        />
      </p>
    </div>
  );
}
