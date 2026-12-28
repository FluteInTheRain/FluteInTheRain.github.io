// Pure logic behind the demos of fe-react-rendering.

/** The three places that show the cart count. */
export interface Places { header: number; panel: number; pay: number }
export type CartAction = 'add' | 'remove' | 'empty';

export const nextCount = (count: number, action: CartAction) =>
  action === 'add' ? count + 1 : action === 'remove' ? Math.max(0, count - 1) : 0;

/** Hand-written handlers: "remove" forgets the pay button and "empty" forgets the header. */
export const UPDATED_BY_HAND: Record<CartAction, (keyof Places)[]> = {
  add: ['header', 'panel', 'pay'],
  remove: ['header', 'panel'],
  empty: ['panel', 'pay'],
};

export function handUpdate(screen: Places, data: number, action: CartAction) {
  const next = nextCount(data, action);
  const places = { ...screen };
  for (const key of UPDATED_BY_HAND[action]) places[key] = next;
  return { data: next, screen: places };
}

export const isInStep = (screen: Places, data: number) => Object.values(screen).every((n) => n === data);

export interface Item { id: number; name: string }
const EXTRA = ['Lamp', 'Desk', 'Chair', 'Bag'];
/** A new item in front of the others, without touching the old array. */
export function insertTop(items: Item[]): Item[] {
  const id = items.length + 1;
  return [{ id, name: EXTRA[(id - 4) % EXTRA.length] ?? `Item ${id}` }, ...items];
}
