import Link from 'next/link';

import { CellGrid, cellActionClass } from '@/components/ui/cell-grid';
import { SectionHeading } from '@/components/ui/section-heading';
import { categories, categoryHref, getProductsByCategory } from '@/lib/products';
import { plural } from '@/lib/format';

/*
  The categories as a block of cells with their counts — every category the
  catalogue has, in CATEGORY_ORDER, each a link to its landing page. Two across
  on a phone, three on a tablet, four from `lg`: three across at 375 made
  ~115px tiles where the name and the count crowded each other (owner, 2026-12-05),
  and the extra rows are the price of a tile you can read and hit at a glance.
*/
export function CategoryCells() {
  return (
    <section aria-labelledby="categories" className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-6 md:pt-16 lg:px-8">
      <SectionHeading id="categories">Категорії</SectionHeading>
      <CellGrid className="mt-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => {
          const n = getProductsByCategory(c.slug).length;
          return (
            <Link key={c.slug} href={categoryHref(c.slug)} className={`${cellActionClass} flex min-h-24 flex-col justify-between gap-3 p-4 sm:min-h-28 sm:p-6`}>
              <span className="text-base font-semibold break-words sm:text-lg">{c.label}</span>
              <span className="text-sm text-muted-foreground tabular-nums">
                {n} {plural(n, 'позиція', 'позиції', 'позицій')}
              </span>
            </Link>
          );
        })}
      </CellGrid>
    </section>
  );
}
