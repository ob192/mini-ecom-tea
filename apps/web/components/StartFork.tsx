import Link from 'next/link';

import { CellGrid, cellActionClass } from '@/components/ui/cell-grid';
import { SectionHeading } from '@/components/ui/section-heading';
import { categoryHref } from '@/lib/products';

/*
  «З чого почнете?» — the home page asks once whether the visitor is new to
  leaf tea or already knows what they like, and sends each to a different
  place: a newcomer to the starter set, everyone else to the catalogue. Two
  whole cells, each a single link, so on a phone each is a 44px+ target the
  width of the screen.
*/
export function StartFork() {
  return (
    <section aria-labelledby="start" className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-6 md:pt-16 lg:px-8">
      <SectionHeading id="start">З чого почнете?</SectionHeading>
      <CellGrid className="mt-5 sm:grid-cols-2">
        <Link href="/product/set/start-mini-7" className={`${cellActionClass} flex min-h-24 flex-col justify-between gap-2 p-5`}>
          <span className="text-lg font-semibold">Я тільки знайомлюся</span>
          <span className="text-sm text-muted-foreground">Сім сортів у пакетах по 10 г, щоб знайти свій</span>
        </Link>
        <Link href={categoryHref('all')} className={`${cellActionClass} flex min-h-24 flex-col justify-between gap-2 p-5`}>
          <span className="text-lg font-semibold">Я знаю, що люблю</span>
          <span className="text-sm text-muted-foreground">Увесь каталог: пуер, улуни, зелений, червоний, білий</span>
        </Link>
      </CellGrid>
    </section>
  );
}
