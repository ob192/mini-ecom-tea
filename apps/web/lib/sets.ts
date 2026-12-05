import type { Product } from './types';
import { getProduct } from './products';

/*
  «Набори під різні цілі» — the sets, grouped by what they are for. Shown on the
  home page and on /catalog/set (components/SetsByPurpose.tsx).

  Two kinds of entry, and the page must never blur them:

  - `set`: a real set product in public/products.json, with its own price.
  - `group`: separate products that belong together, shown with the plain sum
    of their prices («разом окремо»). There is no bundle SKU, no bundle price
    and no discount, because none exists — the visitor adds each item from its
    own page. When the owner creates a real set for a purpose, it replaces the
    group here.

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
    id: 'travel',
    title: 'У дорогу й на роботу',
    note: 'Гайвань, чахай і дві піали у твердому кейсі, що вміщується в рюкзак.',
    kind: 'set',
    slugs: ['set/travel-mountains-3in1'],
  },
  {
    id: 'gongfu',
    title: 'Гунфу вдома',
    note: 'Чотири окремі речі, з яких складається перший комплект для заварювання.',
    kind: 'group',
    slugs: ['gaiwan/porcelain-110ml', 'accessory/chahai-glass-285ml', 'piala/porcelain-50ml', 'accessory/strainer-steel'],
  },
  {
    id: 'puer-daily',
    title: 'Пуер на кожен день',
    note: 'Чотири млинці по 100 г, різні за смаком: класичний шу, з мандарином, з жасмином і молодий шен.',
    kind: 'group',
    slugs: ['puer/lao-weidao-shu-2019', 'puer/chenpi-shu-mandarin', 'puer/moli-shu-jasmine', 'puer/bulang-shan-sheng-2020'],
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
