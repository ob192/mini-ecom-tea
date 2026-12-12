import { describe, expect, it } from 'vitest';

import { PURPOSES, resolvePurposes } from '@/lib/sets';
import { getProduct } from '@/lib/products';

/*
  «Набори під різні цілі» must only ever show real products at real prices.
  A renamed or deleted slug would silently drop a purpose off the page, so it
  fails here instead.
*/
describe('sets by purpose', () => {
  it('every slug exists and is in stock', () => {
    for (const p of PURPOSES) {
      for (const slug of p.slugs) {
        const product = getProduct(slug);
        expect(product, `${p.id}: ${slug} is not in products.json`).toBeDefined();
        expect(product!.inStock, `${p.id}: ${slug} has no price`).toBe(true);
      }
    }
    expect(resolvePurposes()).toHaveLength(PURPOSES.length);
  });

  it('a `set` is exactly one set product; a `group` holds no set products', () => {
    for (const p of PURPOSES) {
      if (p.kind === 'set') {
        expect(p.slugs).toHaveLength(1);
        expect(p.slugs[0].startsWith('set/')).toBe(true);
      } else {
        expect(p.slugs.length).toBeGreaterThan(1);
        expect(p.slugs.some((s) => s.startsWith('set/'))).toBe(false);
      }
    }
  });

  /*
    The sets composed on 2026-12-05 were first priced at the plain sum of what
    is inside. On 2026-12-10 the owner ruled that a set always costs less than
    its contents bought separately: 10% off the sum at the catalogue's own
    prices, rounded down to a multiple of 5. If a component's price changes,
    this fails, and the set's price is a decision to make again rather than
    something that drifts.

    The five tea sets are the exception: the owner set their prices by hand,
    well under the rule — «Фокус» 770 on 2026-12-11 as the set to advertise,
    «Бадьорість» 470, «Спокій» 575, «День і ніч» 450 and «Чаювання з
    друзями» 420 on 2026-12-12. They
    are pinned to those numbers, and still have to be cheaper than their
    contents.
  */
  it('the composed sets cost the sum of their contents less 10%, rounded down to 5', () => {
    const price = (slug: string, weight?: number) => {
      const p = getProduct(slug)!;
      if (weight == null) return p.price!;
      return p.priceTiers.find((t) => t.weight === weight)!.price;
    };
    const contents: Record<string, [string, number?][]> = {
      'set/energy': [['red/dianhong-first-grade', 25], ['oolong/dahongpao-rougui', 25], ['puer/jingmai-qiaomu-shu', 25]],
      'set/focus': [
        ['green/longjing-cha', 25], ['oolong/jinxuan-oolong', 25], ['oolong/tieguanyin-5', 25], ['oolong/dongding-oolong', 25],
      ],
      'set/calm': [['oolong/gaba-oolong', 25], ['white/lao-baicha-shoumei', 25], ['oolong/tieguanyin-4', 25]],
      'set/day-and-night': [['red/dianhong-first-grade', 25], ['oolong/gaba-oolong', 25], ['white/lao-baicha-shoumei', 25]],
      'set/flower-cakes': [
        ['puer/moli-shu-jasmine'], ['puer/juhua-shu-chrysanthemum'], ['puer/hongfen-meigui-shu-rose'], ['puer/chenpi-shu-mandarin'],
      ],
      'set/gongfu-start': [
        ['gaiwan/porcelain-110ml'], ['accessory/chahai-glass-285ml'], ['piala/porcelain-50ml'], ['piala/porcelain-50ml'],
        ['accessory/strainer-steel'], ['oolong/tieguanyin-5', 25],
      ],
    };
    for (const [slug, items] of Object.entries(contents)) {
      const sum = items.reduce((s, [c, w]) => s + price(c, w), 0);
      const setPrice = getProduct(slug)?.price;
      const ownerPrices: Record<string, number> = {
        'set/focus': 770, 'set/energy': 470, 'set/calm': 575, 'set/day-and-night': 450,
        'set/flower-cakes': 420,
      };
      const expected = ownerPrices[slug] ?? Math.floor((sum * 0.9) / 5) * 5;
      expect(setPrice, slug).toBe(expected);
      expect(setPrice!, slug).toBeLessThan(sum);
    }
  });

  it('a group total is the plain sum of single prices — no invented discount', () => {
    for (const p of resolvePurposes()) {
      const sum = p.items.reduce((s, i) => s + (i.price ?? 0), 0);
      expect(p.total).toBe(sum);
    }
  });

  it('a group item has one price, so the sum is the price the visitor pays', () => {
    for (const p of resolvePurposes().filter((x) => x.kind === 'group')) {
      for (const i of p.items) expect(i.priceTiers.length, i.slug).toBeLessThanOrEqual(1);
    }
  });
});
