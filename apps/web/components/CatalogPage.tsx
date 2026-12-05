import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CatalogGrid } from '@/components/CatalogGrid';
import { SetsByPurpose } from '@/components/SetsByPurpose';
import { ItemListJsonLd, BreadcrumbJsonLd } from '@/components/JsonLd';
import type { Category, CategorySlug, Product } from '@/lib/types';
import { descriptionParagraphs, siteUrl } from '@/lib/format';

/*
  The body shared by /catalog and /catalog/<category>: heading, the grid, then
  a short introduction. The introduction is what turns a category from
  a bare product grid into a page with something of its own to say — see
  lib/category-content.ts.

  The ItemList lists exactly the products this page renders, and the
  breadcrumb trail ends at this page, so the structured data and the visible
  page agree.
*/
export function CatalogPage({
  h1,
  intro,
  products,
  categories,
  activeCat,
  name,
  path,
  aboutHeading,
}: {
  h1: string;
  intro: string;
  /** Heading of the section that carries `intro`, e.g. «Про пуер». */
  aboutHeading: string;
  products: Product[];
  categories: Category[];
  activeCat: CategorySlug | 'all';
  /** Short name for the breadcrumb and the ItemList. */
  name: string;
  path: string;
}) {
  const SITE = siteUrl();
  const crumbs = [
    { name: 'Головна', path: '/' },
    { name: 'Каталог', path: '/catalog' },
    ...(activeCat === 'all' ? [] : [{ name, path }]),
  ];

  return (
    <>
      <ItemListJsonLd products={products} siteUrl={SITE} name={name} />
      <BreadcrumbJsonLd siteUrl={SITE} items={crumbs} />
      <Header title={name} back backHref={activeCat === 'all' ? '/' : '/catalog'} />

      <main id="main">
        <h1 className="mx-auto max-w-6xl px-4 pt-4 text-2xl text-foreground sm:px-6 lg:px-8">{h1}</h1>
        <CatalogGrid products={products} categories={categories} activeCat={activeCat} />

        {/* The set page also groups sets and teaware by purpose (lib/sets.ts):
            the two set products, plus groups of separate products that belong
            together, priced as the plain sum. */}
        {activeCat === 'set' ? (
          <SetsByPurpose
            title="Під різні цілі"
            id="set-purposes"
            className="mx-auto w-full max-w-6xl px-4 pb-10 pt-4 sm:px-6 lg:px-8"
          />
        ) : null}

        {/*
          Below the grid, not above it. At 375px the puer introduction alone
          was a full screen of text, so the first product sat below the fold on
          exactly the phones that paid clicks land on. Crawlers read the copy
          wherever it is; a shopper should meet the tea first.
        */}
        <section
          aria-labelledby="catalog-about"
          className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6 lg:px-8"
        >
          <h2 id="catalog-about" className="m-0 text-xl text-foreground">
            {aboutHeading}
          </h2>
          <div className="mt-3 flex max-w-[65ch] flex-col gap-3 text-base text-muted-foreground">
            {descriptionParagraphs(intro).map((p) => (
              <p key={p} className="m-0">
                {p}
              </p>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
