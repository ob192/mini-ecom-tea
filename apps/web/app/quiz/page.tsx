import type { Metadata } from 'next';
import Image from 'next/image';

import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TeaQuiz } from '@/components/TeaQuiz';
import { CellGrid, Cell } from '@/components/ui/cell-grid';
import { categoryHref } from '@/lib/products';
import { quizSets } from '@/lib/quiz-sets';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Який чай вам підійде? Підбір за 3 питання',
  description:
    'Дайте відповідь на три питання — і ми підберемо набір листового чаю: для бадьорості, фокусу, спокою чи першого знайомства.',
  alternates: { canonical: '/quiz' },
};

/*
  /quiz — the tea quiz on a page of its own (owner, 2026-12-05): it outgrew the
  home hero, which now only asks the question and links here. Three cells of
  the hairline grid in reading order (intro, quiz, photo); from `lg` the intro
  and the photo stack on the left and the quiz takes the whole right column. On
  a phone the short intro sits above the quiz, so the first question is on the
  first screen, and the photo goes below.
*/
export default function QuizPage() {
  return (
    <>
      <Header back backHref="/" />
      <main id="main" className="flex-1 [&>*]:w-full">
        <section className="mx-auto w-full max-w-6xl px-4 pt-4 pb-14 sm:px-6 lg:px-8 lg:pt-8">
          {/* Intro, quiz, photo in reading order; from `lg` the quiz takes the whole right column. */}
          <CellGrid className="lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
            <Cell className="flex flex-col gap-3 p-6 sm:p-10 lg:p-12">
              <h1 className="text-2xl font-semibold text-balance sm:text-4xl">Який чай вам підійде?</h1>
              <p className="max-w-prose text-base text-muted-foreground text-pretty">
                Три питання — про досвід, час і смак. У відповідь ви отримаєте набір листового чаю з
                Юньнані й Тайваню, зібраний саме під це.
              </p>
            </Cell>
            <Cell className="flex flex-col p-6 sm:p-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-160 lg:p-12">
              <TeaQuiz sets={quizSets()} catalogHref={categoryHref('all')} />
            </Cell>
            <Cell className="relative aspect-video overflow-hidden lg:aspect-auto">
              <Image
                src="/video/hero-poster.jpg"
                alt="Сім піал із настоями чаю від світлого зеленого до темного пуеру на чайній дошці"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </Cell>
          </CellGrid>
        </section>
      </main>
      <Footer />
    </>
  );
}
