import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import nextConfig, { CATEGORY_SLUGS } from '@/next.config.mjs';
import { CATEGORY_ORDER, categories, categoryHref } from '@/lib/products';
import { CATEGORY_CONTENT } from '@/lib/category-content';
import sitemap from '@/app/sitemap';

/*
  Categories are pages, not a query string.

  `/catalog?cat=<slug>` served one static document for every category: same
  <title>, same H1, same meta description, canonical /catalog. Twelve URLs
  competing as near-duplicates and none able to rank for its own name. Each
  category is now /catalog/<slug> with its own copy (lib/category-content.ts).
  These tests hold the pieces that nothing else keeps in step.
*/

const ROOT = join(__dirname, '..');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(tsx?|mjs)$/.test(name) ? [path] : [];
  });
}

describe('category landing copy', () => {
  it('exists for every category, with its own title, H1 and description', () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const { slug } of CATEGORY_ORDER) {
      const c = CATEGORY_CONTENT[slug];
      expect(c, `no landing copy for ${slug}`).toBeDefined();
      expect(c.h1.length).toBeGreaterThan(0);
      expect(c.intro.trim().length).toBeGreaterThan(80);
      titles.add(c.title);
      descriptions.add(c.description);
    }
    expect(titles.size).toBe(CATEGORY_ORDER.length);
    expect(descriptions.size).toBe(CATEGORY_ORDER.length);
  });

  it('fits a search result', () => {
    // ~580px of title and ~1000px of snippet are about 50 and 140 Cyrillic
    // characters; the layout appends « · Jintea» to the title.
    for (const { slug } of CATEGORY_ORDER) {
      const c = CATEGORY_CONTENT[slug];
      expect(c.title.length, `${slug} title`).toBeLessThanOrEqual(50);
      expect(c.description.length, `${slug} description`).toBeLessThanOrEqual(140);
    }
  });

  it('never states the delivery threshold — that copy is maintained by hand elsewhere', () => {
    for (const { slug } of CATEGORY_ORDER) {
      expect(CATEGORY_CONTENT[slug].intro + CATEGORY_CONTENT[slug].description).not.toMatch(/₴/);
    }
  });
});

describe('category URLs', () => {
  it('are clean paths', () => {
    expect(categoryHref('puer')).toBe('/catalog/puer');
    expect(categoryHref('all')).toBe('/catalog');
  });

  it('are what every internal link uses — no `?cat=` left in the app', () => {
    const offenders = ['app', 'components', 'context', 'lib']
      .flatMap((d) => sourceFiles(join(ROOT, d)))
      .filter((f) => /href=\{?[`'"][^`'"]*\?cat=/.test(readFileSync(f, 'utf8')))
      .map((f) => f.slice(ROOT.length + 1));
    expect(offenders).toEqual([]);
  });

  it('are in the sitemap, which lists no parameterised URL', () => {
    const urls = sitemap().map((e) => e.url);
    for (const c of categories) {
      expect(urls.some((u) => u.endsWith(`/catalog/${c.slug}`)), c.slug).toBe(true);
    }
    expect(urls.filter((u) => u.includes('?'))).toEqual([]);
  });
});

describe('legacy ?cat= links', () => {
  it('next.config.mjs knows the same categories as lib/products.ts', () => {
    expect(CATEGORY_SLUGS).toEqual(CATEGORY_ORDER.map((c) => c.slug));
  });

  it('/catalog?cat=<slug> goes to the category page', async () => {
    const rules = await nextConfig.redirects!();
    const fromCatalog = rules.filter(
      (r) => r.source === '/catalog' && r.has?.some((h) => h.type === 'query' && h.key === 'cat'),
    );
    expect(fromCatalog.map((r) => r.destination)).toEqual(['/catalog/:cat']);
    expect(fromCatalog.every((r) => r.permanent)).toBe(true);
  });

  it('never redirects a URL to itself', async () => {
    // Next.js passes the incoming query through, so a `?cat=` rule whose
    // destination is its own source loops: /catalog?cat=all did, once.
    const rules = await nextConfig.redirects!();
    for (const r of rules) {
      if (r.has?.some((h) => h.type === 'query')) {
        expect(r.destination, `${r.source} redirects to itself`).not.toBe(r.source);
      }
    }
  });
});
