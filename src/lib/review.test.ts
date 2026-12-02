import { describe, expect, it } from 'vitest';
import { intervals, nextDue } from './review';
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
