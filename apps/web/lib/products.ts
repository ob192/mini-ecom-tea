import rawProducts from '@/public/products.json';
import type { Product, Category, CategorySlug, PriceTier } from './types';

export const CURRENCY = 'UAH';
export const UNIT = 'г';

/** Display order + labels for every category we support. */
export const CATEGORY_ORDER: Category[] = [
  { slug: 'puer', label: 'Пуер' },
  { slug: 'oolong', label: 'Улун' },
  { slug: 'green', label: 'Зелений чай' },
  { slug: 'red', label: 'Червоний чай' },
  { slug: 'white', label: 'Білий чай' },
  { slug: 'set', label: 'Набори' },
  { slug: 'gaiwan', label: 'Гайвані' },
  { slug: 'teapot', label: 'Чайники' },
  { slug: 'piala', label: 'Піали' },
  { slug: 'accessory', label: 'Аксесуари' },
  { slug: 'figurine', label: 'Чайні фігурки' },
  { slug: 'herbal', label: 'Травʼяні чаї' },
];

interface RawProduct {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  price: number | null;
  weight: number | null;
  priceTiers: PriceTier[];
  files: string[];
  video?: { src?: string; poster?: string; label?: string };
}

function build(raw: RawProduct): Product {
  const category = raw.slug.split('/')[0] as CategorySlug;
  const files = Array.isArray(raw.files) ? raw.files : [];
  const images = files.map((f) => `/${raw.slug}/${f}`);

  /* Same convention as `files`: bare filenames in the JSON, resolved to public
     paths here. Both halves have to be present — a clip with no poster would
     put a blank rectangle in the gallery before anyone presses play. */
  const rawVideo = raw.video;
  const video =
    rawVideo?.src && rawVideo?.poster
      ? {
          src: `/${raw.slug}/${rawVideo.src}`,
          poster: `/${raw.slug}/${rawVideo.poster}`,
          label: rawVideo.label ?? 'Відео',
        }
      : null;
  const priceTiers = (raw.priceTiers ?? []).slice().sort((a, b) => a.weight - b.weight);

  // When tiers exist, anchor the displayed "від ..." price/weight to the
  // cheapest (lowest-weight) tier rather than whatever `raw.price` says —
  // some source rows set `price`/`weight` to a middle tier.
  const basePrice = priceTiers[0]?.price ?? raw.price ?? null;
  const baseWeight = priceTiers[0]?.weight ?? raw.weight ?? null;

  return {
    slug: raw.slug,
    category,
    title: raw.title,
    subtitle: raw.subtitle,
    description: raw.description,
    price: basePrice,
    weight: baseWeight,
    priceTiers,
    files,
    images,
    image: images[0] ?? '',
    video,
    inStock: basePrice != null,
  };
}

export const products: Product[] = (rawProducts as unknown as RawProduct[]).map(build);

/** Only the categories that actually have products, in display order. */
export const categories: Category[] = CATEGORY_ORDER.filter((c) =>
    products.some((p) => p.category === c.slug),
);

/**
 * The URL of a category's landing page (app/catalog/[category]); `all` is the
 * catalogue itself. Every internal link to a category goes through this — the
 * old `/catalog?cat=<slug>` form only survives as a redirect.
 */
export function categoryHref(slug: CategorySlug | 'all'): string {
  return slug === 'all' ? '/catalog' : `/catalog/${slug}`;
}

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: CategorySlug | 'all'): Product[] {
  if (category === 'all') return products;
  return products.filter((p) => p.category === category);
}

export function categoryLabel(slug: string): string {
  return CATEGORY_ORDER.find((c) => c.slug === slug)?.label ?? slug;
}

export function allProductSlugs(): string[] {
  return products.map((p) => p.slug);
}

/**
 * Resolve the price for a chosen weight.
 * - With tiers: exact-match the weight, else null (invalid selection).
 * - Without tiers: the single price, regardless of the (0) weight.
 */
export function priceFor(product: Product, weight: number): number | null {
  if (product.priceTiers.length > 0) {
    return product.priceTiers.find((t) => t.weight === weight)?.price ?? null;
  }
  return product.price;
}

/**
 * The tier a product opens on — its cheapest, and the weight a "quick add" buys.
 *
 * This used to prefer 50 г, which read well on a product page and badly in the
 * catalogue: the card advertised «від 310 ₴» (the 25 г tier) while the add
 * button bought the 510 ₴ one. The card now prices whichever tier is selected,
 * so the opening tier *is* the headline price — and the headline price should
 * be the lowest one, as it was before. Opening on the cheapest tier keeps that
 * anchor and makes the price, the selected chip and the add button agree, on
 * the card and on the product page both.
 *
 * Deliberately the lowest *price* rather than the lowest weight: the two agree
 * for every product in the catalogue today (tests/pricing.test.ts pins tiers as
 * sorted by weight and increasing in price), and if that ever stops being true
 * it is the price the card is anchoring on.
 */
