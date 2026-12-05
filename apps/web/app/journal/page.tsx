import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ArticleCard } from '@/components/ArticleCard';
import { BreadcrumbJsonLd } from '@/components/JsonLd';
import { articlesByDate } from '@/lib/journal';
import { siteUrl } from '@/lib/format';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Журнал про чай: пуер, Юньнань і гунфу ча',
  description:
    'Про пуер, Юньнань і чайну практику: гіди з видів чаю, походження сировини та заварювання гунфу ча.',
  alternates: { canonical: '/journal' },
  openGraph: {
    type: 'website',
    title: 'Журнал про чай',
    description: 'Про пуер, Юньнань і чайну практику.',
    url: '/journal',
    locale: 'uk_UA',
    // Setting openGraph here replaces the layout's, file-based card included.
    images: [{ url: '/opengraph-image', alt: 'Журнал про чай' }],
  },
};

export default function JournalPage() {
  const articles = articlesByDate();

  return (
    <>
      <BreadcrumbJsonLd
        siteUrl={siteUrl()}
        items={[
          { name: 'Головна', path: '/' },
          { name: 'Журнал', path: '/journal' },
        ]}
      />
      <Header title="Журнал" back />

      <main id="main" className="mx-auto max-w-6xl px-4 sm:px-6 pb-16 lg:px-8">
        <h1 className="m-0 text-2xl text-foreground">Журнал про чай</h1>
        <p className="mt-3 max-w-[60ch] text-base text-muted-foreground">
          Про пуер, Юньнань і чайну практику — без езотерики, з тим, що можна перевірити за
          чашкою.
        </p>

        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a, i) => (
            <ArticleCard key={a.slug} article={a} priority={i === 0} headingLevel={2} />
          ))}
        </div>
      </main>

      <Footer />
    </>
  );
}
