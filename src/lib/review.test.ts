import { describe, expect, it } from 'vitest';
import { dueReviews, intervals, markReviewed, nextDue } from './review';
import type { LessonProgress } from '../store/progress';

const day = 86400000;
const t0 = 1000 * day;

const mk = (o: Partial<LessonProgress> = {}): LessonProgress => ({
  opened: 1,
  done: true,
  stars: 1,
  step: 0,
  doneAt: t0,
  reviews: [],
  ...o,
});

describe('intervals', () => {
  it('are 1, 3, 7, 21 days', () => {
    expect(intervals).toEqual([1, 3, 7, 21]);
  });
});

describe('nextDue', () => {
  it('is day 1 after completion when no reviews yet', () => {
    expect(nextDue(mk())).toBe(t0 + day);
  });

  it('is day 3 after one review', () => {
    expect(nextDue(mk({ reviews: [t0 + day] }))).toBe(t0 + 3 * day);
  });

  it('is undefined after four reviews', () => {
    expect(nextDue(mk({ reviews: [1, 2, 3, 4] }))).toBeUndefined();
  });

  it('is undefined for lessons not done or without doneAt', () => {
    expect(nextDue(mk({ done: false }))).toBeUndefined();
    expect(nextDue(mk({ doneAt: undefined }))).toBeUndefined();
  });
});

describe('dueReviews', () => {
  it('is empty before day 1 and includes the lesson on day 1', () => {
    const l = { a: mk() };
    expect(dueReviews(l, t0 + day - 1)).toEqual([]);
    expect(dueReviews(l, t0 + day)).toEqual(['a']);
  });

  it('orders due lessons by most overdue first', () => {
    const l = { a: mk({ doneAt: t0 }), b: mk({ doneAt: t0 - 5 * day }), c: mk({ doneAt: t0 - 1 * day }) };
    expect(dueReviews(l, t0 + 10 * day)).toEqual(['b', 'c', 'a']);
  });

  it('ignores not-done lessons, lessons without doneAt and fully reviewed lessons', () => {
    const l = {
      a: mk({ done: false }),
      b: mk({ doneAt: undefined }),
      c: mk({ reviews: [1, 2, 3, 4] }),
      d: mk(),
    };
    expect(dueReviews(l, t0 + 100 * day)).toEqual(['d']);
  });
});

describe('markReviewed', () => {
  it('appends now to reviews without mutating the input', () => {
    const lp = mk();
    const r = markReviewed(lp, t0 + day);
    expect(r.reviews).toEqual([t0 + day]);
    expect(lp.reviews).toEqual([]);
    expect(r).not.toBe(lp);
  });

  it('moves the next due date to day 3 after one review', () => {
    const r = markReviewed(mk(), t0 + day);
    expect(nextDue(r)).toBe(t0 + 3 * day);
  });
});
