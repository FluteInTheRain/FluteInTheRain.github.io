// Quiz player: turns the static markup of /blog/<post>/quiz/ into one-question-at-a-time with immediate grading.
// All logic that can be tested lives in src/utils/quiz.ts; this file only wires it to the DOM.

import { gradeAnswer, loadProgress, saveProgress, scoreByLevel, type Store } from '../utils/quiz';
import { createPushQueue, fetchAll, loadTimes, saveTimes, type Api } from '../utils/progress-client';
import { forgetSecret, loadSecret, saveSecret } from '../utils/progress-secret';
import { fromLegacy, winners, type PostProgress } from '../utils/progress-sync';
import { API_BASE } from './progress-config';
import type { Level } from '../data/quiz/types';

const root = document.querySelector<HTMLElement>('[data-quiz]');

if (root) {
  const slug = root.dataset.post ?? '';
  const key = `quiz:${slug}`;
  let store: Store | null = null;
  try { store = window.localStorage; } catch { store = null; }

  const sets = [...root.querySelectorAll<HTMLElement>('.quiz-set')];
  const questions = [...root.querySelectorAll<HTMLElement>('.quiz-q')];
  const summary = root.querySelector<HTMLElement>('[data-summary]')!;
  const progressBox = root.querySelector<HTMLElement>('[data-bar]')!;
    const progressDone = root.querySelector<HTMLElement>('[data-progress-done]')!;
  const chips = [...root.querySelectorAll<HTMLButtonElement>('[data-goto-set]')];

  const qChips = [...root.querySelectorAll<HTMLButtonElement>('[data-goto-q]')];
  const qNavs = [...root.querySelectorAll<HTMLElement>('[data-q-nav]')];

  let progress = loadProgress(store, key);
  let current = -1;

  const answerOf = (q: HTMLElement) => (q.dataset.answer ?? '').split(',');
  const optionsOf = (q: HTMLElement) => [...q.querySelectorAll<HTMLButtonElement>('.quiz-opt')];
  const isAnswered = (q: HTMLElement) => Boolean(progress[q.dataset.q ?? '']);
  const setOf = (q: HTMLElement) => q.closest<HTMLElement>('.quiz-set')!;
  const timesKey = `quiz-at:${slug}`;
  const times = loadTimes(store, timesKey);
  const save = () => { saveProgress(store, key, progress); saveTimes(store, timesKey, times); };

  // ---- sync with the progress Worker: only when the build has an API address and this device has the secret
  type SyncState = 'none' | 'ok' | 'off';
  let api: Api | null = null;
  let push: (entries: PostProgress) => Promise<PostProgress | null> = async () => null;
  const syncBox = root.querySelector<HTMLElement>('[data-sync]');
  const syncForm = root.querySelector<HTMLFormElement>('[data-sync-form]');
  const syncInput = root.querySelector<HTMLInputElement>('[data-sync-input]');
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-sync-${name}]`);

  type SyncError = 'wrong' | 'save' | null;
  function renderSync(state: SyncState, error: SyncError = null) {
    if (!syncBox || !store) return; // no storage on this device: sync can never be set up, so show nothing
    syncBox.hidden = false;
    part('error-wrong')!.hidden = error !== 'wrong';
    part('error-save')!.hidden = error !== 'save';
    part('setup')!.hidden = state !== 'none' || Boolean(syncForm && !syncForm.hidden);
    part('ok')!.hidden = state !== 'ok';
    part('off')!.hidden = state !== 'off';
    part('forget')!.hidden = state === 'none';
    if (state !== 'none' && syncForm) syncForm.hidden = true;
  }

  function connect() {
    const secret = API_BASE ? loadSecret(store) : null;
    if (!secret) { api = null; push = async () => null; renderSync('none'); return null; }
    const mine: Api = {
      base: API_BASE,
      secret,
      onUnauthorized: () => {
        if (api !== mine) return; // a newer connection replaced this one: do not erase its secret
        forgetSecret(store);
        api = null;
        push = async () => null;
        renderSync('none', 'wrong');
        openForm();
      },
    };
    api = mine;
    push = createPushQueue(mine, slug);
    return mine;
  }

  function openForm() {
    if (!syncForm) return;
    syncForm.hidden = false;
    part('setup')!.hidden = true;
    syncInput?.focus();
  }

  /** show the result of a push, unless the connection it belonged to has been replaced since */
  const afterPush = (mine: Api | null) => (r: PostProgress | null) => { if (api && api === mine) renderSync(r !== null ? 'ok' : 'off'); };

  /** stamp these questions as changed now, save locally, and send them; a removed answer goes as chosen [] */
  function touch(ids: string[]) {
    const now = Date.now();
    const entries: PostProgress = {};
    for (const id of ids) {
      times[id] = now;
      entries[id] = { chosen: progress[id] ?? [], at: now };
    }
    save();
    if (ids.length && api) void push(entries).then(afterPush(api));
  }

  /** "<span en>…</span><span vi>…</span>" built from DOM nodes; the site CSS shows the right one */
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

  const resultBadge = (right: boolean) => {
    const span = document.createElement('span');
    span.className = 'quiz-result';
    span.dataset.result = '';
    span.append(right ? bilingual('Correct. ', 'Đúng. ') : bilingual('Not quite. ', 'Chưa đúng. '));
    return span;
  };

  /** show a question as answered: colours, explanation, locked options */
  function applyResult(q: HTMLElement, chosen: string[]) {
    const grade = gradeAnswer({ answer: answerOf(q) }, chosen);
    q.classList.add('is-answered', grade.correct ? 'is-right' : 'is-wrong');
    for (const opt of optionsOf(q)) {
      const id = opt.dataset.opt ?? '';
      opt.disabled = true;
      opt.setAttribute('aria-pressed', String(chosen.includes(id)));
      opt.classList.remove('is-picked');
      if (answerOf(q).includes(id)) opt.classList.add('is-right');
      else if (chosen.includes(id)) opt.classList.add('is-wrong');
    }
    q.querySelectorAll<HTMLElement>('.quiz-why-wrong li').forEach((li) => {
      li.classList.toggle('is-picked', chosen.includes(li.dataset.for ?? ''));
    });
    const verdict = q.querySelector<HTMLElement>('[data-verdict]')!;
    verdict.querySelector('[data-result]')?.remove();
    verdict.prepend(resultBadge(grade.correct));
    q.querySelector<HTMLElement>('[data-explain]')!.hidden = false;
    const next = q.querySelector<HTMLButtonElement>('.quiz-next')!;
    const last = Number(q.dataset.n) === questions.length;
    next.replaceChildren(last ? bilingual('See result', 'Xem kết quả') : bilingual('Next', 'Tiếp'));
    next.hidden = false;
    const check = q.querySelector<HTMLButtonElement>('.quiz-check');
    if (check) check.hidden = true;
  }

  function resetQuestion(q: HTMLElement) {
    q.classList.remove('is-answered', 'is-right', 'is-wrong');
    for (const opt of optionsOf(q)) {
      opt.disabled = false;
      opt.setAttribute('aria-pressed', 'false');
      opt.classList.remove('is-picked', 'is-right', 'is-wrong');
    }
    q.querySelectorAll('.quiz-why-wrong li').forEach((li) => li.classList.remove('is-picked'));
    q.querySelector('[data-verdict] [data-result]')?.remove();
    q.querySelector<HTMLElement>('[data-explain]')!.hidden = true;
    q.querySelector<HTMLButtonElement>('.quiz-next')!.hidden = true;
    const check = q.querySelector<HTMLButtonElement>('.quiz-check');
    if (check) { check.hidden = false; check.disabled = true; }
  }

  function updateProgress() {
    const done = questions.filter(isAnswered).length;
    progressDone.textContent = String(done);
    chips.forEach((chip) => {
      const set = sets.find((s) => s.dataset.set === chip.dataset.gotoSet);
      const qs = set ? [...set.querySelectorAll<HTMLElement>('.quiz-q')] : [];
      chip.classList.toggle('is-done', qs.length > 0 && qs.every(isAnswered));
    });    qChips.forEach((chip) => {
      const q = questions.find((x) => x.dataset.q === chip.dataset.gotoQ);
      if (!q) return;
      chip.classList.toggle('is-right', q.classList.contains('is-right'));
      chip.classList.toggle('is-wrong', q.classList.contains('is-wrong'));
    });
  }

  function show(i: number, scroll: boolean) {
    current = i;
    summary.hidden = true;
    questions.forEach((q, k) => q.classList.toggle('is-current', k === i));
    qChips.forEach((chip) => chip.classList.toggle('is-current', chip.dataset.gotoQ === questions[i].dataset.q));
    root.querySelectorAll('[data-q-now]').forEach((el) => { el.textContent = String(i + 1); });
    const set = setOf(questions[i]);
    sets.forEach((s) => s.classList.toggle('is-current', s === set));
    chips.forEach((chip) => chip.classList.toggle('is-current', chip.dataset.gotoSet === set.dataset.set));
    if (scroll) set.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function showSummary() {
    current = -1;
    questions.forEach((q) => q.classList.remove('is-current'));
    sets.forEach((s) => s.classList.remove('is-current'));
    chips.forEach((chip) => chip.classList.remove('is-current'));
    qChips.forEach((chip) => chip.classList.remove('is-current'));
    const results = questions.map((q) => ({
      level: q.dataset.level as Level,
      correct: gradeAnswer({ answer: answerOf(q) }, progress[q.dataset.q ?? ''] ?? []).correct,
    }));
    const byLevel = scoreByLevel(results);
    summary.querySelector('[data-score-right]')!.textContent = String(results.filter((r) => r.correct).length);
    summary.querySelector('[data-score-total]')!.textContent = String(results.length);
    summary.querySelectorAll<HTMLElement>('[data-level-row]').forEach((row) => {
      const s = byLevel[row.dataset.levelRow as Level];
      row.querySelector('[data-level-score]')!.textContent = `${s.right} / ${s.total}`;
    });
    summary.querySelector<HTMLElement>('[data-retry-wrong]')!.hidden = results.every((r) => r.correct);
    summary.hidden = false;
    summary.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const firstUnanswered = () => {
    const i = questions.findIndex((q) => !isAnswered(q));
    return i === -1 ? 0 : i;
  };

  function answer(q: HTMLElement, chosen: string[]) {
    progress[q.dataset.q ?? ''] = chosen;
    touch([q.dataset.q ?? '']);
    applyResult(q, chosen);
    updateProgress();
  }

  // ---- events
  questions.forEach((q) => {
    const multi = q.dataset.type === 'multi';
    const check = q.querySelector<HTMLButtonElement>('.quiz-check');
    optionsOf(q).forEach((opt) => {
      opt.addEventListener('click', () => {
        if (isAnswered(q)) return;
        const id = opt.dataset.opt ?? '';
        if (!multi) { answer(q, [id]); return; }
        const picked = optionsOf(q).filter((o) => o.classList.contains('is-picked'));
        const willPick = !opt.classList.contains('is-picked');
        if (willPick && picked.length >= answerOf(q).length) return; // already holding two
        opt.classList.toggle('is-picked', willPick);
        opt.setAttribute('aria-pressed', String(willPick));
        if (check) check.disabled = optionsOf(q).filter((o) => o.classList.contains('is-picked')).length !== answerOf(q).length;
      });
    });
    check?.addEventListener('click', () => {
      const chosen = optionsOf(q).filter((o) => o.classList.contains('is-picked')).map((o) => o.dataset.opt ?? '');
      if (chosen.length === answerOf(q).length) answer(q, chosen);
    });
    q.querySelector('.quiz-next')?.addEventListener('click', () => {
      const i = questions.indexOf(q);
      if (i + 1 >= questions.length) { showSummary(); return; }
      show(i + 1, true);
    });
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const set = sets.find((s) => s.dataset.set === chip.dataset.gotoSet);
      if (!set) return;
      const qs = [...set.querySelectorAll<HTMLElement>('.quiz-q')];
      const target = qs.find((q) => !isAnswered(q)) ?? qs[0];
      show(questions.indexOf(target), true);
    });
  });

  qChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const i = questions.findIndex((q) => q.dataset.q === chip.dataset.gotoQ);
      if (i >= 0) show(i, false);
    });
  });
  const step = (by: number) => {
    const i = current + by;
    if (current >= 0 && i >= 0 && i < questions.length) show(i, true);
  };
  root.querySelectorAll('[data-q-prev]').forEach((b) => b.addEventListener('click', () => step(-1)));
  root.querySelectorAll('[data-q-next]').forEach((b) => b.addEventListener('click', () => step(1)));

  summary.querySelector('[data-retry-wrong]')?.addEventListener('click', () => {
    const removed: string[] = [];
    questions.forEach((q) => {
      const chosen = progress[q.dataset.q ?? ''];
      if (chosen && !gradeAnswer({ answer: answerOf(q) }, chosen).correct) {
        delete progress[q.dataset.q ?? ''];
        removed.push(q.dataset.q ?? '');
        resetQuestion(q);
      }
    });
    touch(removed);
    updateProgress();
    show(firstUnanswered(), true);
  });

  summary.querySelector('[data-reset]')?.addEventListener('click', () => {
    const removed = Object.keys(progress);
    progress = {};
    touch(removed);
    questions.forEach(resetQuestion);
    updateProgress();
    show(0, true);
  });

  // ---- start
  root.classList.add('js-quiz');
  progressBox.hidden = false;
  qNavs.forEach((n) => { n.hidden = false; });
  /** redraw every question from `progress`; an answer that no longer fits the question's options is dropped */
  function renderAll() {
    questions.forEach((q) => {
      resetQuestion(q);
      const chosen = progress[q.dataset.q ?? ''];
      const ids = optionsOf(q).map((o) => o.dataset.opt ?? '');
      if (chosen && chosen.every((c) => ids.includes(c)) && chosen.length > 0) applyResult(q, chosen);
      else delete progress[q.dataset.q ?? ''];
    });
  }

  /** merge with the server after the first render: newer server answers come in, newer local ones go out */
  async function sync() {
    if (!api) return;
    const all = await fetchAll(api);
    if (!api) return; // the secret was rejected meanwhile
    renderSync(all !== null ? 'ok' : 'off');
    if (!all) return;
    const server = all[slug] ?? {};
    const incoming = winners(server, fromLegacy(progress, times));
    if (Object.keys(incoming).length) {
      for (const [id, e] of Object.entries(incoming)) {
        times[id] = e.at;
        if (e.chosen.length) progress[id] = e.chosen;
        else delete progress[id];
      }
      renderAll();
      save();
      updateProgress();
      if (current >= 0) show(current, false);
      else if (!questions.every(isAnswered)) show(firstUnanswered(), false);
    }
    const outgoing = winners(fromLegacy(progress, times), server);
    if (Object.keys(outgoing).length) void push(outgoing).then(afterPush(api));
  }

  syncBox?.querySelector('[data-sync-setup]')?.addEventListener('click', openForm);
  syncForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!syncInput || !saveSecret(store, syncInput.value)) { renderSync('none', 'save'); syncInput?.focus(); return; }
    syncInput.value = '';
    if (connect()) void sync();
  });
  syncBox?.querySelector('[data-sync-forget]')?.addEventListener('click', () => {
    forgetSecret(store);
    connect();
  });

  renderAll();
  updateProgress();
  if (questions.every(isAnswered)) { show(0, false); showSummary(); }
  else show(firstUnanswered(), false);
  if (API_BASE) { connect(); void sync(); }
}
