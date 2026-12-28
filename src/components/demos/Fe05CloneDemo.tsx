import { useState } from 'react';
import { CLONE_SAMPLES, describe, tryCopy, type Copier, type CopyResult } from '../../utils/fe-js-browser-demos.ts';
import { Choice, T } from './FeText.tsx';
import '../../styles/fe05.css';

const WAYS: { id: Copier; code: string }[] = [
  { id: 'spread', code: '{ ...value }' },
  { id: 'json', code: 'JSON.parse(JSON.stringify(value))' },
  { id: 'deepClone', code: 'deepClone(value)' },
  { id: 'structuredClone', code: 'structuredClone(value)' },
];

const verdict = (r: CopyResult, original: string) => {
  if (r.error) return { bad: true, en: 'Throws', vi: 'Ném lỗi' };
  if (r.shared) return { bad: true, en: 'Still shares a value with the original', vi: 'Còn dùng chung giá trị với bản gốc' };
  if (r.text !== original) return { bad: true, en: 'Something changed or was lost', vi: 'Bị đổi hoặc mất dữ liệu' };
  return { bad: false, en: 'A separate, faithful copy', vi: 'Bản copy đúng và độc lập' };
};

export default function Fe05CloneDemo() {
  const [id, setId] = useState(CLONE_SAMPLES[0].id);
  const sample = CLONE_SAMPLES.find((s) => s.id === id)!;
  const original = describe(sample.make());
  return (
    <div className="fek">
      <Choice label="value" value={id} onChange={setId} options={CLONE_SAMPLES.map((s) => ({ value: s.id, en: s.id, vi: s.id }))} />
      <div className="fek-card"><pre>{sample.code}</pre></div>
      <div className="fek-cols two" aria-live="polite">
        {WAYS.map((way) => {
          const result = tryCopy(way.id, sample.make);
          const v = verdict(result, original);
          return (
            <div key={way.id} className={v.bad ? 'fek-card bad' : 'fek-card good'}>
              <b><code>{way.code}</code></b>
              <pre>{result.text}</pre>
              <p><T en={v.en} vi={v.vi} /></p>
            </div>
          );
        })}
      </div>
      <p className="fek-note"><T en="Pick each value in turn. No way gets all of them right." vi="Chọn lần lượt từng giá trị. Không cách nào đúng được hết." /></p>
    </div>
  );
}
