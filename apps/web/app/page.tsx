import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { ProductRail } from '@/components/ProductRail';
import { DiscoverBanner } from '@/components/DiscoverBanner';
import { StartFork } from '@/components/StartFork';
import { CategoryCells } from '@/components/CategoryCells';
import { SetsByPurpose } from '@/components/SetsByPurpose';
import { ArticleCard } from '@/components/ArticleCard';
import { JoinFamily } from '@/components/JoinFamily';
import { SectionHeading } from '@/components/ui/section-heading';
import { TextLink } from '@/components/ui/text-link';
import { products, categories } from '@/lib/products';
import { ADVERTISED_CATEGORIES } from '@/lib/merchant-feed';
import { articlesByDate } from '@/lib/journal';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

/*
  Home, section for section («Лінійка», 2026-12-05):

    Header · Hero · З чого почнете? · Категорії · Оберіть свій чай ·
    Набори під різні цілі · Discover · Журнал · Join Family · Footer

  The order follows a structure that works for other tea shops: the offer, a
  one-question fork (new to leaf tea, or already knows), the categories with
  their counts, a block of teas, then the sets grouped by purpose. Everything
  sits on one hairline grid (components/ui/cell-grid.tsx).

  The starter-set band that used to follow the rail is gone: the hero offers the
  set, the fork sends newcomers to it, and the sets section lists it again with
  what is inside. A fourth mention was one too many on a phone.

  Note what is NOT here: the filterable catalogue. The home page shows one
  curated row and hands off with «Усі товари →», so the full grid lives at
  /catalog, and the ItemList structured data went with it.

  The block shows eight teas: four rows of two on a phone, two rows of four
  from `lg`.
*/

/*
  What the rail shows.

  The heading says «Оберіть свій чай», so it must actually be tea:
  public/products.json is ordered alphabetically by slug, so simply taking the
  first few products filled the row with strainers, a glass pitcher and a
  garlic figurine. ADVERTISED_CATEGORIES is already the canonical definition of
  "the tea we sell as tea" (it is what the Merchant Center feed advertises), so
  the home rail and the feed cannot disagree about what counts.

  Products with no photograph are skipped: the card is mostly its image, and a
  placeholder gradient in the first thing below the hero looks broken.
*/
/*
  Round-robin across the tea categories, in CATEGORY_ORDER: one of each, then a
  second of each, up to eight. Sorting by category alone filled all eight cells
  with puer cakes, since puer is the largest category and comes first — which
  read as a puer shop as soon as the block became a grid you see all at once.
*/
const teas = products.filter((p) => p.inStock && p.image && ADVERTISED_CATEGORIES.has(p.category));
const byCategory = categories
  .map((c) => teas.filter((p) => p.category === c.slug))
  .filter((list) => list.length > 0);
const featured = Array.from({ length: Math.max(...byCategory.map((l) => l.length)) }, (_, i) =>
  byCategory.map((l) => l[i]).filter(Boolean),
)
  .flat()
  .slice(0, 8);

export default function HomePage() {
  const articles = articlesByDate().slice(0, 3);

  return (
    <>
      <Header />

      <main id="main" className="flex-1 [&>*]:w-full">
        <Hero />

        <StartFork />

        <CategoryCells />

        <ProductRail
          title="Оберіть свій чай"
          products={featured}
          href="/catalog"
          listId="home_featured"
          listName="Головна · Оберіть свій чай"
        />

        <SetsByPurpose className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 md:pb-20 lg:px-8" />

        <DiscoverBanner />

        <section
          className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-20 lg:px-8"
          aria-labelledby="journal"
        >
          <SectionHeading id="journal" action={<TextLink href="/journal">Усі статті</TextLink>}>
            Журнал
          </SectionHeading>
          <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>

        <JoinFamily />
      </main>

      <Footer />
    </>
  );
}
