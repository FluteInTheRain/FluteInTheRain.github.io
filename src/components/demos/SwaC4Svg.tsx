import React from 'react';
import { head, wrap, cylinder } from './swa-c4-draw';
import type { BoxGeom, EdgeGeom } from './swa-c4-layout';

// Drawing pieces shared by the three C4 demos (arch-diagramming-c4): the same shapes and classes as the
// static Swa C4 figures (class names come from SwaC4Style.astro), written for React.

/** A bilingual run of text: both spans are rendered, the page CSS shows one. */
export function B({ en, vi }: { en: React.ReactNode; vi: React.ReactNode }) {
  return (
    <>
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </>
  );
}

/** A screen-reader label with both languages, referenced by aria-labelledby. */
export function Sr({ id, en, vi }: { id: string; en: string; vi: string }) {
  return (
    <span id={id} className="sr-only">
      <span data-lang-en>{en}</span>
      <span data-lang-vi>{vi}</span>
    </span>
  );
}

export const num = (n: number, lang: 'en' | 'vi', digits = 0) =>
  n.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** One bilingual SVG label. */
export function T({ x, y, a = 'middle', c = '', en, vi }: { x: number; y: number; a?: 'start' | 'middle' | 'end'; c?: string; en: string; vi: string }) {
  return (
    <text x={x} y={y} textAnchor={a} className={c}>
      <tspan data-lang-en>{en}</tspan>
      <tspan data-lang-vi>{vi}</tspan>
    </text>
  );
}

/** Wrapped bilingual SVG text: one <text> per language, each wrapped on its own. */
export function Para({ x, y, a = 'start', c = '', en, vi, max = 24, lh = 16 }: { x: number; y: number; a?: 'start' | 'middle' | 'end'; c?: string; en: string; vi: string; max?: number; lh?: number }) {
  const one = (lang: 'en' | 'vi', s: string) => {
    const attr = lang === 'en' ? { 'data-lang-en': '' } : { 'data-lang-vi': '' };
    return (
      <text x={x} y={y} textAnchor={a} className={c} {...attr}>
        {wrap(s, max).map((t, i) => (
          <tspan key={i} x={x} dy={i === 0 ? 0 : lh}>{t}</tspan>
        ))}
      </text>
    );
  };
  return (
    <>
      {one('en', en)}
      {one('vi', vi)}
    </>
  );
}

const CLASS: Record<string, string> = { person: 'sh-person', ours: 'sh-ours', comp: 'sh-ours', db: 'sh-ours', ext: 'sh-ext', focus: 'sh-focus', plain: 'sh-plain', red: 'sh-red', gold: 'sh-gold' };

export type DrawKind = keyof typeof CLASS;
export interface DrawBox {
  x: number; y: number; w: number; h: number; kind: DrawKind;
  nameEn: string; nameVi: string; typeEn?: string; typeVi?: string; descEn?: string; descVi?: string;
  /** extra class on the shape, for a demo that restyles it */
  shapeClass?: string;
}

