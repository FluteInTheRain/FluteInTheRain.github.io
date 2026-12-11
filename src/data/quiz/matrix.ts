// Quiz matrix v2: target mix for NEW quiz posts (older posts stay on v1, see QUIZ_MATRIX in domains.ts).
// Sizes: 25 questions (5 sets x 5) is the standard from 2026-12-04; 40 (8 sets) and 20 (4 sets) stay for quizzes already written.
// Design and the evidence behind it: docs/superpowers/specs/2026-11-26-quiz-matrix-v2.md (or docs/quiz-design.md in kmm-study).
//
// level = how deep the thinking is; kind = what the question is for; the two are independent axes.
// Levels and tracks are checked (one question either way); kinds are checked at the kind total (one either way);
// the slot tables below are the recommended assignment, not enforced cell by cell.

import type { QKind, Level, QuizDomain } from './types';

export type SlotTrack = 'interview' | 'second'; // `second` = ai in a code post, case in a human-skill post
export interface Slot { level: Level; kind: QKind; track: SlotTrack; multi?: boolean }
export interface MatrixV2 {
  sets: number;
  levels: Record<Level, number>;
  kinds: Record<QKind, number>;
  /** questions on the interview track; the second track has the rest (equal, or one more for an odd total) */
  perTrack: number;
  multi: number;
  slots: Slot[][];
}

const s = (level: Level, kind: QKind, track: SlotTrack, multi = false): Slot => (multi ? { level, kind, track, multi } : { level, kind, track });
const R = 'remember', U = 'understand', A = 'apply', N = 'analyze', E = 'evaluate';
const I = 'interview', X = 'second';

export const MATRIX_V2: Record<20 | 25 | 40, MatrixV2> = {
  40: {
    sets: 8,
    levels: { remember: 5, understand: 8, apply: 12, analyze: 9, evaluate: 6 },
    kinds: { basic: 7, why: 10, predict: 7, diagnose: 9, whatif: 7 },
    perTrack: 20,
    multi: 4,
    slots: [
      [s(R, 'basic', I), s(R, 'basic', I), s(U, 'why', I), s(A, 'predict', X), s(N, 'diagnose', X)],
      [s(R, 'basic', I), s(U, 'basic', I), s(U, 'why', X), s(A, 'predict', I), s(N, 'diagnose', X)],
      [s(R, 'basic', I), s(U, 'why', I), s(A, 'predict', I), s(A, 'diagnose', X), s(N, 'why', X)],
      [s(R, 'basic', I), s(U, 'whatif', I), s(A, 'predict', X), s(N, 'diagnose', X, true), s(E, 'whatif', X)],
      [s(U, 'basic', I), s(U, 'why', I), s(A, 'diagnose', X), s(N, 'why', X), s(E, 'whatif', X)],
      [s(U, 'whatif', I), s(A, 'predict', X), s(A, 'diagnose', I), s(N, 'diagnose', X, true), s(E, 'whatif', X)],
      [s(A, 'why', I), s(A, 'predict', X), s(N, 'predict', I), s(N, 'diagnose', X, true), s(E, 'why', I)],
      [s(A, 'why', I), s(A, 'diagnose', X), s(N, 'why', X), s(E, 'whatif', X), s(E, 'whatif', I, true)],
    ],
  },
  25: {
    sets: 5,
    levels: { remember: 3, understand: 4, apply: 7, analyze: 6, evaluate: 5 },
    kinds: { basic: 4, why: 6, predict: 4, diagnose: 6, whatif: 5 },
    perTrack: 12,
    multi: 3,
    slots: [
      [s(R, 'basic', I), s(R, 'basic', I), s(U, 'why', I), s(A, 'predict', X), s(N, 'diagnose', X)],
      [s(R, 'basic', I), s(U, 'basic', I), s(A, 'predict', I), s(A, 'diagnose', X), s(N, 'why', X)],
      [s(U, 'why', I), s(U, 'whatif', I), s(A, 'why', X), s(N, 'diagnose', X, true), s(E, 'whatif', X)],
      [s(A, 'predict', X), s(A, 'diagnose', I), s(N, 'diagnose', X), s(E, 'whatif', X), s(E, 'whatif', I, true)],
      [s(A, 'predict', X), s(N, 'diagnose', I), s(N, 'why', X), s(E, 'whatif', X), s(E, 'why', I, true)],
    ],
  },
  20: {
    sets: 4,
    levels: { remember: 3, understand: 4, apply: 6, analyze: 4, evaluate: 3 },
    kinds: { basic: 4, why: 4, predict: 3, diagnose: 5, whatif: 4 },
    perTrack: 10,
    multi: 2,
    slots: [
      [s(R, 'basic', I), s(R, 'basic', I), s(U, 'why', I), s(A, 'predict', X), s(N, 'diagnose', X)],
      [s(R, 'basic', I), s(U, 'basic', I), s(A, 'predict', I), s(A, 'diagnose', X), s(N, 'why', X)],
      [s(U, 'why', I), s(U, 'whatif', I), s(A, 'why', X), s(N, 'diagnose', X, true), s(E, 'whatif', X)],
      [s(A, 'predict', X), s(A, 'diagnose', I), s(N, 'diagnose', X), s(E, 'whatif', X), s(E, 'whatif', I, true)],
    ],
  },
};

/** which question types fit a slot: ai-review finds a flaw in AI work, ai-advice judges an AI's recommendation */
export function typeHint(slot: Slot, domain: 'code' | 'human' | 'interview' = 'code'): string {
  if (slot.multi) return 'multi';
  if (slot.track === 'interview' || domain === 'interview') return slot.kind === 'basic' ? 'single' : 'single | scenario';
  if (domain === 'human') return 'single | scenario | diagram';
  return slot.kind === 'predict' || slot.kind === 'diagnose' ? 'ai-review' : 'ai-advice';
}

// Targets of an 8-set (v1) quiz. DDIA posts condensed for interviews (QUIZ_DDIA_INTERVIEW) trade 2 situation sets for
// 2 direct interview sets, so their mix leans to remember/understand and the interview track.
// Spec: docs/superpowers/specs/2026-12-10-ddia-series-condensed-design.md
export interface V1Targets {
  levels: Record<Level, number>;
  tracks: Record<string, number>;
  multi: number;
  /** sets that must hold the multi-select questions; null = any sets */
  multiSets: string[] | null;
}

export function v1Targets(domain: QuizDomain, ddiaInterview: boolean): V1Targets {
  if (ddiaInterview) {
    return {
      levels: { remember: 7, understand: 11, apply: 10, analyze: 7, evaluate: 5 },
      tracks: { interview: 25, ai: 15 },
      multi: 4,
      multiSets: null,
    };
  }
  return {
    levels: { remember: 3, understand: 7, apply: 14, analyze: 9, evaluate: 7 },
    tracks: domain === 'human' ? { interview: 20, case: 20 } : { interview: 20, ai: 20 },
    multi: 4,
    multiSets: ['04', '06', '07', '08'],
  };
}
