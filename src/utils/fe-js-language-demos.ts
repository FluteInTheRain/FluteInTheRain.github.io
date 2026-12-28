// Logic behind the interactive demos of the post fe-javascript-language. Every result shown on the page is produced
// by running the real operation here; tested in fe-js-language-demos.test.ts.
// `any` below is on purpose: the cards show mixed-type expressions that TypeScript would refuse to compile.
/* eslint-disable @typescript-eslint/no-explicit-any */

export interface Text { en: string; vi: string }

/** A value as the console would show it: strings keep their quotes. */
export const show = (v: unknown): string => (typeof v === 'string' ? `"${v}"` : String(v));

// ---------- predict the output ----------
export interface Card { code: string; options: string[]; run: () => unknown; why: Text }

export const CARDS: Card[] = [
  { code: '"5" + 2', options: ['7', '"52"', 'TypeError'], run: () => ('5' as any) + 2,
    why: { en: '+ with a string joins strings, so 2 becomes "2".', vi: '+ mà có một bên là chuỗi thì nối chuỗi, nên 2 thành "2".' } },
  { code: '"5" - 2', options: ['3', '"3"', 'NaN'], run: () => ('5' as any) - 2,
    why: { en: '- only works on numbers, so "5" becomes 5.', vi: '- chỉ làm việc với số, nên "5" được đổi thành 5.' } },
  { code: '[] == false', options: ['true', 'false', 'TypeError'], run: () => ([] as any) == false,
    why: { en: 'false becomes 0, [] becomes "" and then 0. So 0 == 0.', vi: 'false đổi thành 0, [] đổi thành "" rồi thành 0. Vậy là 0 == 0.' } },
  { code: 'null == 0', options: ['true', 'false', 'TypeError'], run: () => (null as any) == 0,
    why: { en: 'With ==, null equals only null and undefined. Nothing is converted.', vi: 'Với ==, null chỉ bằng null và undefined. Không có đổi kiểu nào cả.' } },
  { code: 'Boolean("false")', options: ['true', 'false', 'NaN'], run: () => Boolean('false'),
    why: { en: 'Every string except "" is truthy, whatever it says.', vi: 'Chuỗi nào khác "" cũng là truthy, bất kể nội dung.' } },
  { code: '0 || 10', options: ['0', '10', 'true'], run: () => (0 as any) || 10,
    why: { en: '|| takes the right side for any falsy value, and 0 is falsy.', vi: '|| lấy vế phải khi vế trái falsy, mà 0 là falsy.' } },
  { code: '0 ?? 10', options: ['0', '10', 'false'], run: () => { const zero: any = 0; return zero ?? 10; },
    why: { en: '?? takes the right side only for null and undefined.', vi: '?? chỉ lấy vế phải khi vế trái là null hoặc undefined.' } },
  { code: 'NaN === NaN', options: ['true', 'false', 'TypeError'], run: () => { const n: any = NaN; return n === n; },
    why: { en: 'NaN is not equal to anything, itself included. Use Number.isNaN.', vi: 'NaN không bằng bất cứ gì, kể cả chính nó. Muốn kiểm tra thì dùng Number.isNaN.' } },
];

// ---------- references and copies ----------
export type CopyMode = 'assign' | 'spread' | 'clone';
export interface User { name: string; tags: string[] }
export interface CopyState { original: User; copy: User; sameObject: boolean; sameTags: boolean }

export function copyAndChange(mode: CopyMode, rename: boolean, push: boolean): CopyState {
  const original: User = { name: 'An', tags: ['new'] };
  const copy: User = mode === 'assign' ? original : mode === 'spread' ? { ...original } : structuredClone(original);
  if (rename) copy.name = 'Binh';
  if (push) copy.tags.push('vip');
  return { original, copy, sameObject: copy === original, sameTags: copy.tags === original.tags };
}

// ---------- scope and TDZ ----------
export type Kind = 'var' | 'let' | 'none';

export const scopeCode = (kind: Kind): string[] => [
  "const size = 'global';",
  'function show() {',
  '  console.log(size);',
  kind === 'none' ? '  // no inner declaration' : `  ${kind} size = 'local';`,
  '  console.log(size);',
  '}',
  'show();',
];

