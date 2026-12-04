import React, { useEffect, useId, useState } from 'react';
import { greyscaleSurvivors, type ColourMode, type LookElement } from './swa-c4-model';
import { cylinder } from './swa-c4-draw';
import { B, Sr, T } from './SwaC4Svg';

// "Print it in black and white" (arch-diagramming-c4). Three boxes that differ by hue only, then by hue and
// shape. In greyscale the model (greyscaleSurvivors) counts how many can still be told apart. Deterministic.
// Controls stay hidden until hydration, so without JavaScript the reader sees the colour-only frame.

type Cue = 'colour' | 'shape';
const NAMES = [
  { en: 'Order API', vi: 'Order API', hue: 'red', shape: 'box' },
  { en: 'Payment provider', vi: 'Cổng thanh toán', hue: 'gold', shape: 'dashed' },
  { en: 'Database', vi: 'Database', hue: 'grey', shape: 'cylinder' },
];
const HUE_CLASS: Record<string, string> = { red: 'sh-red', gold: 'sh-gold', grey: 'sh-plain' };

export default function SwaC4GreyDemo() {
  const uid = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [mode, setMode] = useState<ColourMode>('colour');
  const [cue, setCue] = useState<Cue>('colour');

  const looks: LookElement[] = NAMES.map((n) => ({ name: n.en, hue: n.hue, shape: cue === 'shape' ? n.shape : 'box' }));
  const apart = greyscaleSurvivors(looks, mode);
  const lab = { svg: `${uid}-d` };
  const X = [40, 270, 500];

  const ariaEn = `Three boxes, Order API, Payment provider and Database, drawn in ${mode === 'colour' ? 'colour' : 'greyscale'}, ${cue === 'shape' ? 'with a different shape for each' : 'all with the same rectangle shape'}. ${apart} of 3 can be told apart.`;
  const ariaVi = `Ba hộp, Order API, Cổng thanh toán và Database, vẽ ${mode === 'colour' ? 'có màu' : 'trắng đen'}, ${cue === 'shape' ? 'mỗi hộp một hình khác nhau' : 'cả ba đều là hình chữ nhật'}. Phân biệt được ${apart} trên 3.`;

  return (
    <div className="swac4d">
      <div hidden={!mounted}>
        <div className="sd-controls">
          <div className="sd-group" role="group" aria-label="View">
            <span><B en="View:" vi="Cách xem:" /></span>
            {(['colour', 'greyscale'] as ColourMode[]).map((m) => (
              <button key={m} type="button" className={mode === m ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={mode === m} onClick={() => setMode(m)}>
                <B en={m === 'colour' ? 'Colour' : 'Black and white'} vi={m === 'colour' ? 'Có màu' : 'Trắng đen'} />
              </button>
            ))}
          </div>
          <div className="sd-group" role="group" aria-label="Cue">
            <span><B en="Boxes differ by:" vi="Các hộp khác nhau bởi:" /></span>
            {(['colour', 'shape'] as Cue[]).map((c) => (
              <button key={c} type="button" className={cue === c ? 'sd-btn is-on' : 'sd-btn'} aria-pressed={cue === c} onClick={() => setCue(c)}>
                <B en={c === 'colour' ? 'Colour only' : 'Colour and shape'} vi={c === 'colour' ? 'Chỉ màu' : 'Màu và hình'} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="swac4 swac4d-draw">
        <Sr id={lab.svg} en={ariaEn} vi={ariaVi} />
        <svg viewBox="0 0 720 230" role="img" aria-labelledby={lab.svg}>
          <T x={20} y={28} a="start" c="t-title" en="Three kinds of box, seen in colour and in black and white" vi="Ba loại hộp, nhìn bằng màu và bằng trắng đen" />
          {NAMES.map((n, i) => {
            const cls = mode === 'colour' ? HUE_CLASS[n.hue] : 'sh-plain';
            const shape = cue === 'shape' ? n.shape : 'box';
            const x = X[i];
            const cyl = shape === 'cylinder' ? cylinder(x, 56, 180, 78) : null;
            return (
              <g key={n.en}>
                {cyl ? (
                  <g>
                    <path d={cyl.body} className={cls} />
                    <path d={cyl.lid} className={cls} style={{ fill: 'none' }} />
                  </g>
                ) : (
                  <rect x={x} y={56} width={180} height={78} rx={4} className={cls} style={shape === 'dashed' ? { strokeDasharray: '7 4' } : undefined} />
                )}
                <T x={x + 90} y={shape === 'cylinder' ? 102 : 96} c="t-name" en={n.en} vi={n.vi} />
              </g>
            );
          })}
          <rect x={20} y={170} width={680} height={44} rx={6} className="sh-key" />
          <T x={32} y={198} a="start" c="t-name" en="Key" vi="Chú giải" />
          <T x={100} y={198} a="start" c="t-note" en={cue === 'shape' ? 'Plain outline: our program. Dashed outline: outside the company. Cylinder: data store.' : 'Red tint: our program. Gold tint: outside the company. Grey: data store.'} vi={cue === 'shape' ? 'Viền liền: chương trình của mình. Viền nét đứt: bên ngoài công ty. Hình trụ: nơi lưu dữ liệu.' : 'Nền đỏ nhạt: chương trình của mình. Nền vàng nhạt: bên ngoài công ty. Xám: nơi lưu dữ liệu.'} />
        </svg>
      </div>

      <div className="sd-stats">
        <div className={apart < 3 ? 'sd-stat is-bad' : 'sd-stat'}><b>{apart} / 3</b><span><B en="boxes you can still tell apart" vi="hộp còn phân biệt được" /></span></div>
      </div>
      <p className={apart < 3 ? 'swac4d-verdict is-bad' : 'swac4d-verdict'}>
        {apart < 3 ? (
          <B
            en="With hue as the only difference, the three boxes turn into one grey and the key explains nothing. A colour-blind reader or a black-and-white printout loses the same information."
            vi="Khi chỉ khác nhau bằng màu, ba hộp thành một mảng xám và chú giải chẳng còn giải thích được gì. Người bị mù màu hay bản in trắng đen mất đúng phần thông tin đó."
          />
        ) : mode === 'greyscale' ? (
          <B
            en="Shape still tells the three apart with no colour at all. Colour is now a bonus, not the message."
            vi="Hình dạng vẫn phân biệt được cả ba dù không còn màu. Màu giờ chỉ là phần thêm, không còn là thông điệp."
          />
        ) : (
          <B
            en="In colour, all three read fine, and shape would carry them even in black and white. Switch the view to try."
            vi="Có màu thì cả ba đều rõ, và hình dạng sẽ gánh việc ngay cả khi in trắng đen. Đổi cách xem để thử."
          />
        )}
      </p>
    </div>
  );
}
