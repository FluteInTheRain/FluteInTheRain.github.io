import React, { useEffect, useId, useState } from 'react';
import {
  GGG_CLUSTER,
  GGG_PLANNED_BIDDERS,
  REMOTE_READ_MS,
  clusterMemory,
  crashPoint,
  splitCacheCost,
  type MemoryMode,
} from './swa-laws-model';
import { B, Sr, num } from './SwaLawsBits';

// "When memory runs out" (arch-intersections-and-laws). Going, Going, Gone launch week: Bid Capture on a
// fixed cluster of ten 16,000 MB machines, 500 MB per instance plus the lot copy. Three ways to hold the
// copy. Logic: swa-laws-model.ts. Deterministic. Controls stay hidden until hydration, so without
// JavaScript the reader sees the starting frame (150,000 bidders, full copy in every instance).

const MODES: { id: MemoryMode; en: string; vi: string }[] = [
  { id: 'full', en: 'Full copy in every instance', vi: 'Mỗi instance giữ trọn bản sao' },
  { id: 'split', en: 'Split the copy across instances', vi: 'Chia bản sao cho các instance' },
  { id: 'elastic', en: 'Full copy, elastic machines', vi: 'Trọn bản sao, máy co giãn' },
];

export default function SwaLawsMemoryDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [users, setUsers] = useState(GGG_PLANNED_BIDDERS);
  const [perInstance, setPerInstance] = useState<number>(GGG_CLUSTER.usersPerInstance);
  const [cacheMb, setCacheMb] = useState<number>(GGG_CLUSTER.cacheMb);
  const [mode, setMode] = useState<MemoryMode>('full');

  const input = { ...GGG_CLUSTER, usersPerInstance: perInstance, cacheMb };
  const r = clusterMemory({ ...input, users, mode });
  const crash = crashPoint(input);
  const extraMs = mode === 'split' && r.instances > 0 ? splitCacheCost(1 / r.instances, REMOTE_READ_MS) : 0;
  const scale = Math.max(r.usedMb, r.capacityMb) * 1.05 || 1;
  const usedPct = (r.usedMb / scale) * 100;
  const capPct = (r.capacityMb / scale) * 100;
  const lab = { users: `${uid}-u`, per: `${uid}-p`, cache: `${uid}-c`, bar: `${uid}-b` };
  const barEn = `Memory used ${num(r.usedMb, 'en')} MB of ${num(r.capacityMb, 'en')} MB available. ${r.fits ? 'It fits.' : 'It does not fit.'}`;
  const barVi = `Bộ nhớ dùng ${num(r.usedMb, 'vi')} MB trên ${num(r.capacityMb, 'vi')} MB có sẵn. ${r.fits ? 'Vừa đủ.' : 'Không đủ.'}`;

  return (
    <div className="swalwd">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <label className="swalwd-slider">
            <span id={lab.users}><B en={`Bidders at once: ${num(users, 'en')}`} vi={`Người bid cùng lúc: ${num(users, 'vi')}`} /></span>
            <input type="range" min={30000} max={200000} step={10000} value={users} aria-labelledby={lab.users} onChange={(e) => setUsers(Number(e.target.value))} />
          </label>
          <label className="swalwd-slider">
            <span id={lab.per}><B en={`Bidders per instance: ${num(perInstance, 'en')}`} vi={`Người bid mỗi instance: ${num(perInstance, 'vi')}`} /></span>
            <input type="range" min={500} max={3000} step={250} value={perInstance} aria-labelledby={lab.per} onChange={(e) => setPerInstance(Number(e.target.value))} />
          </label>
          <label className="swalwd-slider">
            <span id={lab.cache}><B en={`Lot copy size: ${num(cacheMb, 'en')} MB`} vi={`Cỡ bản sao: ${num(cacheMb, 'vi')} MB`} /></span>
            <input type="range" min={250} max={3000} step={250} value={cacheMb} aria-labelledby={lab.cache} onChange={(e) => setCacheMb(Number(e.target.value))} />
          </label>
        </div>
        <div className="sd-controls">
          <div className="sd-group">
            {MODES.map((m) => (
              <button key={m.id} type="button" className={mode === m.id ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>
                <B en={m.en} vi={m.vi} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="swalwd-hint">
        <B
          en={`${GGG_CLUSTER.vms} machines of ${num(GGG_CLUSTER.vmMb, 'en')} MB. Each instance needs ${GGG_CLUSTER.appMb} MB plus its share of the lot copy.`}
          vi={`${GGG_CLUSTER.vms} máy, mỗi máy ${num(GGG_CLUSTER.vmMb, 'vi')} MB. Mỗi instance cần ${GGG_CLUSTER.appMb} MB cộng phần bản sao của nó.`}
        />
      </p>

      <Sr id={lab.bar} en={barEn} vi={barVi} />
      <div className="swalwd-bar" role="img" aria-labelledby={lab.bar}>
        <i className={r.fits ? '' : 'is-bad'} style={{ width: `${usedPct.toFixed(1)}%` }} />
        <em style={{ left: `calc(${capPct.toFixed(1)}% - 1px)` }} />
      </div>
      <div className="swalwd-barlabel">
        <span><B en={`used ${num(r.usedMb, 'en')} MB`} vi={`dùng ${num(r.usedMb, 'vi')} MB`} /></span>
        <span><B en={`black line: ${num(r.capacityMb, 'en')} MB available`} vi={`vạch đen: có ${num(r.capacityMb, 'vi')} MB`} /></span>
      </div>

      <div className="sd-stats">
        <div className="sd-stat"><b>{num(r.instances, 'en')}</b><span><B en="instances" vi="instance" /></span></div>
        <div className={mode === 'full' && users > crash ? 'sd-stat is-bad' : 'sd-stat'}>
          <b><B en={num(crash, 'en')} vi={num(crash, 'vi')} /></b>
          <span><B en="most bidders that fit with a full copy each" vi="số người bid tối đa khi mỗi instance giữ trọn bản sao" /></span>
        </div>
        {mode === 'split' ? (
          <div className="sd-stat"><b><B en={`+${num(extraMs, 'en', 2)} ms`} vi={`+${num(extraMs, 'vi', 2)} ms`} /></b><span><B en="extra per read, on average" vi="thêm mỗi lần đọc, trung bình" /></span></div>
        ) : (
          <div className="sd-stat"><b>{r.vmsUsed}</b><span><B en="machines in use" vi="số máy đang dùng" /></span></div>
        )}
      </div>

      <p className={r.fits ? 'swalwd-verdict' : 'swalwd-verdict is-bad'}>
        {!r.fits ? (
          <B
            en={`Out of memory. Every new instance brings the whole ${num(cacheMb, 'en')} MB copy, so the cluster falls over above ${num(crash, 'en')} bidders: below the ${num(GGG_PLANNED_BIDDERS, 'en')} the style was chosen for.`}
            vi={`Hết bộ nhớ. Mỗi instance mới mang theo trọn bản sao ${num(cacheMb, 'vi')} MB, nên cụm máy sập khi vượt ${num(crash, 'vi')} người bid: thấp hơn mức ${num(GGG_PLANNED_BIDDERS, 'vi')} mà style được chọn để gánh.`}
          />
        ) : mode === 'split' ? (
          <B
            en={`It fits: each instance holds one slice. The price is speed: most reads now fetch the slice from another instance, about ${num(extraMs, 'en', 2)} ms more each, if a remote read takes ${REMOTE_READ_MS} ms.`}
            vi={`Vừa: mỗi instance giữ một phần. Cái giá là tốc độ: phần lớn lần đọc giờ phải lấy từ instance khác, thêm khoảng ${num(extraMs, 'vi', 2)} ms mỗi lần, nếu một lần đọc từ xa mất ${REMOTE_READ_MS} ms.`}
          />
        ) : mode === 'elastic' ? (
          <B
            en={`It fits because the platform grows to ${r.vmsUsed} machines. The price is money and a platform that can add machines on demand.`}
            vi={`Vừa, vì nền tảng nới ra ${r.vmsUsed} máy. Cái giá là tiền, và một nền tảng thêm được máy khi cần.`}
          />
        ) : (
          <B
            en={`It fits for now: ${num(users, 'en')} bidders is at or below the ${num(crash, 'en')} limit. Push the bidders past it and watch the bar.`}
            vi={`Tạm vừa: ${num(users, 'vi')} người bid vẫn chưa vượt giới hạn ${num(crash, 'vi')}. Kéo số người bid vượt mức đó và nhìn thanh bộ nhớ.`}
          />
        )}
      </p>
    </div>
  );
}
