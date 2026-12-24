// Types for a role-played interview round: the interviewer asks, the reader answers, compares with a sample and
// picks the level that fits, and the next question depends on that choice.
// Content lives in src/data/interviews/<post-slug>.json and is checked by src/utils/interview.test.ts.
// Text format (all L10n strings): one paragraph per line, lines starting with "• " form a list, `code` between backticks.

import type { L10n } from '../quiz/types';
export type { L10n };

/** `good` = on the main line, `partial` = usable but not enough, `missed` = no answer or a wrong one */
export type RatingLevel = 'good' | 'partial' | 'missed';

export interface Block {
  text: L10n;
  /** one copy for both languages; an exact excerpt of the series' demo files */
  code?: { lang: string; code: string };
  /** real program output, printed under the code */
  output?: string;
  /** `component` is a file name in src/components/interview/figures, without the extension */
  figure?: { component: string; alt: L10n };
}

export interface Rating {
  level: RatingLevel;
  /** what the answer looked like, said concretely ("Two loops, O(N²)"), never a grade */
  label: L10n;
  /** what the interviewer says back */
  reply: L10n;
  /** id of a turn further down the file, or "end" */
  next: string;
}

export interface Turn {
  id: string;
  /** id of the topic it belongs to; turns of one topic stand together */
  topic: string;
  /** the interviewer's words */
  ask: Block;
  /** `code` gives a taller monospace box; default `text` */
  input?: 'text' | 'code';
  hint?: L10n;
  sample: Block;
  /** how to answer this kind of question in an interview: technique, not facts; shown under the sample */
  tip?: L10n;
  /** one rating per level, in the order they are shown */
  ratings: Rating[];
  /** where to read again when the answer fell short; anchor = an English heading id of that post */
  reread: { post: string; anchor?: string; label: L10n };
}

export interface Topic {
  id: string;
  title: L10n;
  /** target length, shown next to the title */
  minutes?: number;
}

export interface Interview {
  /** show a clock against the topics' `minutes` (every topic then needs one); it never stops the reader */
  timed?: boolean;
  topics: Topic[];
  /** in reading order; the first turn opens the round and every `next` points further down */
  turns: Turn[];
}
