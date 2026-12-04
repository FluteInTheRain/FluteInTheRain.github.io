import React, { useEffect, useId, useState } from 'react';
import { ELEMENTS, insideOneBox, zoomView, breadcrumb, type ZoomLevel } from './swa-c4-model';
import { BREADCRUMB_VI, EDGE_TECH, LABEL_VI, LAYOUT, LEVEL_NAME } from './swa-c4-layout';
import { B, Box, Edge, KeyRow, Sr, T } from './SwaC4Svg';

// "Zoom in on the ordering site" (arch-diagramming-c4). One slider over the Silicon Sandwiches model: context,
// containers, components. The boxes and arrows come from zoomView(level) in swa-c4-model.ts, so an arrow that
// runs inside one box disappears and the outside systems never move. Deterministic. Controls stay hidden
// until hydration, so without JavaScript the reader sees the context level.

const LEVELS: ZoomLevel[] = ['context', 'container', 'component'];

export default function SwaC4ZoomDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [step, setStep] = useState(0);
  const level = LEVELS[step];
  const view = zoomView(level);
  const layout = LAYOUT[level];
  const crumbs = breadcrumb(level);
  const hidden = insideOneBox(level);
  const externals = view.elements.filter((id) => ELEMENTS.find((e) => e.id === id)?.kind === 'external').length;
  const H = layout.h + 46;
  const lab = { slider: `${uid}-s`, svg: `${uid}-d` };
  const name = LEVEL_NAME[level];

  const verdict: Record<ZoomLevel, { en: string; vi: string }> = {
    context: {
      en: `The whole system is one box. The ${hidden} arrows between its parts are not drawn; only the arrows that cross its border stay.`,
      vi: `Cả hệ thống là một hộp. ${hidden} mũi tên giữa các phần bên trong không được vẽ; chỉ còn những mũi tên đi qua biên của nó.`,
    },
    container: {
      en: `The box opens into three containers. The ${hidden} arrows between parts of the Order API vanish into it, and the card arrow now starts at the Order API, not at the ordering site.`,
      vi: `Hộp mở ra thành ba container. ${hidden} mũi tên giữa các phần của Order API biến mất vào trong nó, và mũi tên trừ thẻ giờ bắt đầu từ Order API, không còn từ cả trang đặt hàng.`,
    },
    component: {
      en: 'The Order API opens into five components. The same three outside systems are still there, and each arrow that left the Order API now starts at the component that sends it. People are gone: they only use the web app.',
      vi: 'Order API mở ra thành năm component. Ba hệ thống ngoài vẫn còn nguyên, và mỗi mũi tên rời Order API giờ bắt đầu từ component gửi nó. Người dùng không còn trong hình: họ chỉ dùng web app.',
    },
  };

  const ariaEn = `${layout.title.en}. ${view.elements.length} boxes and ${view.edges.length} arrows.`;
  const ariaVi = `${layout.title.vi}. ${view.elements.length} hộp và ${view.edges.length} mũi tên.`;

  return (
    <div className="swac4d">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <label className="swac4d-slider">
            <span id={lab.slider}>
              <B en={`Zoom level: ${name.en}`} vi={`Mức zoom: ${name.vi}`} />
            </span>
            <input type="range" min={0} max={2} step={1} value={step} aria-labelledby={lab.slider} onChange={(e) => setStep(Number(e.target.value))} />
          </label>
        </div>
      </div>
      <p className="swac4d-crumb">
        <B en={crumbs.join(' › ')} vi={crumbs.map((_, i) => BREADCRUMB_VI[i]).join(' › ')} />
      </p>

      <div className="swac4 swac4d-draw">
        <Sr id={lab.svg} en={ariaEn} vi={ariaVi} />
        <svg viewBox={`0 0 880 ${H}`} role="img" aria-labelledby={lab.svg}>
          <T x={20} y={28} a="start" c="t-title" en={layout.title.en} vi={layout.title.vi} />
          {layout.boundary && (
            <g>
              <rect x={layout.boundary.x} y={layout.boundary.y} width={layout.boundary.w} height={layout.boundary.h} rx={10} className="sh-bound" />
              <T x={layout.boundary.lx} y={layout.boundary.ly} a={layout.boundary.la} c="t-note" en={layout.boundary.labelEn} vi={layout.boundary.labelVi} />
            </g>
          )}
          {view.elements.map((id) => (
            <Box key={id} g={layout.boxes[id]} />
          ))}
          {view.edges.map((e) => {
            const key = `${e.from}>${e.to}`;
            const tech = level === 'context' ? '' : EDGE_TECH[key] ? `, ${EDGE_TECH[key]}` : '';
            return <Edge key={key} geom={layout.edges[key]} dotted={e.async} en={`${e.label}${tech}`} vi={`${LABEL_VI[e.label]}${tech}`} />;
          })}
          <KeyRow
            x={20}
            y={layout.h + 4}
            w={840}
            items={[
              { k: 'person', en: 'Person', vi: 'Người' },
              { k: 'ours', en: 'Our program', vi: 'Của mình' },
              { k: 'db', en: 'Data store', vi: 'Nơi lưu dữ liệu' },
              { k: 'ext', en: 'Outside system', vi: 'Hệ thống ngoài' },
              { k: 'solid', en: 'Asks, waits', vi: 'Hỏi, chờ' },
              { k: 'dotted', en: 'Fire and forget', vi: 'Gửi rồi thôi' },
            ]}
          />
        </svg>
      </div>

      <div className="sd-stats">
        <div className="sd-stat"><b>{view.elements.length}</b><span><B en="boxes drawn" vi="hộp được vẽ" /></span></div>
        <div className="sd-stat"><b>{view.edges.length}</b><span><B en="arrows drawn" vi="mũi tên được vẽ" /></span></div>
        <div className="sd-stat"><b>{hidden}</b><span><B en="arrows inside one box, not drawn" vi="mũi tên nằm trong một hộp, không vẽ" /></span></div>
        <div className="sd-stat"><b>{externals}</b><span><B en="outside systems, same at every level" vi="hệ thống ngoài, mức nào cũng như nhau" /></span></div>
      </div>
      <p className="swac4d-verdict"><B en={verdict[level].en} vi={verdict[level].vi} /></p>
    </div>
  );
}
