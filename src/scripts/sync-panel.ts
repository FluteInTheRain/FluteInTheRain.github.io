// The sync panel under the quiz bar (markup: src/components/quiz/QuizSync.astro). It owns the buttons and the key
// screens; the quiz script owns the connection and tells it what to show through render().

import { generateKey, isValidKey, saveSecret, shareLink } from '../utils/progress-secret';
import { renderQrSvg } from '../utils/qr';
import type { Store } from '../utils/quiz';

/** none = no key; wait = key stored, server not heard from yet (no status shown); ok / off = last request worked / failed */
export type SyncState = 'none' | 'wait' | 'ok' | 'off';
export type PanelError = 'format' | 'save' | null;

export interface PanelControl {
  store: Store | null;
  /** the key stored on this device, or null */
  getKey(): string | null;
  /** a key was just stored (created or pasted): connect with it */
  onKey(key: string): void;
  /** the user asked to forget the key on this device */
  onForget(): void;
  pageUrl(): string;
}

const bilingual = (en: string, vi: string) => {
  const frag = document.createDocumentFragment();
  for (const [attr, text] of [['data-lang-en', en], ['data-lang-vi', vi]] as const) {
    const span = document.createElement('span');
    span.setAttribute(attr, '');
    span.textContent = text;
    frag.append(span);
  }
  return frag;
};

export function mountSyncPanel(root: HTMLElement, ctl: PanelControl): {
  render(state: SyncState, error?: PanelError): void;
  /** ask before using the key a link carried; `replaces` is true when this device already holds a different key */
  offer(key: string, replaces: boolean): void;
} {
  const box = root.querySelector<HTMLElement>('[data-sync]');
  const q = <T extends HTMLElement = HTMLElement>(name: string) => root.querySelector<T>(`[data-sync-${name}]`);
  let setupOpen = false;
  let state: SyncState = 'none';
  let error: PanelError = null;
  let offered: string | null = null;

  function paint() {
    if (!box || !ctl.store) return; // no storage on this device: sync can never be set up, so show nothing
    box.hidden = false;
    q('open')!.hidden = state !== 'none' || setupOpen;
    q('ok')!.hidden = state !== 'ok';
    q('off')!.hidden = state !== 'off';
    q('share-open')!.hidden = state === 'none';
    q('forget')!.hidden = state === 'none';
    q('setup')!.hidden = !setupOpen;
    // one key per device: once there is a key, creating or pasting another needs "Forget on this device" first
    q('create-row')!.hidden = state !== 'none';
    q('form')!.hidden = state !== 'none';
    q('adopt')!.hidden = offered === null;
    q('error-format')!.hidden = error !== 'format';
    q('error-save')!.hidden = error !== 'save';
  }

  function render(next: SyncState, err: PanelError = null) {
    state = next;
    error = err;
    if (err) setupOpen = true;
    paint();
  }

  function offer(key: string, replaces: boolean) {
    if (!ctl.store) return;
    offered = key;
    q('adopt-new')!.hidden = replaces;
    q('adopt-replace')!.hidden = !replaces;
    paint();
    q('adopt-no')?.focus();
  }
  q('adopt-yes')?.addEventListener('click', () => {
    const key = offered;
    offered = null;
    if (key && saveSecret(ctl.store, key)) { paint(); ctl.onKey(key); } else { error = 'save'; setupOpen = true; paint(); }
  });
  q('adopt-no')?.addEventListener('click', () => { offered = null; paint(); });

  const closeSetup = () => { setupOpen = false; q('created')!.hidden = true; error = null; paint(); };
  const closeShare = () => { q('share')!.hidden = true; q('qr')!.replaceChildren(); };

  /** copy `text`; on success the button says "Copied" for a moment, on failure the field is selected for a manual copy */
  async function copy(text: string, btn: HTMLElement, field?: HTMLInputElement | null) {
    try {
      await navigator.clipboard.writeText(text);
      const old = [...btn.childNodes];
      btn.replaceChildren(bilingual('Copied', 'Đã chép'));
      setTimeout(() => btn.replaceChildren(...old), 1500);
    } catch {
      field?.select();
    }
  }

  q('open')?.addEventListener('click', () => { setupOpen = true; paint(); });
  root.querySelectorAll<HTMLElement>('[data-sync-close]').forEach((b) => b.addEventListener('click', () => (b.dataset.syncClose === 'share' ? closeShare() : closeSetup())));

  q('create')?.addEventListener('click', () => {
    const key = generateKey();
    if (!saveSecret(ctl.store, key)) { error = 'save'; paint(); return; }
    q<HTMLInputElement>('created-key')!.value = key;
    q('created')!.hidden = false;
    error = null;
    ctl.onKey(key);
  });

  q<HTMLFormElement>('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = q<HTMLInputElement>('input')!;
    const value = input.value.trim();
    if (!isValidKey(value)) { error = 'format'; paint(); input.focus(); return; }
    if (!saveSecret(ctl.store, value)) { error = 'save'; paint(); return; }
    input.value = '';
    closeSetup();
    ctl.onKey(value);
  });

  q('share-open')?.addEventListener('click', () => {
    const key = ctl.getKey();
    if (!key) return;
    const link = shareLink(ctl.pageUrl(), key);
    q<HTMLInputElement>('link')!.value = link;
    q('share')!.hidden = false;
    q('qr-off')!.hidden = true;
    const holder = q('qr')!;
    holder.replaceChildren();
    renderQrSvg(link, 'QR code of the link')
      .then((svg) => {
        const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
        holder.replaceChildren(document.importNode(doc.documentElement, true));
      })
      .catch(() => { q('qr-off')!.hidden = false; });
  });

  root.querySelectorAll<HTMLElement>('[data-sync-copy]').forEach((btn) => btn.addEventListener('click', () => {
    const field = btn.dataset.syncCopy === 'link' ? q<HTMLInputElement>('link') : q<HTMLInputElement>('created-key');
    if (field) void copy(field.value, btn, field);
  }));
  q('copy-key')?.addEventListener('click', (e) => {
    const key = ctl.getKey();
    if (key) void copy(key, e.currentTarget as HTMLElement);
  });

  q('forget')?.addEventListener('click', () => { closeShare(); closeSetup(); ctl.onForget(); });

  return { render, offer };
}