/** Runs the same program for real and returns what it prints, ending with the error name if it throws. */
export function runScope(kind: Kind): string[] {
  const out: string[] = [];
  const size = 'global';
  const programs: Record<Kind, () => void> = {
    var() {
      // @ts-expect-error reading before the assignment is the point
      out.push(show(size_));
      var size_ = 'local';
      out.push(show(size_));
    },
    let() {
      // @ts-expect-error reading before the declaration is the point
      out.push(show(inner));
      // Built at run time so that a minifier cannot inline it and lose the error.
      let inner = ['lo', 'cal'].join('');
      out.push(show(inner));
    },
    none() {
      out.push(show(size));
      out.push(show(size));
    },
  };
  try {
    programs[kind]();
  } catch (e) {
    out.push((e as Error).name);
  }
  return out;
}

/** `inner` is the state of the size declared inside show(); null outside the function or when there is none. */
export interface ScopeStep { line: number; inner: 'tdz' | 'undefined' | "'local'" | null; printed: string[]; note: Text }

export function scopeSteps(kind: Kind): ScopeStep[] {
  const out = runScope(kind);
  const inner = kind === 'none' ? null : kind === 'var' ? 'undefined' : 'tdz';
  const enter: ScopeStep = {
    line: 1, inner, printed: [],
    note: kind === 'var'
      ? { en: 'show() starts. The inner size already exists and holds undefined.', vi: 'Vào show(). size bên trong đã có sẵn và đang là undefined.' }
      : kind === 'let'
        ? { en: 'show() starts. The inner size already exists but may not be touched yet: the TDZ.', vi: 'Vào show(). size bên trong đã tồn tại nhưng chưa được đụng tới: đang trong TDZ.' }
        : { en: 'show() starts. It declares no size of its own.', vi: 'Vào show(). Hàm này không khai báo size nào riêng.' },
  };
  const first: ScopeStep = {
    line: 2, inner, printed: out.slice(0, 1),
    note: kind === 'var'
      ? { en: 'The name size already means the inner one, so this prints undefined, not "global".', vi: 'Tên size lúc này đã là biến bên trong, nên in ra undefined chứ không phải "global".' }
      : kind === 'let'
        ? { en: 'The name size means the inner one, which is not ready. ReferenceError, and show() stops here.', vi: 'Tên size là biến bên trong, mà biến này chưa sẵn sàng. ReferenceError, show() dừng ở đây.' }
        : { en: 'Not found inside, so the search goes outward and finds "global".', vi: 'Bên trong không có, nên tìm ra ngoài và thấy "global".' },
  };
  if (kind === 'let') return [enter, first];
  return [
    enter,
    first,
    { line: 3, inner: kind === 'var' ? "'local'" : null, printed: out.slice(0, 1),
      note: kind === 'var' ? { en: 'Only now is the value assigned.', vi: 'Tới đây giá trị mới được gán.' } : { en: 'Nothing to run on this line.', vi: 'Dòng này không có gì để chạy.' } },
    { line: 4, inner: kind === 'var' ? "'local'" : null, printed: out,
      note: { en: 'The second log prints what size points to now.', vi: 'Log thứ hai in ra thứ size đang trỏ tới lúc này.' } },
  ];
}

// ---------- closures in a loop ----------
export type LoopKind = 'var' | 'let';

export function makeInLoop(kind: LoopKind): (() => number)[] {
  const fns: (() => number)[] = [];
  if (kind === 'var') {
    for (var i = 0; i < 3; i++) fns.push(() => i);
  } else {
    for (let j = 0; j < 3; j++) fns.push(() => j);
  }
  return fns;
}

// ---------- this ----------
export type CallForm = 'method' | 'detached' | 'borrowed' | 'call' | 'bind';
export type FnKind = 'regular' | 'arrow';

class Person {
  name: string;
  greetArrow: () => string;
  constructor(name: string) {
    this.name = name;
    this.greetArrow = () => this.name;
  }
  greet() { return this.name; }
}

