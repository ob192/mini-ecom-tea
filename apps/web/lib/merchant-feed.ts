/**
 * Google Merchant Center product feed (RSS 2.0 + the `g:` namespace).
 *
 * Served statically from `app/google-merchant.xml/route.ts`; register that URL
 * as a scheduled fetch in Merchant Center. See `docs/merchant-feed.md`.
 *
 * The catalogue has no GTINs — single-origin leaf tea carries no GS1 barcode.
 * It does carry an MPN: Jintea is the brand owner and sole seller of tea that
 * has no official brand of its own, which is the private-label case Google
 * documents, and there the merchant assigns the part number. See
 * `docs/merchant-feed.md` before touching `g:mpn` or reintroducing
 * `identifier_exists`.
 *
 * Weight tiers become variants: one offer per `{weight, price}` pair, tied
 * together by `item_group_id` (the product slug). The per-tier prices must be
 * findable on the landing page or Merchant Center reports a price mismatch —
 * that is why `components/JsonLd.tsx` emits one schema.org Offer per tier with
 * the same `sku` as the feed `id` here.
 */

import { products, categoryLabel, CURRENCY, UNIT } from '@/lib/products';
import { flattenDescription, truncateWords } from '@/lib/format';
import { BRAND_NAME } from '@/lib/contacts';
import type { CategorySlug, Product } from '@/lib/types';
import { FREE_DELIVERY_THRESHOLD, DELIVERY_FEE } from '@/lib/shipping';

/** Public path of the feed route. */
export const FEED_PATH = '/google-merchant.xml';

export const FEED_TITLE = `${BRAND_NAME} — листовий чай`;
export const FEED_DESCRIPTION =
  'Колекційний листовий чай прямих поставок з Юньнані й Тайваню: пуер, улун, зелений, червоний і білий чай.';

/**
 * Content language of every title and description in this feed.
 *
 * Google takes the authoritative content language from the *feed registration*
 * in Merchant Center, not from here — this channel element cannot override a
 * feed registered as English. It is declared so the document does not
 * contradict itself, and matches `<html lang="uk">` in app/layout.tsx. If
 * Merchant Center reports the feed as `en`, fix it in the feed's settings.
 */
export const FEED_LANGUAGE = 'uk';

/**
 * Only tea is advertised. Teaware (гайвані, чайники, піали, аксесуари,
 * фігурки) and the gift sets stay in the storefront but are kept out of the
 * feed — see `feedExclusionFor`. Widening this set is all it takes to bring a
 * category back; nothing else here is category-aware.
 */
export const ADVERTISED_CATEGORIES: ReadonlySet<CategorySlug> = new Set<CategorySlug>([
  'puer',
  'green',
  'oolong',
  'red',
  'white',
]);

/** Merchant Center `brand`. Matches the schema.org Brand on product pages. */
export const BRAND = BRAND_NAME;

export const SHIPPING_COUNTRY = 'UA';
export const SHIPPING_SERVICE = 'Нова Пошта';



/** GMC hard limits (https://support.google.com/merchants/answer/7052112). */
const MAX_ID_LENGTH = 50;
const MAX_TITLE_LENGTH = 150;
const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_ADDITIONAL_IMAGES = 10;

/**
 * Google product taxonomy ids (taxonomy-with-ids.en-US).
 * Numeric ids are used rather than the path strings — they never drift when
 * Google renames a branch.
 */
export const GOOGLE_CATEGORY: Record<CategorySlug, number> = {
  puer: 2073, // Food, Beverages & Tobacco > Beverages > Tea & Infusions
  green: 2073,
  oolong: 2073,
  red: 2073,
  white: 2073,
  set: 6740, // Home & Garden > Kitchen & Dining > Tableware > Coffee & Tea Sets
  gaiwan: 652, // Home & Garden > Kitchen & Dining > Tableware > Coffee Servers & Tea Pots
  teapot: 652,
  piala: 6049, // Home & Garden > Kitchen & Dining > Tableware > Drinkware > Coffee & Tea Cups
  accessory: 4559, // Home & Garden > Kitchen & Dining > Kitchen Tools & Utensils > Tea Strainers
  figurine: 5609, // Home & Garden > Decor > Figurines
  herbal: 2073, // Food, Beverages & Tobacco > Beverages > Tea & Infusions (not advertised)
};

/**
 * Per-product overrides, for the items their category slug misclassifies:
 * the «Перше знайомство» starter set is tea, not teaware, and a chahai is a serving pitcher
 * rather than a strainer.
 */
export const GOOGLE_CATEGORY_BY_SLUG: Record<string, number> = {
  'set/start-mini-7': 2073,
  'accessory/chahai-glass-285ml': 3330, // ... > Tableware > Serveware > Serving Pitchers & Carafes
};

