import type { MetadataRoute } from 'next';
import { products, categories, categoryHref } from '@/lib/products';
import { articles } from '@/lib/journal';
import { siteUrl } from '@/lib/format';

/*
  No `lastModified` on the catalogue or the static pages. It used to be the
  build time on every URL, so each deploy announced that all 80 pages had just
  changed; Google learns to ignore a lastmod that is always "now", and then
  ignores it on the journal too, where it is real. Only articles carry a date
  that means something. Every <loc> here is a canonical URL — no `?cat=` forms.
*/
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'daily', priority: 1 },
    // The catalogue moved off the home page when the jintea.pen design landed;
    // it is the page that actually lists every product, so it ranks with them.
    { url: `${base}/catalog`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/journal`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/delivery`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/returns`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/quiz`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/brewing`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/contacts`, changeFrequency: 'monthly', priority: 0.5 },
  ];

  const categoryPages: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${base}${categoryHref(c.slug)}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${base}/product/${p.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const articlePages: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${base}/journal/${a.slug}`,
    lastModified: new Date(a.published),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...staticPages, ...categoryPages, ...productPages, ...articlePages];
}
