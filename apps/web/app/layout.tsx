import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import localFont from 'next/font/local';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { OrganizationJsonLd, WebSiteJsonLd } from '@/components/JsonLd';
import {
  GoogleTagManager,
  GoogleTagManagerNoScript,
  PageViewTracker,
} from '@/components/Analytics';
import { Toaster } from '@/components/ui/sonner';
import { CookieConsent } from '@/components/CookieConsent';
import { siteUrl } from '@/lib/format';
import { BRAND_NAME } from '@/lib/contacts';

/*
  One family for everything: headings, body, prices, the wordmark. The old
  system split Oswald (display) from PT Sans (body); Geist carries both jobs at
  moderate sizes, and one family is one request fewer on a phone.

  Self-hosted from the file rather than `next/font/google`, because of ₴.
  Google splits Geist into subset files and gives each a `unicode-range`:
  `cyrillic` covers U+0400–045F, U+0490–0491 and № (U+2116); `latin` stops at
  € — and ₴ (U+20B4) is assigned to `cyrillic-ext`, which next/font's own font
  metadata does not even list for Geist (it knows only latin, latin-ext and
  cyrillic). Whatever combination of those three is requested, no @font-face
  range claims U+20B4, so every price on the site would render its currency
  sign in the fallback font.

  Vercel's own distribution of the family has no such split: `Geist-Variable`
  is one 69 KB variable file with all 728 glyphs — checked with fontTools for
  і ї є ґ І Ї Є Ґ ʼ № ₴ « » ’ – —, all present, nothing Ukrainian falling
  through. One file carries every weight 400–700, which is fewer bytes than
  the three Google subsets that cannot render ₴.
*/
const geist = localFont({
  src: './fonts/Geist-Variable.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--font-geist',
  display: 'swap',
});

const SITE = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: `${BRAND_NAME} — колекційний листовий чай прямих поставок`,
    template: `%s · ${BRAND_NAME}`,
  },
  // ~130 Cyrillic characters is what fits a ~1000px Google snippet.
  description:
    'Колекційний листовий чай: пуер, улун, зелений, червоний і білий чай зі старих дерев Юньнані й Тайваню. Доставка по Україні.',
  applicationName: BRAND_NAME,
  keywords: ['чай', 'пуер', 'улун', 'зелений чай', 'білий чай', 'листовий чай', 'купити чай Україна'],
  authors: [{ name: BRAND_NAME }],
  /*
    No `alternates.canonical` here. Metadata is inherited, so a canonical set in
    the root layout becomes the canonical of every page that forgets its own —
    each of them would tell Google it is a duplicate of the home page. The home
    page declares its own in app/page.tsx; every other indexable page does too.
  */
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    siteName: BRAND_NAME,
    url: SITE,
    title: `${BRAND_NAME} — колекційний листовий чай прямих поставок`,
    description:
      'Пуер, улун, зелений, червоний і білий чай зі старих дерев. Невеликі партії, чесне походження. Доставка по Україні.',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND_NAME} — колекційний листовий чай`,
    description: 'Колекційний листовий чай прямих поставок. Доставка по Україні.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fdfcf9',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={geist.variable}>
      <body className="font-sans antialiased">
        {/*
          The skip link, first in the DOM so it is the first thing Tab reaches
          (NV14). Off-screen until focused, then a real control at the top-left.
          Every page gives its content a `<main id="main">`; four of them had no
          `main` landmark at all until the axe scan said so.
        */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-control focus:bg-primary focus:px-5 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
        >
          Перейти до вмісту
        </a>
        <GoogleTagManagerNoScript />
        <GoogleTagManager />
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
        <OrganizationJsonLd siteUrl={SITE} />
        <WebSiteJsonLd siteUrl={SITE} />
        <CartProvider>
          {/*
            The shell pins the footer to the bottom of a short page (an empty
            cart, an article stub) instead of leaving a band of paper under it.

            `[&>*]:w-full` is load-bearing, not tidiness. An auto cross-axis
            margin on a flex item turns off `align-items: stretch`, so a direct
            child written as `mx-auto max-w-6xl …` — which is the container
            recipe — sizes itself to its content instead of to the column. The
            old `.app-shell > *` rule defended against exactly this and was lost
            with the Pencil export: the home page's Журнал section promptly came
            out 1136px wide inside a 375px viewport and took the whole page into
            horizontal scroll. Declaring the width here means a section can keep
            using `mx-auto` safely.
          */}
          <div className="flex min-h-dvh flex-col [&>*]:w-full [&>footer]:mt-auto">{children}</div>
        </CartProvider>
        <CookieConsent />
        <Toaster />
      </body>
    </html>
  );
}
