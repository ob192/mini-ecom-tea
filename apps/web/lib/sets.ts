import type { Product } from './types';
import { getProduct } from './products';

/*
  «Набори під різні цілі» — the sets, grouped by what they are for. Shown on the
  home page and on /catalog/set (components/SetsByPurpose.tsx).

  Two kinds of entry, and the page must never blur them:

  - `set`: a real set product in public/products.json, with its own price.
  - `group`: separate products that belong together, shown with the plain sum
    of their prices («разом окремо»). There is no bundle SKU, no bundle price
    and no discount — the visitor adds each item from its own page. None is in
    use today: the two groups the first version showed (gongfu teaware, daily
    puer) became real sets on 2026-12-05, which is the intended path.

  Purposes describe an occasion or a format, never an effect on the body: the
  catalogue has no evidence for claims like «антистрес» or «фокус», and the
  shop does not make them. Every slug must exist; `tests/sets.test.ts` fails on
  a renamed or deleted product rather than letting a purpose quietly empty out.
*/
export interface Purpose {
  id: string;
  title: string;
  note: string;
  kind: 'set' | 'group';
  slugs: string[];
}

export const PURPOSES: Purpose[] = [
  {
    id: 'first',
    title: 'Перше знайомство',
    note: 'Сім сортів по 10 г: шу пуер, габа, два улуни, зелений, червоний і білий.',
    kind: 'set',
    slugs: ['set/start-mini-7'],
  },
  {
    id: 'oolongs',
    title: 'Знайти свій улун',
    note: 'Чотири улуни по 25 г, від вершкового Цзінь Сюаня до скельного Жоу Гуя.',
    kind: 'set',
    slugs: ['set/oolongs-light-to-dark'],
  },
  {
    id: 'puer',
    title: 'Зрозуміти пуер',
    note: 'Два зрілі шу й сирий шен Нака по 25 г, щоб порівняти їх поруч.',
    kind: 'set',
    slugs: ['set/shu-or-sheng'],
  },
  {
    id: 'red-white',
    title: 'Від щоденного до гушу',
    note: 'Червоний і білий чай: у кожній парі щоденний сорт і сорт зі стародавніх дерев.',
    kind: 'set',
    slugs: ['set/red-and-white'],
  },
  {
    id: 'flowers',
    title: 'Пуер із квітами',
    note: 'Чотири млинці по 100 г: жасмин, хризантема, троянда, мандаринова шкірка.',
    kind: 'set',
    slugs: ['set/flower-cakes'],
  },
  {
    id: 'gongfu',
    title: 'Гунфу вдома',
    note: 'Гайвань, чахай, дві піали, ситечко й 25 г Тегуань Інь для першої церемонії.',
    kind: 'set',
    slugs: ['set/gongfu-start'],
  },
  {
    id: 'travel',
    title: 'У дорогу й на роботу',
    note: 'Гайвань, чахай і дві піали у твердому кейсі, що вміщується в рюкзак.',
    kind: 'set',
    slugs: ['set/travel-mountains-3in1'],
  },
];

export interface ResolvedPurpose extends Purpose {
  items: Product[];
  /** The set's own price, or the plain sum of a group's single prices. */
  total: number;
}

export function resolvePurposes(): ResolvedPurpose[] {
  return PURPOSES.map((p) => {
    const items = p.slugs.map((s) => getProduct(s)).filter((x): x is Product => !!x);
    const total = items.reduce((sum, it) => sum + (it.price ?? 0), 0);
    return { ...p, items, total };
  }).filter((p) => p.items.length === p.slugs.length && p.items.every((i) => i.inStock));
}

/** The purpose a product is the set for, if any — the eyebrow on its card. */
export function purposeOf(slug: string): Purpose | undefined {
  return PURPOSES.find((p) => p.kind === 'set' && p.slugs[0] === slug);
}

/** Sets in purpose order (newcomer first), everything else after, in its own order. */
export function sortByPurpose<T extends { slug: string }>(items: T[]): T[] {
  const rank = (slug: string) => {
    const i = PURPOSES.findIndex((p) => p.kind === 'set' && p.slugs[0] === slug);
    return i === -1 ? PURPOSES.length : i;
  };
  return [...items].sort((a, b) => rank(a.slug) - rank(b.slug));
}
