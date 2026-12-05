import Image from 'next/image';
import Link from 'next/link';
import { Truck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { CellGrid, Cell } from '@/components/ui/cell-grid';
import { getProduct } from '@/lib/products';
import { uah } from '@/lib/format';
import { FREE_DELIVERY_THRESHOLD } from '@/lib/shipping';
import { HeroVideo } from './HeroVideo';

/*
  Hero — the home page's first screen, leading with the starter set.

  «Лінійка» (the owner's choice from /playground/strict-grid on 2026-12-05):
  two cells of the hairline grid, the film and the offer. The H1 names the shop
  rather than the set — the title and the H1 now say the same thing (the SEO
  pass flagged the mismatch) — and the set is the offer right under it.

  On a phone the film is a short strip above the offer, so the price and the
  action are both on the first screen — the whole point, given the site took no
  mobile orders at all over the 90 days to 2026-09-07.

  The still is the video's own first frame, with the looping clip
  (components/HeroVideo.tsx) fading in over it once it plays. Two reasons for
  that order rather than a bare <video>: the LCP element stays an image that
  next/image serves as AVIF/WebP at the right size, and every visitor who does
  not get the video — reduced motion, Save-Data, a 2g connection, refused
  autoplay — still sees a finished hero rather than a hole. Because the still is
  frame 0, the fade has nothing to cut between. Do not replace the poster with a
  different photograph.

  `public/banner.jpg` is deliberately NOT used — it is a promo graphic with its
  own baked-in headline, which would collide with this one, cannot be
  translated, cannot be read by a screen reader and cannot be the LCP element at
  a sensible size.

  Override the still with NEXT_PUBLIC_HERO_IMAGE=/your-photo.jpg — but if you
  point it away from the video, the fade becomes a visible jump.
*/
const DEFAULT_HERO = '/video/hero-poster.jpg';
const HERO_IMAGE = process.env.NEXT_PUBLIC_HERO_IMAGE || DEFAULT_HERO;
/*
  Describes the default still: seven cups of the set's teas, light to dark,
  beside their seven packets on a tea tray. An override photo gets a neutral
  description instead, since this file cannot know what it shows.
*/
const HERO_ALT =
  HERO_IMAGE === DEFAULT_HERO
    ? 'Сім піал із настоями чаю від світлого зеленого до темного пуеру поруч із сімома пакетами набору «Старт МІНІ» на чайній дошці'
    : 'Набір «Старт МІНІ»';

const STARTER_SLUG = 'set/start-mini-7';

export function Hero() {
  const starter = getProduct(STARTER_SLUG);
  const price = starter?.price ?? 570;
  const href = starter ? `/product/${starter.slug}` : '/catalog';
  const shipsFree = price >= FREE_DELIVERY_THRESHOLD;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
      <CellGrid className="lg:grid-cols-12">
        {/* On phones a strip of film first, then the offer; side by side from `lg`. */}
        <Cell className="relative aspect-2/1 overflow-hidden sm:aspect-video lg:order-2 lg:col-span-7 lg:aspect-auto lg:min-h-120">
          <Image src={HERO_IMAGE} alt={HERO_ALT} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
          <HeroVideo />
        </Cell>

        <Cell className="flex flex-col gap-4 p-5 sm:p-8 lg:col-span-5">
          <h1 className="text-2xl font-semibold text-balance sm:text-4xl">
            Листовий чай із сіл Юньнані й Тайваню
          </h1>

          <p className="max-w-prose text-base text-muted-foreground text-pretty">
            Почніть із набору «Старт МІНІ»: сім сортів по 10 г, з кожного дві повні церемонії.
          </p>

          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-4">
            <span className="text-2xl font-semibold tabular-nums sm:text-3xl">{uah(price)}</span>
            <Button asChild size="lg">
              <Link href={href}>Замовити набір</Link>
            </Button>
            {shipsFree ? (
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Truck className="size-4" />
                Доставка безкоштовна
              </span>
            ) : null}
          </div>
        </Cell>
      </CellGrid>
    </section>
  );
}
