import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogPage } from '@/components/CatalogPage';
import { categories, getProductsByCategory } from '@/lib/products';
import { CATEGORY_CONTENT } from '@/lib/category-content';
import type { CategorySlug } from '@/lib/types';

/*
  /catalog/<category> — one landing page per category, statically generated.

  These replace `/catalog?cat=<slug>`, which served one identical document for
  every category (same title, H1 and description, canonical /catalog), so no
  category could rank for its own name. See lib/category-content.ts for the
  copy and components/CatalogGrid.tsx for the chips that link between them.

  Only categories that currently have products are generated; anything else is
  a real 404 (dynamicParams = false), not an empty page.
*/
export const dynamicParams = false;

interface Params {
  params: Promise<{ category: string }>;
}

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

function find(slug: string) {
  const category = categories.find((c) => c.slug === slug);
  return category ? { category, content: CATEGORY_CONTENT[category.slug as CategorySlug] } : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const found = find((await params).category);
  if (!found) return {};
  const { category, content } = found;
  const url = `/catalog/${category.slug}`;
  const products = getProductsByCategory(category.slug);
  const image = products.find((p) => p.image)?.image;

  return {
    title: content.title,
    description: content.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title: content.title,
      description: content.description,
      url,
      locale: 'uk_UA',
      ...(image ? { images: [{ url: image, alt: content.h1 }] } : {}),
    },
  };
}

export default async function CategoryPage({ params }: Params) {
  const found = find((await params).category);
  if (!found) notFound();
  const { category, content } = found;

  return (
    <CatalogPage
      h1={content.h1}
      intro={content.intro}
      aboutHeading={`Про ${content.h1.toLowerCase()}`}
      products={getProductsByCategory(category.slug)}
      categories={categories}
      activeCat={category.slug}
      name={category.label}
      path={`/catalog/${category.slug}`}
    />
  );
}
