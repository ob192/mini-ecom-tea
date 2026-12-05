/*
  «Який чай вам підійде?» — the three-question quiz on /quiz (owner's call,
  2026-12-05, after the competitor's sets by function). Pure data and one pure
  function, so the scoring is tested (tests/tea-quiz.test.ts) and the client
  component (components/TeaQuiz.tsx) only renders it.

  Every answer leads to a real set product. The copy follows lib/sets.ts:
  caffeine, roast, strength and time of day, never a medical claim.
*/
import type { LucideIcon } from 'lucide-react';
import { Clock, Cookie, Flame, Flower2, Laptop, Leaf, Moon, Sprout, Sunrise, TreeDeciduous } from 'lucide-react';

export type Experience = 'new' | 'some' | 'regular';
export type Moment = 'morning' | 'work' | 'evening' | 'mixed';
export type Taste = 'strong' | 'light' | 'soft';

export interface QuizAnswers {
  experience: Experience;
  moment: Moment;
  taste: Taste;
}

export interface QuizQuestion<K extends keyof QuizAnswers = keyof QuizAnswers> {
  key: K;
  question: string;
  options: { value: QuizAnswers[K]; label: string; hint?: string; icon: LucideIcon }[];
}

export const QUESTIONS: [QuizQuestion<'experience'>, QuizQuestion<'moment'>, QuizQuestion<'taste'>] = [
  {
    key: 'experience',
    question: 'Ви вже пили листовий чай?',
    options: [
      { value: 'new', label: 'Ще ні', hint: 'Пакетований або взагалі каву', icon: Sprout },
      { value: 'some', label: 'Кілька разів', hint: 'Знаю пару улунів чи пуер', icon: Leaf },
      { value: 'regular', label: 'Так, регулярно', hint: 'Заварюю в гайвані', icon: TreeDeciduous },
    ],
  },
  {
    key: 'moment',
    question: 'Коли ви найчастіше п’єте чай?',
    options: [
      { value: 'morning', label: 'Зранку', hint: 'Замість кави', icon: Sunrise },
      { value: 'work', label: 'За роботою', hint: 'Чи за навчанням', icon: Laptop },
      { value: 'evening', label: 'Увечері', hint: 'Щоб відпочити', icon: Moon },
      { value: 'mixed', label: 'Увесь день', hint: 'По кілька чашок', icon: Clock },
    ],
  },
  {
    key: 'taste',
    question: 'Який смак вам ближчий?',
    options: [
      { value: 'strong', label: 'Міцний і насичений', hint: 'Як чорна кава або гіркий шоколад', icon: Flame },
      { value: 'light', label: 'Свіжий і легкий', hint: 'Квіти, зелень, вершки', icon: Flower2 },
      { value: 'soft', label: 'М’який і солодкуватий', hint: 'Мед, карамель, сухофрукти', icon: Cookie },
    ],
  },
];

export interface QuizResult {
  slug: string;
  /** Why this set: one sentence, shown under its name. */
  reason: string;
}

/*
  Someone who has never had leaf tea gets the seven-tea tasting set whatever
  else they said: picking a direction needs a first taste of each. Everyone else
  is matched on when they drink, with the taste breaking the ties a moment alone
  cannot settle (a morning drinker who likes it light, a working one who likes
  it strong).
*/
export function recommend({ experience, moment, taste }: QuizAnswers): QuizResult {
  if (experience === 'new') {
    return {
      slug: 'set/start-mini-7',
      reason: 'Сім різних чаїв по 10 г — спробуйте кожен і зрозумійте, що ваше.',
    };
  }
  if (moment === 'evening') {
    return { slug: 'set/calm', reason: 'М’які, теплі чаї без терпкості — для вечора й відпочинку.' };
  }
  if (moment === 'mixed') {
    return { slug: 'set/day-and-night', reason: 'По чаю на кожну частину дня: червоний, ГАБА і білий.' };
  }
  if (moment === 'morning') {
    return taste === 'light'
      ? { slug: 'set/focus', reason: 'Світлі, свіжі чаї, що бадьорять м’якше за каву.' }
      : { slug: 'set/energy', reason: 'Найміцніші настої в каталозі — замість ранкової кави.' };
  }
  return taste === 'strong'
    ? { slug: 'set/energy', reason: 'Густі, насичені настої, що тримають у тонусі весь робочий день.' }
    : { slug: 'set/focus', reason: 'Легкі настої, які зручно пити чашка за чашкою за роботою.' };
}