/** Our own `product_type` taxonomy, shown in Merchant Center reports. */
const PRODUCT_TYPE_ROOT: Record<CategorySlug, string> = {
  puer: 'Чай',
  green: 'Чай',
  oolong: 'Чай',
  red: 'Чай',
  white: 'Чай',
  set: 'Набори',
  gaiwan: 'Чайне приладдя',
  teapot: 'Чайне приладдя',
  piala: 'Чайне приладдя',
  accessory: 'Чайне приладдя',
  figurine: 'Декор',
  herbal: 'Чай',
};

/** One `<item>` in the feed — a single purchasable offer. */
export interface FeedItem {
  id: string;
  title: string;
  description: string;
  link: string;
  imageLink: string;
  additionalImageLinks: string[];
  availability: 'in_stock' | 'out_of_stock';
  /** Formatted for GMC, e.g. "350.00 UAH". */
  price: string;
  condition: 'new';
  brand: string;
  /**
   * Our own part number. Google accepts a merchant-assigned MPN for
   * private-label goods; it doubles as `g:id` so the two cannot diverge.
   */
  mpn: string;
  googleProductCategory: number;
  productType: string;
  /** Set only for products with more than one weight tier. */
  itemGroupId?: string;
  /** Variant-differentiating attribute, e.g. "50 г". */
  size?: string;
  /** e.g. "50 g" — drives the per-100 g unit price in Shopping. */
  unitPricingMeasure?: string;
  unitPricingBaseMeasure?: string;
  shippingPrice: string;
}

/** Why a catalogue entry cannot be listed. */
export interface FeedExclusion {
  slug: string;
  reason: string;
}

function absolute(base: string, path: string): string {
  return `${base}${path}`;
}

function money(amount: number): string {
  return `${amount.toFixed(2)} ${CURRENCY}`;
}

export function googleCategoryFor(product: Product): number {
  return GOOGLE_CATEGORY_BY_SLUG[product.slug] ?? GOOGLE_CATEGORY[product.category];
}

export function productTypeFor(product: Product): string {
  const root = PRODUCT_TYPE_ROOT[product.category];
  const leaf = categoryLabel(product.category);
  return root === leaf ? root : `${root} > ${leaf}`;
}

/**
 * Merchant Center titles work best as "product, size — what it is".
 * Truncated on a word boundary rather than cut mid-word at 150.
 */
function titleFor(product: Product, weight: number | null, tiered: boolean): string {
  const withSize = tiered && weight ? `${product.title}, ${weight} ${UNIT}` : product.title;
  const full = product.subtitle ? `${withSize} — ${product.subtitle}` : withSize;
  return truncateWords(full, MAX_TITLE_LENGTH);
}

/**
 * Shipping as the customer would actually be charged for an order containing
 * only this item: free once the item alone clears the free-delivery threshold.
 */
function shippingFor(price: number): string {
  return money(price >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE);
}

/**
 * Every offer in the catalogue, one per weight tier.
 * `siteUrl` must be an absolute origin with no trailing slash.
 */
export function buildFeedItems(siteUrl: string): FeedItem[] {
  const items: FeedItem[] = [];

  for (const product of products) {
    if (feedExclusionFor(product)) continue;

    const tiered = product.priceTiers.length > 1;
    const offers: { weight: number | null; price: number }[] =
      product.priceTiers.length > 0
        ? product.priceTiers.map((t) => ({ weight: t.weight, price: t.price }))
        : [{ weight: product.weight, price: product.price as number }];

    for (const offer of offers) {
      items.push({
        id: offerId(product, tiered ? offer.weight : null),
        title: titleFor(product, offer.weight, tiered),
        description: truncateWords(flattenDescription(product.description), MAX_DESCRIPTION_LENGTH),
        link: absolute(siteUrl, `/product/${product.slug}`),
        imageLink: absolute(siteUrl, product.images[0]),
        additionalImageLinks: product.images
          .slice(1, 1 + MAX_ADDITIONAL_IMAGES)
          .map((i) => absolute(siteUrl, i)),
        availability: 'in_stock',
        price: money(offer.price),
        condition: 'new',
        brand: BRAND,
        mpn: offerId(product, tiered ? offer.weight : null),
        googleProductCategory: googleCategoryFor(product),
        productType: productTypeFor(product),
        ...(tiered ? { itemGroupId: feedKey(product.slug) } : {}),
        ...(tiered && offer.weight ? { size: `${offer.weight} ${UNIT}` } : {}),
        ...(offer.weight
          ? { unitPricingMeasure: `${offer.weight} g`, unitPricingBaseMeasure: '100 g' }
          : {}),
        shippingPrice: shippingFor(offer.price),
      });
    }
  }

  return items;
}

/**
 * Feed `id` for a product/tier. Also used as the schema.org `sku` on the
 * product page so Merchant Center can match a crawled offer to a feed row —
 * change one and you must change the other.
 */
export function offerId(product: Product, weight: number | null): string {
  const base = feedKey(product.slug);
  return weight ? `${base}-${weight}g` : base;
}

