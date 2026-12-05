/**
 * The shop answers on more than one hostname. `jintea.shop` and
 * `www.jintea.shop` were serving the *same deployment* as the primary host —
 * byte-identical HTML, both returning 200, neither redirecting. GA4 duly
 * reported them as two sites (36 vs 27 views over 28 days) because the hostname
 * is part of the page_location, and Google had two crawlable copies of every
 * URL held together by nothing but the canonical tag.
 *
 * These redirects collapse them onto one host, permanently (308), preserving
 * the path so deep links and any already-indexed URLs survive. The destination
 * follows NEXT_PUBLIC_SITE_URL rather than being written out again, so changing
 * the primary domain is still a one-variable change — and a host that has
 * become the primary is filtered out below, which is what stops a flip from
 * producing a redirect loop.
 */
const PRIMARY_HOST = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://jintea.restreto-labs.com',
).host;

/** Hostnames that must not serve the shop in parallel. */
const ALIAS_HOSTS = ['jintea.shop', 'www.jintea.shop', 'jintea.restreto-labs.com'].filter(
  (host) => host !== PRIMARY_HOST,
);

/**
 * `/playground` is the design-system reference and the exploration pages: a
 * development tool, never part of the shop. The pages call `notFound()`
 * themselves, which renders the 404 markup — but by then the playground layout
 * has already begun streaming, so the response is stuck at HTTP 200 with a 404
 * page in the body. Measured on a production build, with the guard in the page
 * and in the layout, static and dynamic: 200 every time, only `/nope` returned
 * a real 404.
 *
 * A rewrite settles it before anything renders. In a production build the whole
 * subtree is sent to a path no route matches, so Next answers with its own 404 —
 * right status, right page, no playground HTML on the wire at all. In
 * development the list is empty and `/playground` is itself.
 *
 * It has to be `beforeFiles`. A bare array from `rewrites()` means `afterFiles`,
 * which Next only consults once no page has matched — and `/playground` is a
 * page, so the rule never fired and the route kept answering 200.
 */
const PLAYGROUND_IS_DEV_ONLY = process.env.NODE_ENV === 'production';

/**
 * Category slugs a legacy `?cat=` link may name, in CATEGORY_ORDER's order
 * (lib/products.ts). This file cannot import TypeScript, so the list is
 * repeated here; tests/category-pages.test.ts fails if the two drift.
 */
export const CATEGORY_SLUGS = [
  'puer', 'oolong', 'green', 'red', 'white', 'set',
  'gaiwan', 'teapot', 'piala', 'accessory', 'figurine', 'herbal',
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [],
    formats: ['image/avif', 'image/webp'],
  },
  /*
    Production already sends HSTS (the live host answers with
    `strict-transport-security: max-age=63072000`), so it is not repeated here.
    A Content-Security-Policy is deliberately absent: GTM loads tags that are
    edited outside this repo (GA4, the Meta pixel), and a policy written here
    would silently block whatever the container adds next.
  */
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: PLAYGROUND_IS_DEV_ONLY
        ? [
            { source: '/playground', destination: '/_playground-is-dev-only' },
            { source: '/playground/:path*', destination: '/_playground-is-dev-only' },
          ]
        : [],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      ...ALIAS_HOSTS.map((host) => ({
        source: '/:path*',
        has: [{ type: 'host', value: host }],
        destination: `https://${PRIMARY_HOST}/:path*`,
        permanent: true,
      })),
      /*
        `/` used to *be* the catalogue, and `?cat=` filtered it in place. The
        redesign moved the grid to /catalog and left the home page a curated
        rail, which does not read the parameter at all — so a `/?cat=oolong`
        link silently stopped filtering and just dropped the visitor on the
        home page. That URL is not hypothetical: it is the Google Ads final URL
        for the Sales_Search campaign and was the landing page for 77 of 85
        paid sessions in the 90 days to 2026-09-07.

        Fix the Ads final URL too (see docs/HANDOFF.md) — a redirect on every paid
        click is a wasted round trip. This exists for the links already out in
        the world: the ads, whatever Google has indexed, bookmarks.

        `/catalog?cat=<slug>` then had its own turn as the category URL, until
        categories became real pages at /catalog/<slug>: one static document
        served all twelve filters, with one title, one H1 and a canonical of
        /catalog, so no category could rank for its own name. Both legacy forms
        now go straight to the category page in a single hop.
      */
      ...['/', '/catalog'].map((source) => ({
        source,
        has: [{ type: 'query', key: 'cat', value: `(?<cat>${CATEGORY_SLUGS.join('|')})` }],
        destination: '/catalog/:cat',
        permanent: true,
      })),
      /*
        `/?cat=all`, a retired slug or a typo: the whole catalogue. Only from
        `/` — Next.js carries the incoming query over to the destination, so
        the same rule on /catalog would redirect /catalog?cat=all to itself
        forever. On /catalog an unknown `cat` is simply ignored, and the page's
        canonical is /catalog. (The same pass-through is why a category
        redirect lands on /catalog/oolong?cat=oolong: harmless, the canonical
        is clean, and it is what keeps a gclid on a paid click.)
      */
      {
        source: '/',
        has: [{ type: 'query', key: 'cat' }],
        destination: '/catalog',
        permanent: true,
      },
      /*
        The three tasting sets of 2026-12-05 (oolongs light to dark, red and
        white, shu or sheng) were replaced the same week by sets named by
        function. Each old URL goes to the set that took its place.
      */
      ...[
        ['oolongs-light-to-dark', 'focus'],
        ['red-and-white', 'day-and-night'],
        ['shu-or-sheng', 'energy'],
      ].map(([from, to]) => ({
        source: `/product/set/${from}`,
        destination: `/product/set/${to}`,
        permanent: true,
      })),
    ];
  },
};
export default nextConfig;
