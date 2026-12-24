// Interview player: shows one question at a time and follows the reader's own rating to the next one.
// The path, summary and storage rules live in src/utils/interview.ts; this file only wires them to the DOM.

import { clock, countLevels, empty, loadSaved, pathOf, save, spentOn, type Step } from '../utils/interview';
import type { RatingLevel } from '../data/interviews/types';

for (const root of document.querySelectorAll<HTMLElement>('[data-iv]')) {
  const all = JSON.parse(root.dataset.ivSteps ?? '[]') as Step[];
  const key = `interview:${root.dataset.iv}`;
  let store: Storage | null = null;
  try { store = window.localStorage; } catch { /* storage blocked: the round works, it is just not remembered */ }

  const $ = <E extends HTMLElement>(sel: string, from: HTMLElement = root) => from.querySelector<E>(sel);
  const $$ = <E extends HTMLElement>(sel: string, from: HTMLElement = root) => [...from.querySelectorAll<E>(sel)];
  const topics = $$('[data-iv-topic]');
  const turns = new Map($$('[data-iv-turn]').map((el) => [el.dataset.ivTurn!, el]));
  const summary = $('[data-iv-summary]')!;
  let state = loadSaved(store, key, all.map((s) => s.id));
  const persist = () => save(store, key, state);

  // a debrief closes its topic; the "end" one closes the round and stays hidden until then, it gives answers away
  const closing = $$('[data-iv-debrief="end"]');
  for (const d of $$('[data-iv-debrief]')) topics.find((t) => t.dataset.ivTopic === d.dataset.ivDebrief)?.append(d);
  summary.after(...closing);

  // timed rounds only: seconds go to the open question, so a topic's time is the sum of its turns
  const timer = $('.iv-clock');
  const idsIn = (t: HTMLElement) => $$('[data-iv-turn]', t).map((el) => el.dataset.ivTurn!);
  let started = Object.keys(state.spent).length > 0;
  function showClock() {
    if (!timer) return;
    const { visited } = pathOf(all, state.picks);
    const topic = turns.get(visited[visited.length - 1])!.closest<HTMLElement>('[data-iv-topic]')!;
    const put = (el: HTMLElement, seconds: number, minutes: number) => {
      $('[data-iv-spent]', el)!.textContent = clock(seconds);
      el.classList.toggle('is-over', seconds > minutes * 60);
    };
    const plan = (t: HTMLElement) => Number(t.dataset.ivMinutes);
    $('[data-iv-plan]', timer)!.textContent = `${plan(topic)}:00`;
    put($('[data-iv-clock-topic]', timer)!, spentOn(idsIn(topic), state.spent), plan(topic));
    put($('[data-iv-clock-all]', timer)!, spentOn(all.map((s) => s.id), state.spent), topics.reduce((n, t) => n + plan(t), 0));
    for (const t of topics) $(`[data-iv-row="${t.dataset.ivTopic}"] [data-iv-row-spent]`)!.textContent = clock(spentOn(idsIn(t), state.spent));
  }

  function render() {
    const { visited, done } = pathOf(all, state.picks);
    const last = turns.get(visited[visited.length - 1])!;
    for (const [id, el] of turns) {
      el.hidden = !visited.includes(id);
      const pick = state.picks[id];
      const open = Boolean(pick) || state.shown.includes(id);
      $<HTMLDetailsElement>('.iv-sample', el)!.hidden = !open;
      $<HTMLDetailsElement>('.iv-sample', el)!.open = open;
      $('[data-iv-done]', el)!.hidden = open;
      for (const b of $$('[data-iv-pick]', el)) b.setAttribute('aria-pressed', String(b.dataset.ivPick === pick));
      for (const r of $$('[data-iv-reply]', el)) r.hidden = r.dataset.ivReply !== pick;
    }
    const current = last.closest<HTMLElement>('[data-iv-topic]')!;
    topics.forEach((t, i) => {
      const mine = visited.filter((id) => t.contains(turns.get(id)!));
      const finished = mine.length > 0 && (done || t !== current);
      t.hidden = mine.length === 0;
      for (const d of $$('[data-iv-debrief]', t)) d.hidden = !finished;
      if (t === current) {
        $('[data-iv-topic-n]')!.textContent = String(i + 1);
        $('[data-iv-topic-name]')!.replaceChildren(...[...$('[data-iv-title]', t)!.childNodes].map((n) => n.cloneNode(true)));
      }
      const row = $(`[data-iv-row="${t.dataset.ivTopic}"]`)!;
      const n = countLevels(mine, state.picks);
      const weak = n.partial + n.missed > 0;
      $('.iv-row-ok', row)!.hidden = weak;
      $('.iv-row-weak', row)!.hidden = !weak;
      const seen = new Set<string>();
      for (const li of $$('[data-iv-reread]', row)) {
        const id = li.dataset.ivReread!;
        const link = $('a', li)!.getAttribute('href')!;
        const show = mine.includes(id) && state.picks[id] !== 'good' && !seen.has(link);
        li.hidden = !show;
        if (show) seen.add(link);
      }
    });
    summary.hidden = !done;
    for (const d of closing) d.hidden = !done;
    showClock();
  }

  function goTo(el: HTMLElement) {
    el.focus({ preventScroll: true });
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }

  for (const [id, el] of turns) {
    const input = $<HTMLTextAreaElement>('[data-iv-input]', el)!;
    const hintBtn = $('[data-iv-hint]', el);
    const hint = $('.iv-hint', el);
    if (hint) hint.hidden = true;
    input.value = state.text[id] ?? '';
    input.addEventListener('input', () => { state.text[id] = input.value; persist(); });

    const reveal = () => {
      if (!state.shown.includes(id)) state.shown.push(id);
      persist();
      render();
      const s = $('.iv-sample summary', el)!;
      goTo(s);
    };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !state.shown.includes(id)) { e.preventDefault(); reveal(); }
    });
    $('[data-iv-done]', el)!.addEventListener('click', reveal);
    hintBtn?.addEventListener('click', () => {
      hint!.hidden = !hint!.hidden;
      hintBtn.setAttribute('aria-expanded', String(!hint!.hidden));
    });
    for (const b of $$('[data-iv-pick]', el)) {
      b.addEventListener('click', () => {
        state.picks[id] = b.dataset.ivPick as RatingLevel;
        persist();
        render();
        // land on the interviewer's reply; the next question follows right under it
        goTo($(`[data-iv-reply="${b.dataset.ivPick}"]`, el)!);
      });
    }
  }

  $('[data-iv-reset]')!.addEventListener('click', () => {
    state = empty();
    started = false;
    persist();
    for (const i of $$<HTMLTextAreaElement>('[data-iv-input]')) i.value = '';
    for (const h of $$('.iv-hint')) h.hidden = true;
    for (const h of $$('[data-iv-hint]')) h.setAttribute('aria-expanded', 'false');
    render();
    goTo($('.iv-ask', turns.get(all[0].id)!)!);
  });

  if (timer) {
    // the clock starts with the reader's first move in the round and rests while the tab is hidden
    const start = (e: Event) => {
      const el = e.target as HTMLElement;
      if (e.type === 'focusin' ? el.matches('[data-iv-input]') : !el.closest('[data-iv-reset]')) started = true;
    };
    for (const type of ['input', 'click', 'focusin']) root.addEventListener(type, start);
    let last = Date.now();
    let ticks = 0;
    window.setInterval(() => {
      const now = Date.now();
      // a long gap means the computer slept or the tab was frozen, not that the reader was thinking
      const passed = Math.min(now - last, 2000) / 1000;
      last = now;
      const { visited, done } = pathOf(all, state.picks);
      if (!started || done || document.hidden) return;
      const id = visited[visited.length - 1];
      state.spent[id] = (state.spent[id] ?? 0) + passed;
      showClock();
      if (++ticks % 5 === 0) persist();
    }, 1000);
    window.addEventListener('pagehide', () => { if (started) persist(); });
  }

  root.classList.add('js-iv');
  render();
}
