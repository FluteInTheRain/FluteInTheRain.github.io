import React from 'react';

// Small pieces shared by the three space-based demos (arch-space-based-load-spikes).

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
