'use client';

import { useEffect } from 'react';
import type { Product } from '@/lib/types';
import { trackViewItemList } from '@/lib/analytics';
import { ProductCard } from './ProductCard';
import { CellGrid } from '@/components/ui/cell-grid';
import { SectionHeading } from '@/components/ui/section-heading';
import { TextLink } from '@/components/ui/text-link';

/*
  ProductRail — the home page's «Оберіть свій чай»: a heading, «Усі товари» and
  a block of product cards.

  Under «Лінійка» (2026-12-05) it is no longer a horizontal carousel but a cell
  grid, two across on a phone and four from `lg`. A phone now sees two whole
  cards per row and every card is reachable by plain vertical scrolling; the
  carousel showed two and hid six behind a swipe nobody was told about.

  It stays a client component for one reason: `view_item_list` fires here with
  its own list id, so the home block and the catalogue are distinguishable in
  GA4.
*/
export function ProductRail({
  title,
  products,
  href,
  listId,
  listName,
}: {
  title: string;
  products: Product[];
  href: string;
  listId: string;
  listName: string;
}) {
  useEffect(() => {
    if (products.length > 0) trackViewItemList(products, listId, listName);
  }, [products, listId, listName]);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8" aria-labelledby="explore">
      <SectionHeading id="explore" action={<TextLink href={href}>Усі товари</TextLink>}>
        {title}
      </SectionHeading>

      <CellGrid className="mt-5 grid-cols-2 lg:grid-cols-4">
        {products.map((p, i) => (
          <ProductCard
            key={p.slug}
            product={p}
            priority={i < 2}
            listId={listId}
            listName={listName}
            index={i}
          />
        ))}
      </CellGrid>
    </section>
  );
}
