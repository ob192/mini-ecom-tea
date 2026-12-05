import type { Metadata } from 'next';
import { CatalogPage } from '@/components/CatalogPage';
import { products, categories } from '@/lib/products';

export const dynamic = 'force-static';

/*
  /catalog — every product, grouped by category.

  It used to be the home page. The jintea.pen home frame has no catalogue grid
  on it at all: it shows one curated row and links onward with «Усі товари».
  So the browse experience moved here, and the ItemList structured data moved
  with it — it describes this page's list of products.

  Each category has its own page at /catalog/<category> (app/catalog/[category]).
  `/catalog?cat=<slug>` was the old way to reach one and now 308s there
  (next.config.mjs).
*/
const TITLE = 'Каталог листового чаю та посуду';
const DESCRIPTION =
  'Увесь листовий чай і посуд Jintea: пуер, улун, зелений, червоний і білий чай, гайвані, чайники та піали. Доставка по Україні.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/catalog' },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: '/catalog',
    locale: 'uk_UA',
    // Setting openGraph here replaces the layout's, file-based card included.
    images: [{ url: '/opengraph-image', alt: TITLE }],
  },
};

export default function CatalogIndexPage() {
  return (
    <CatalogPage
      h1="Каталог чаю та посуду"
      intro={
        'Китайський листовий чай — пуер, улуни, зелений, червоний і білий чай — і посуд для гунфу ча: гайвані, чайники, піали та приладдя. Кожна категорія має власну сторінку з коротким описом.'
      }
      aboutHeading="Про каталог"
      products={products}
      categories={categories}
      activeCat="all"
      name="Каталог"
      path="/catalog"
    />
  );
}
