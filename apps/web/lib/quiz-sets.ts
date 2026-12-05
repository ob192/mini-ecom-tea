import { getProduct } from './products';

/*
  The sets the quiz (lib/tea-quiz.ts) can recommend, as the plain data the
  client component needs: name, price, poster. Built on the server, so the
  catalogue JSON does not ship to the browser for the quiz.
*/
export interface QuizSet {
  slug: string;
  name: string;
  price: number;
  image?: string;
}

export const QUIZ_SLUGS = ['set/start-mini-7', 'set/energy', 'set/focus', 'set/calm', 'set/day-and-night'];

export function quizSets(): Record<string, QuizSet> {
  const sets: Record<string, QuizSet> = {};
  for (const slug of QUIZ_SLUGS) {
    const p = getProduct(slug);
    if (p?.inStock && p.price != null) sets[slug] = { slug, name: p.title, price: p.price, image: p.image };
  }
  return sets;
}
