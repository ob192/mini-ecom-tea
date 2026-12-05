import Link from 'next/link';

import { CellGrid, cellActionClass } from '@/components/ui/cell-grid';
import { SectionHeading } from '@/components/ui/section-heading';
import { categories, categoryHref, getProductsByCategory } from '@/lib/products';
import { plural } from '@/lib/format';

/*
  The categories as a block of cells with their counts — every category the
  catalogue has, in CATEGORY_ORDER, each a link to its landing page. Three across
  on a phone (twelve categories two across were six rows, half a screen
  before the first tea), four on a tablet, six from `lg`.
*/
export function CategoryCells() {
  return (
    <section aria-labelledby="categories" className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-6 md:pt-16 lg:px-8">
      <SectionHeading id="categories">Категорії</SectionHeading>
      <CellGrid className="mt-5 grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
        {categories.map((c) => {
          const n = getProductsByCategory(c.slug).length;
          return (
            <Link key={c.slug} href={categoryHref(c.slug)} className={`${cellActionClass} flex min-h-18 flex-col justify-between gap-1.5 p-3 sm:p-4`}>
              <span className="text-sm font-semibold break-words sm:text-base">{c.label}</span>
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
