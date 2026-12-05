import Image from 'next/image';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { CellGrid, Cell } from '@/components/ui/cell-grid';
import { TextLink } from '@/components/ui/text-link';
import { categoryHref } from '@/lib/products';
import { HeroVideo } from './HeroVideo';

/*
  Hero — the home page's first screen asks «Який чай вам підійде?» (the owner's
  call, 2026-12-05) and sends the answer to /quiz, the three-question quiz on a
  page of its own (app/quiz/page.tsx), plus the catalogue for anyone who already
  knows. That question replaced the «З чого почнете?» fork that used to sit
  under the hero, which asked the same thing twice.

  «Лінійка»: two cells of the hairline grid, the film and the question. The
  shop's own line («Листовий чай із сіл Юньнані й Тайваню») stays as the lead
  under the H1, so the first screen still says what the shop sells.

  On a phone the film is a short strip above the question, so the question and
  the button are on the first screen — the whole point, given the site took
  no mobile orders at all over the 90 days to 2026-09-07.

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
    ? 'Сім піал із настоями чаю від світлого зеленого до темного пуеру поруч із сімома пакетами набору «Перше знайомство» на чайній дошці'
    : 'Набір «Перше знайомство»';

export function Hero() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
      <CellGrid className="lg:grid-cols-12">
        {/* On phones a strip of film first, then the question; side by side from `lg`. */}
        <Cell className="relative aspect-2/1 overflow-hidden sm:aspect-video lg:order-2 lg:col-span-7 lg:aspect-auto lg:min-h-120">
          <Image src={HERO_IMAGE} alt={HERO_ALT} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
          <HeroVideo />
        </Cell>

        <Cell className="flex flex-col gap-4 p-6 sm:p-10 lg:col-span-5">
          <h1 className="text-3xl font-semibold text-balance sm:text-4xl">Який чай вам підійде?</h1>
          <p className="max-w-prose text-base text-muted-foreground text-pretty">
            Листовий чай із сіл Юньнані й Тайваню. Дайте відповідь на три питання — і ми підберемо набір: для
            бадьорості, фокусу, спокою чи першого знайомства.
          </p>
          <div className="mt-auto flex flex-col gap-3 border-t border-border pt-5">
            <Button asChild size="lg" className="w-full sm:w-auto sm:self-start">
              <Link href="/quiz">Підібрати чай</Link>
            </Button>
            <p className="text-sm text-muted-foreground">3 питання, менше хвилини</p>
            <TextLink href={categoryHref('all')} className="self-start">
              Я знаю, що люблю: увесь каталог
            </TextLink>
          </div>
        </Cell>
      </CellGrid>
    </section>
  );
}
