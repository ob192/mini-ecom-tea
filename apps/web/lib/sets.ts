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

  The tea sets are named by function, as the competitor's are («Бадьорість»,
  «Фокус», «Спокій», «День і ніч»; owner's call, 2026-12-05), but the copy
  stays on what is true of the leaf: caffeine, roast, strength, time of day.
  No medical or therapeutic claims — «антистрес», «знімає тривогу»,
  «заспокоює нервову систему», «покращує пам'ять» — because the catalogue has
  no evidence for them and Ukrainian food law and ad policies treat them as
  health claims. Every slug must exist; `tests/sets.test.ts` fails on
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
    title: 'Новачкам',
    note: 'Сім сортів по 10 г: шу пуер, габа, два улуни, зелений, червоний і білий.',
    kind: 'set',
    slugs: ['set/start-mini-7'],
  },
  {
    id: 'energy',
    title: 'Замість кави',
    note: 'Червоний чай, скельний улун і шу пуер по 25 г — найміцніші настої в каталозі.',
    kind: 'set',
    slugs: ['set/energy'],
  },
  {
    id: 'focus',
    title: 'Для роботи й навчання',
    note: 'Зелений Лунцзин і три світлі улуни по 25 г: легкі настої на весь робочий день.',
    kind: 'set',
    slugs: ['set/focus'],
  },
  {
    id: 'calm',
    title: 'На вечір',
    note: 'ГАБА, витриманий Шоу Мей і Тегуань Інь по 25 г — м’які, теплі, без терпкості.',
    kind: 'set',
    slugs: ['set/calm'],
  },
  {
    id: 'day-night',
    title: 'На весь день',
    note: 'Червоний чай зранку, ГАБА вдень, білий увечері — по 25 г.',
    kind: 'set',
    slugs: ['set/day-and-night'],
  },
  {
    id: 'flowers',
    title: 'Для компанії',
    note: 'Чотири млинці по 100 г: жасмин, хризантема, троянда, мандаринова шкірка.',
    kind: 'set',
    slugs: ['set/flower-cakes'],
  },
  {
    id: 'gongfu',
    title: 'Перший посуд',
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
