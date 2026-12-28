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

/** A parsed element as the tree demo shows it: tag name, or quoted text. */
export interface TreeNode { label: string; text: boolean; children: TreeNode[] }
export interface DomLike { nodeType: number; nodeName: string; textContent: string | null; childNodes: ArrayLike<DomLike> }

/** Turns a DOM node's children into plain tree nodes; whitespace-only text and comments are left out. */
export const toTree = (parent: DomLike): TreeNode[] =>
  Array.from(parent.childNodes).flatMap((n): TreeNode[] => {
    if (n.nodeType === 1) return [{ label: n.nodeName.toLowerCase(), text: false, children: toTree(n) }];
    const text = n.nodeType === 3 ? (n.textContent ?? '').trim() : '';
    return text ? [{ label: `"${text}"`, text: true, children: [] }] : [];
  });

/** What a screen reader can say for a data cell, with and without real header cells. */
export const announceCell = (value: string, column: string, row: string, hasHeaders: boolean): string =>
  hasHeaders ? `${row}, ${column}, ${value}` : value;