export const callCode = (form: CallForm, kind: FnKind): string => {
  const m = kind === 'regular' ? 'greet' : 'greetArrow';
  return {
    method: `an.${m}();`,
    detached: `const f = an.${m};\nf();`,
    borrowed: `binh.say = an.${m};\nbinh.say();`,
    call: `an.${m}.call(chi);`,
    bind: `const b = an.${m}.bind(an);\nb.call(chi);`,
  }[form];
};

export function callGreet(form: CallForm, kind: FnKind): { result: string; threw: boolean } {
  const an = new Person('An');
  const binh: { name: string; say?: () => string } = { name: 'Binh' };
  const chi = { name: 'Chi' };
  const fn: () => string = kind === 'regular' ? an.greet : an.greetArrow;
  try {
    let value: string;
    if (form === 'method') value = kind === 'regular' ? an.greet() : an.greetArrow();
    else if (form === 'detached') value = fn();
    else if (form === 'borrowed') { binh.say = fn; value = binh.say(); }
    else if (form === 'call') value = fn.call(chi);
    else value = fn.bind(an).call(chi);
    return { result: show(value), threw: false };
  } catch (e) {
    return { result: (e as Error).name, threw: true };
  }
}

// ---------- prototype chain ----------
class Animal {
  name: string;
  constructor(name: string) { this.name = name; }
  eat() {}
}
class Dog extends Animal {
  bark() {}
}

export const LOOKUPS = ['name', 'bark', 'eat', 'toString', 'fly'] as const;
export interface Link { label: string; own: string[]; found: boolean; visited: boolean }

/** Walks the real chain of `new Dog('Rex')` the way a property read does. */
export function lookup(prop: string): Link[] {
  const rex = new Dog('Rex');
  const labels = new Map<object, string>([[rex, 'rex'], [Dog.prototype, 'Dog.prototype'], [Animal.prototype, 'Animal.prototype'], [Object.prototype, 'Object.prototype']]);
  const chain: Link[] = [];
  let done = false;
  for (let o: object | null = rex; o; o = Object.getPrototypeOf(o)) {
    const found = !done && Object.hasOwn(o, prop);
    const own = o === Object.prototype ? ['toString', 'hasOwnProperty'] : Object.getOwnPropertyNames(o).filter((n) => n !== 'constructor');
    chain.push({ label: labels.get(o) ?? '?', own, found, visited: !done });
    if (found) done = true;
  }
  return chain;
}

// ---------- map, filter, reduce ----------
export type Method = 'map' | 'filter' | 'reduce';
export interface Item { name: string; price: number; qty: number }
export interface ArrayStep { index: number; returned: string; soFar: string }

export const ITEMS: Item[] = [
  { name: 'mug', price: 120, qty: 2 },
  { name: 'pen', price: 15, qty: 0 },
  { name: 'bag', price: 300, qty: 1 },
];

export const METHOD_CODE: Record<Method, string> = {
  map: 'items.map((i) => i.name)',
  filter: 'items.filter((i) => i.qty > 0)',
  reduce: 'items.reduce((sum, i) => sum + i.price * i.qty, 0)',
};

const names = (list: unknown[]) => `[${list.map(show).join(', ')}]`;

export function arraySteps(method: Method): { start: string; steps: ArrayStep[]; result: string } {
  const steps: ArrayStep[] = [];
  if (method === 'map') {
    const acc: string[] = [];
    const out = ITEMS.map((it, index) => { acc.push(it.name); steps.push({ index, returned: show(it.name), soFar: names(acc) }); return it.name; });
    return { start: '[]', steps, result: names(out) };
  }
  if (method === 'filter') {
    const acc: string[] = [];
    const out = ITEMS.filter((it, index) => {
      const keep = it.qty > 0;
      if (keep) acc.push(it.name);
      steps.push({ index, returned: String(keep), soFar: names(acc) });
      return keep;
    });
    return { start: '[]', steps, result: names(out.map((i) => i.name)) };
  }
  const total = ITEMS.reduce((sum, it, index) => {
    const next = sum + it.price * it.qty;
    steps.push({ index, returned: String(next), soFar: String(next) });
    return next;
  }, 0);
  return { start: '0', steps, result: String(total) };
}
