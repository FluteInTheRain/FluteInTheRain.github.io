import React from 'react';

// Small pieces shared by the three risk demos (arch-risk-matrix-and-risk-storming).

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

export const BAND_NAME = {
  low: { en: 'Low', vi: 'Thấp' },
  medium: { en: 'Medium', vi: 'Trung bình' },
  high: { en: 'High', vi: 'Cao' },
} as const;

export const bandClass = (band: 'low' | 'medium' | 'high') => (band === 'high' ? 'is-high' : band === 'medium' ? 'is-med' : '');
