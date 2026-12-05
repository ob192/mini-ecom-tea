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