export function defaultWeight(product: Product): number {
  if (product.priceTiers.length > 0) {
    return product.priceTiers.reduce((cheapest, t) =>
      t.price < cheapest.price ? t : cheapest,
    ).weight;
  }
  return product.weight ?? 0;
}

/**
 * If buying `qty` packs of `weight` adds up to exactly another tier's weight
 * at a cheaper (or equal) price, collapse the selection to that single tier
 * pack instead of stacking N small packs — e.g. 2 × 25 г should become 1 × 50 г
 * when the 50 г tier is priced below double the 25 г price.
 */
export function collapseToTier(
    product: Product,
    weight: number,
    qty: number,
): { weight: number; qty: number } {
  if (qty <= 1 || product.priceTiers.length === 0) return { weight, qty };

  const unit = priceFor(product, weight);
  if (unit == null) return { weight, qty };

  const totalWeight = weight * qty;
  const match = product.priceTiers.find((t) => t.weight === totalWeight);
  if (match && match.price < unit * qty) {
    return { weight: match.weight, qty: 1 };
  }
  return { weight, qty };
}

/** Per-category placeholder tones (warm tea palette, low saturation). */
export const CAT_TONE: Record<CategorySlug, { a: string; b: string; label: string }> = {
  puer: { a: '#5C4A33', b: '#3E3120', label: 'ПУЕР' },
  green: { a: '#5E6B43', b: '#42502C', label: 'ЗЕЛЕНИЙ' },
  oolong: { a: '#7A6334', b: '#574722', label: 'УЛУН' },
  red: { a: '#7A3F2C', b: '#592A1C', label: 'ЧЕРВОНИЙ' },
  white: { a: '#8A7E63', b: '#6B6047', label: 'БІЛИЙ' },
  set: { a: '#6B5B3E', b: '#4C4029', label: 'НАБІР' },
  gaiwan: { a: '#7A6A55', b: '#584C3C', label: 'ГАЙВАНЬ' },
  teapot: { a: '#5F5A4A', b: '#434036', label: 'ЧАЙНИК' },
  piala: { a: '#6E6552', b: '#4E4739', label: 'ПІАЛА' },
  accessory: { a: '#6A6A63', b: '#4B4B46', label: 'АКСЕСУАР' },
  figurine: { a: '#75604F', b: '#54453A', label: 'ФІГУРКА' },
  herbal: { a: '#5F6A7A', b: '#444D5A', label: 'ТРАВʼЯНИЙ' },
};

export function tone(slug: string) {
  return CAT_TONE[slug as CategorySlug] ?? CAT_TONE.green;
}

/** Characters of product title before the layout's « · Jintea» suffix (~580px in total). */
export const PRODUCT_TITLE_BUDGET = 45;

/** True when some word of three letters or more appears twice («Шу Пуер … зрілий пуер»). */
function repeatsWord(text: string): boolean {
  const words = text.toLowerCase().match(/[\p{L}ʼ']{3,}/gu) ?? [];
  return new Set(words).size !== words.length;
}

/**
 * The <title> of a product page, without the brand suffix.
 *
 * `title — subtitle` reads best, but Google cuts a title at about 580px — some
 * 50 Cyrillic characters with « · Jintea» — and on many teas the subtitle
 * repeats a word of the name. So this takes the first candidate that fits and
 * does not repeat itself: the whole subtitle, then its first clause, then the
 * category, and finally the bare name.
 */
export function productMetaTitle(product: Product): string {
  const candidates: string[] = [];
  if (product.subtitle) {
    candidates.push(`${product.title} — ${product.subtitle}`);
    // A clause, not a fragment: «гайвань, чахай і дві піали» must not
    // shrink to «гайвань».
    const head = product.subtitle.split(',')[0].trim();
    if (head.length >= 12 && head !== product.subtitle) candidates.push(`${product.title} — ${head}`);
  }
  // The category, unless the name already says it («Скляна піала — піали»).
  const label = categoryLabel(product.category).toLowerCase();
  if (!product.title.toLowerCase().includes(label.slice(0, 4))) {
    candidates.push(`${product.title} — ${label}`);
  }
  return (
    candidates.find((c) => c.length <= PRODUCT_TITLE_BUDGET && !repeatsWord(c)) ?? product.title
  );
}
