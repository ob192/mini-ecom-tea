import { describe, expect, it } from 'vitest';

import { getProduct } from '@/lib/products';
import { QUESTIONS, recommend, type QuizAnswers } from '@/lib/tea-quiz';

/** Every combination of answers the quiz can be given. */
function* allAnswers(): Generator<QuizAnswers> {
  const [e, m, t] = QUESTIONS;
  for (const experience of e.options) for (const moment of m.options) for (const taste of t.options)
    yield { experience: experience.value, moment: moment.value, taste: taste.value };
}

describe('the home hero quiz', () => {
  it('every combination of answers ends on a real set that is in stock', () => {
    for (const answers of allAnswers()) {
      const { slug, reason } = recommend(answers);
      const p = getProduct(slug);
      expect(p, `${JSON.stringify(answers)} → ${slug}`).toBeDefined();
      expect(p!.category).toBe('set');
      expect(p!.inStock).toBe(true);
      expect(reason.length).toBeGreaterThan(0);
    }
  });

  it('a newcomer always gets the tasting set', () => {
    for (const answers of allAnswers()) {
      if (answers.experience === 'new') expect(recommend(answers).slug).toBe('set/start-mini-7');
    }
  });

  it('every function set can come out of it', () => {
    const reached = new Set([...allAnswers()].map((a) => recommend(a).slug));
    for (const slug of ['set/start-mini-7', 'set/energy', 'set/focus', 'set/calm', 'set/day-and-night']) {
      expect(reached.has(slug), slug).toBe(true);
    }
  });
});
