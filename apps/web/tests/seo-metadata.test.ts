import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { products, productMetaTitle, PRODUCT_TITLE_BUDGET } from '@/lib/products';

/*
  Product <title>s fit a Google result and do not stutter.

  They used to be `title — subtitle` unconditionally: 62 of 88 pages ran past
  the ~580px Google shows, and a dozen read «Шу Пуер … — зрілий пуер …».
*/
describe('product page titles', () => {
  it('fit the budget unless the bare name alone is longer', () => {
    for (const p of products) {
      const t = productMetaTitle(p);
      if (t !== p.title) expect(t.length, t).toBeLessThanOrEqual(PRODUCT_TITLE_BUDGET);
    }
  });

  it('always start with the product name', () => {
    for (const p of products) expect(productMetaTitle(p).startsWith(p.title)).toBe(true);
  });

  it('are unique', () => {
    const titles = products.map(productMetaTitle);
    expect(new Set(titles).size).toBe(titles.length);
  });
});

/*
  The root layout must not declare a canonical. Metadata is inherited, so a
  canonical there becomes the canonical of every page that forgets its own —
  each telling Google it is a duplicate of the home page.
*/
describe('canonical inheritance', () => {
  const read = (p: string) => readFileSync(join(__dirname, '..', p), 'utf8');

  it('the layout sets none; the home page sets its own', () => {
    expect(read('app/layout.tsx')).not.toMatch(/canonical:/);
    expect(read('app/page.tsx')).toMatch(/canonical: '\/'/);
  });
});
