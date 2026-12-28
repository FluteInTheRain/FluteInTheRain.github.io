// Logic behind the interactive demos of the post fe-html. Pure functions, tested in fe-html-demos.test.ts.

/** The four ways the post builds a "Show" control, from a bare div to a real button. */
export type Control = 'div' | 'role' | 'tabindex' | 'button';
export interface ControlFacts { code: string; announced: boolean; inTabOrder: boolean; keysWork: boolean }

export const CONTROLS: Record<Control, ControlFacts> = {
  div: { code: '<div onclick="…">', announced: false, inTabOrder: false, keysWork: false },
  role: { code: '<div role="button" onclick="…">', announced: true, inTabOrder: false, keysWork: false },
  tabindex: { code: '<div role="button" tabindex="0" onclick="…">', announced: true, inTabOrder: true, keysWork: false },
  button: { code: '<button type="button" onclick="…">', announced: true, inTabOrder: true, keysWork: true },
};

/** What the server receives: one name=value line per field, in order; fields without a name never reach it. */
export const submittedLines = (entries: Iterable<[string, FormDataEntryValue]>): string[] =>
  [...entries].filter(([name]) => name !== '').map(([name, value]) => `${name}=${String(value)}`);
