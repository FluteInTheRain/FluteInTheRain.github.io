// Series page: shows "done / total" questions beside each quiz post, from the synced progress.
// Without JS, without an API address, without a stored secret or without a server nothing is shown (the counts stay hidden).

import { fetchAll } from '../utils/progress-client';
import { forgetSecret, loadSecret } from '../utils/progress-secret';
import { doneCount } from '../utils/progress-sync';
import { API_BASE } from './progress-config';

const boxes = [...document.querySelectorAll<HTMLElement>('[data-quiz-count]')];

let store: Storage | null = null;
try { store = window.localStorage; } catch { store = null; }
const secret = API_BASE && boxes.length ? loadSecret(store) : null;

if (secret) {
  void fetchAll({ base: API_BASE, secret, onUnauthorized: () => forgetSecret(store) }).then((all) => {
    if (!all) return;
    for (const box of boxes) {
      const done = doneCount(all[box.dataset.post ?? ''] ?? {});
      const total = box.dataset.total ?? '0';
      box.replaceChildren();
      for (const [attr, text] of [['data-lang-en', `${done} / ${total} questions`], ['data-lang-vi', `${done} / ${total} câu`]] as const) {
        const span = document.createElement('span');
        span.setAttribute(attr, '');
        span.textContent = text;
        box.append(span);
      }
      box.hidden = false;
    }
  });
}