/** One box: outline, glyph and fill say what it is; up to three lines of text (name lines split by |). */
export function Box({ g }: { g: DrawBox | BoxGeom }) {
  const d = g as DrawBox;
  const cls = d.shapeClass ?? CLASS[g.kind];
  const cyl = g.kind === 'db' ? cylinder(g.x, g.y, g.w, g.h) : null;
  const en = g.nameEn.split('|');
  const vi = g.nameVi.split('|');
  const lines: { c: string; en: string; vi: string }[] = Array.from({ length: Math.max(en.length, vi.length) }, (_, i) => ({ c: 't-name', en: en[i] ?? '', vi: vi[i] ?? '' }));
  if (g.typeEn !== undefined) lines.push({ c: 't-type', en: `[${g.typeEn}]`, vi: `[${g.typeVi ?? g.typeEn}]` });
  if (g.descEn !== undefined) lines.push({ c: 't-type', en: g.descEn, vi: g.descVi ?? g.descEn });
  const gap = 17;
  const top = g.y + g.h / 2 - ((lines.length - 1) * gap) / 2 + 5 + (g.kind === 'db' ? 6 : 0);
  return (
    <g>
      {cyl ? (
        <g>
          <path d={cyl.body} className={cls} />
          <path d={cyl.lid} className={cls} style={{ fill: 'none' }} />
        </g>
      ) : (
        <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={g.kind === 'person' ? 14 : 4} className={cls} />
      )}
      {g.kind === 'person' && <circle cx={g.x + g.w / 2} cy={g.y - 9} r={8} className={cls} />}
      {g.kind === 'comp' && (
        <g>
          <rect x={g.x - 7} y={g.y + 12} width={14} height={7} rx={1} className={cls} />
          <rect x={g.x - 7} y={g.y + 26} width={14} height={7} rx={1} className={cls} />
        </g>
      )}
      {lines.map((l, i) => (
        <T key={i} x={g.x + g.w / 2} y={top + i * gap} c={l.c} en={l.en} vi={l.vi} />
      ))}
    </g>
  );
}

/** One arrow: polyline, plain-polygon head, solid or dotted, and a label beside it. */
export function Edge({ geom, dotted = false, en, vi }: { geom: EdgeGeom; dotted?: boolean; en: string; vi: string }) {
  const { pts } = geom;
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return (
    <g>
      <path d={d} className={dotted ? 'ln-dot' : 'ln'} />
      <polygon points={head(a[0], a[1], b[0], b[1])} className="hd" />
      <Para x={geom.lx} y={geom.ly} a={geom.la} c="t-lbl" en={en} vi={vi} max={geom.max} lh={15} />
    </g>
  );
}

export interface KeyItem { k: 'person' | 'ours' | 'ext' | 'db' | 'solid' | 'dotted' | 'focus'; en: string; vi: string }

/** A one-row key under a demo drawing. Labels are short, so each is a single line. */
export function KeyRow({ x, y, w, items }: { x: number; y: number; w: number; items: KeyItem[] }) {
  const step = (w - 78) / items.length;
  return (
    <g>
      <rect x={x} y={y} width={w} height={34} rx={6} className="sh-key" />
      <T x={x + 12} y={y + 22} a="start" c="t-name" en="Key" vi="Chú giải" />
      {items.map((it, i) => {
        const gx = x + 78 + i * step;
        const gy = y + 8;
        const c = it.k === 'db' ? cylinder(gx + 5, gy - 1, 20, 20, 4) : null;
        return (
          <g key={it.k}>
            {it.k === 'person' && (
              <g>
                <circle cx={gx + 15} cy={gy + 2} r={4} className="sh-person" />
                <rect x={gx} y={gy + 6} width={30} height={12} rx={6} className="sh-person" />
              </g>
            )}
            {it.k === 'ours' && <rect x={gx} y={gy + 2} width={30} height={16} rx={3} className="sh-ours" />}
            {it.k === 'focus' && <rect x={gx} y={gy + 2} width={30} height={16} rx={3} className="sh-focus" />}
            {it.k === 'ext' && <rect x={gx} y={gy + 2} width={30} height={16} rx={3} className="sh-ext" />}
            {c && (
              <g>
                <path d={c.body} className="sh-ours" />
                <path d={c.lid} className="sh-ours" style={{ fill: 'none' }} />
              </g>
            )}
            {(it.k === 'solid' || it.k === 'dotted') && (
              <g>
                <path d={`M${gx},${gy + 10} L${gx + 30},${gy + 10}`} className={it.k === 'solid' ? 'ln' : 'ln-dot'} />
                <polygon points={head(gx, gy + 10, gx + 30, gy + 10, 8)} className="hd" />
              </g>
            )}
            <T x={gx + 36} y={y + 22} a="start" c="t-type" en={it.en} vi={it.vi} />
          </g>
        );
      })}
    </g>
  );
}
