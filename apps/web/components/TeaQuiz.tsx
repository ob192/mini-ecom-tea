'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, RotateCcw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { CellGrid, cellActionClass } from '@/components/ui/cell-grid';
import { TextLink } from '@/components/ui/text-link';
import { uah } from '@/lib/format';
import { trackQuizAnswer, trackQuizResult } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { QUESTIONS, recommend, type QuizAnswers } from '@/lib/tea-quiz';
import type { QuizSet } from '@/lib/quiz-sets';

/*
  The quiz on /quiz (app/quiz/page.tsx): one question at a time, each answer a tile of the hairline
  grid (icon, label, one line of hint) that advances on its own — no «Далі» to
  find. An amber bar of three segments says how far along you are. The result
  is a small card: the set's poster beside its name and the one-line reason,
  then the price and the action. Scoring is lib/tea-quiz.ts; this only renders.

  The sets arrive from the page as plain data (lib/quiz-sets.ts), so the
  catalogue JSON does not ship to the browser for this.

  Focus moves to each new step's heading, so a keyboard or screen-reader user
  hears the next question instead of being left on a button that is gone. Going
  back keeps the earlier answer marked (`aria-pressed`).
*/
export function TeaQuiz({ sets, catalogHref }: { sets: Record<string, QuizSet>; catalogHref: string }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const heading = useRef<HTMLHeadingElement>(null!);
  const touched = useRef(false);

  useEffect(() => {
    if (touched.current) heading.current?.focus({ preventScroll: true });
  }, [step]);

  const done = step >= QUESTIONS.length;
  const result = done ? recommend(answers as QuizAnswers) : null;
  const set = result ? sets[result.slug] : undefined;

  useEffect(() => {
    if (result) trackQuizResult(result.slug, Object.values(answers).join(','));
    // Once per finished quiz.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  function go(to: number) {
    touched.current = true;
    setStep(to);
  }

  function answer(key: keyof QuizAnswers, value: string) {
    trackQuizAnswer(key, value);
    setAnswers((a) => ({ ...a, [key]: value }));
    go(step + 1);
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Progress step={step} />

      {done && result && set ? (
        <div className="flex flex-1 flex-col gap-4" aria-live="polite">
          <div className="flex items-start gap-4">
            {set.image ? (
              <div className="relative aspect-square w-28 shrink-0 border border-border sm:w-36">
                <Image src={set.image} alt="" fill sizes="144px" className="object-cover" />
              </div>
            ) : null}
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-sm text-muted-foreground">Вам підійде</p>
              <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold text-balance outline-none sm:text-2xl">
                {set.name}
              </h2>
            </div>
          </div>
          <p className="max-w-prose text-base text-muted-foreground text-pretty">{result.reason}</p>
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-4">
            <span className="text-2xl font-semibold tabular-nums sm:text-3xl">{uah(set.price)}</span>
            <Button asChild size="lg" className="grow sm:grow-0">
              <Link href={`/product/${set.slug}`}>Дивитися набір</Link>
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-x-5">
            <Button variant="ghost" size="sm" className="-ml-3" onClick={() => { setAnswers({}); go(0); }}>
              <RotateCcw />
              Пройти ще раз
            </Button>
            <TextLink href={catalogHref}>Увесь каталог</TextLink>
          </div>
        </div>
      ) : (
        <Question step={Math.min(step, QUESTIONS.length - 1)} answers={answers} heading={heading} onAnswer={answer} />
      )}

      {!done ? (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-5">
          {step > 0 ? (
            <Button variant="ghost" size="sm" className="-ml-3" onClick={() => go(step - 1)}>
              <ChevronLeft />
              Назад
            </Button>
          ) : (
            <span />
          )}
          <TextLink href={catalogHref}>Я знаю, що люблю: увесь каталог</TextLink>
        </div>
      ) : null}
    </div>
  );
}

function Progress({ step }: { step: number }) {
  const total = QUESTIONS.length;
  const shown = Math.min(step + 1, total);
  return (
    <div className="flex items-center gap-3">
      <div
        className="grid flex-1 grid-cols-3 gap-1"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={shown}
        aria-label="Прогрес"
      >
        {QUESTIONS.map((q, i) => (
          <span key={q.key} className={cn('h-1', i < step || (i === step && step < total) ? 'bg-primary' : 'bg-border')} />
        ))}
      </div>
      <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
        {step >= total ? 'Готово' : `${shown} з ${total}`}
      </span>
    </div>
  );
}

function Question({
  step,
  answers,
  heading,
  onAnswer,
}: {
  step: number;
  answers: Partial<QuizAnswers>;
  heading: React.RefObject<HTMLHeadingElement>;
  onAnswer: (key: keyof QuizAnswers, value: string) => void;
}) {
  const q = QUESTIONS[step];
  const chosen = answers[q.key];
  return (
    <div className="flex flex-col gap-4">
      <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold text-balance outline-none sm:text-xl lg:text-2xl">
        {q.question}
      </h2>
      {/* Two tiles a row; an odd last tile takes the whole row rather than leaving a gap. */}
      <CellGrid className="grid-cols-2">
        {q.options.map(({ value, label, hint, icon: Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={chosen === value}
            onClick={() => onAnswer(q.key, value)}
            className={cn(
              cellActionClass,
              'flex min-h-28 flex-col items-start gap-3 p-4 text-left last:odd:col-span-2 sm:p-5 lg:min-h-40 lg:justify-between lg:p-6',
              chosen === value && 'bg-primary-subtle',
            )}
          >
            <Icon className="size-6 text-muted-foreground" />
            <span className="flex flex-col">
              <span className="text-base font-semibold lg:text-lg">{label}</span>
              {hint ? <span className="text-sm text-muted-foreground text-pretty">{hint}</span> : null}
            </span>
          </button>
        ))}
      </CellGrid>
    </div>
  );
}