/**
 * A catalogue slug as a feed identifier.
 *
 * Slugs are two-segment paths (`green/longjing-cha`), and a raw `/` inside an
 * `id` is what feed validators flag as malformed — the character reads as a
 * path separator wherever the id is echoed back into a URL or a report. Google
 * only asks for "valid unicode characters", so a slash is not a disapproval on
 * its own, but nothing is gained by keeping it.
 *
 * **Changing this renumbers the whole catalogue.** Merchant Center keys a
 * product's history off its `id`, so a new id is a new product: performance
 * history resets and the old ids need re-review. Safe to do before the feed is
 * first ingested; expensive afterwards. `components/JsonLd.tsx` publishes the
 * same value as the schema.org `sku`, so the two cannot drift apart.
 */
export function feedKey(slug: string): string {
  return slug.replace(/\//g, '-');
}

/**
 * Reason a product is not advertised, rather than not advertisable — the
 * category was deliberately left out of `ADVERTISED_CATEGORIES`.
 */
export const NOT_ADVERTISED = 'category not advertised';

/**
 * Non-null when the product is not in the feed, explaining why.
 *
 * The category check comes first on purpose: a figurine with no photo is not a
 * problem worth reporting once figurines are not advertised at all.
 */
export function feedExclusionFor(product: Product): FeedExclusion | null {
  if (!ADVERTISED_CATEGORIES.has(product.category)) {
    return { slug: product.slug, reason: NOT_ADVERTISED };
  }
  if (product.price == null) return { slug: product.slug, reason: 'no price' };
  // image_link is required; a placeholder gradient is not a product photo.
  if (product.images.length === 0) return { slug: product.slug, reason: 'no image' };
  return null;
}

/** Everything skipped, for build-time logging and tests. */
export function feedExclusions(): FeedExclusion[] {
  return products.map(feedExclusionFor).filter((e): e is FeedExclusion => e !== null);
}

/**
 * Exclusions that indicate something wrong rather than something intended —
 * an advertised product that fell out for want of a price or a photo. These
 * are the ones worth naming in the build log.
 */
export function feedDefects(): FeedExclusion[] {
  return feedExclusions().filter((e) => e.reason !== NOT_ADVERTISED);
}

/**
 * XML 1.0 forbids most C0 control characters outright — they cannot be escaped,
 * only removed, and one stray byte in a description invalidates the whole feed.
 */
function xmlEscape(value: string): string {
  return value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function tag(name: string, value: string | number): string {
  return `    <${name}>${xmlEscape(String(value))}</${name}>`;
}

function optionalTag(name: string, value: string | undefined): string[] {
  return value ? [tag(name, value)] : [];
}

function renderItem(item: FeedItem): string {
  const lines = [
    '  <item>',
    tag('g:id', item.id),
    // `title`, `link` and `description` are RSS 2.0's own predefined item
    // elements, so they are written WITHOUT the g: prefix — the namespace is
    // for the attributes Google adds on top of RSS, not for the ones RSS
    // already defines. Prefixed, a validator reads all three as missing and
    // the item has no name, no landing page and no copy. Everything below
    // this line is a Google attribute and does take the prefix.
    tag('title', item.title),
    tag('link', item.link),
    tag('description', item.description),
    tag('g:image_link', item.imageLink),
    ...item.additionalImageLinks.map((url) => tag('g:additional_image_link', url)),
    tag('g:availability', item.availability),
    tag('g:price', item.price),
    tag('g:condition', item.condition),
    tag('g:brand', item.brand),
    tag('g:mpn', item.mpn),
    tag('g:google_product_category', item.googleProductCategory),
    tag('g:product_type', item.productType),
    ...optionalTag('g:item_group_id', item.itemGroupId),
    ...optionalTag('g:size', item.size),
    ...optionalTag('g:unit_pricing_measure', item.unitPricingMeasure),
    ...optionalTag('g:unit_pricing_base_measure', item.unitPricingBaseMeasure),
    '    <g:shipping>',
    `      <g:country>${SHIPPING_COUNTRY}</g:country>`,
    `      <g:service>${xmlEscape(SHIPPING_SERVICE)}</g:service>`,
    `      <g:price>${xmlEscape(item.shippingPrice)}</g:price>`,
    '    </g:shipping>',
    '  </item>',
  ];
  return lines.join('\n');
}

/** The complete feed document. */
export function renderFeed(siteUrl: string, items: FeedItem[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '<channel>',
    tag('title', FEED_TITLE).trimStart(),
    tag('link', siteUrl).trimStart(),
    tag('description', FEED_DESCRIPTION).trimStart(),
    tag('language', FEED_LANGUAGE).trimStart(),
    ...items.map(renderItem),
    '</channel>',
    '</rss>',
    '',
  ].join('\n');
}

/** Convenience wrapper used by the route. */
export function buildFeed(siteUrl: string): string {
  return renderFeed(siteUrl, buildFeedItems(siteUrl));
}

export const FEED_LIMITS = {
  MAX_ID_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_ADDITIONAL_IMAGES,
} as const;
