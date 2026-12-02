import type { LessonProgress } from '../store/progress';

export const intervals = [1, 3, 7, 21];

const day = 86400000;

export const nextDue = (lp: LessonProgress): number | undefined => {
  const k = lp.reviews.length;
  if (!lp.done || lp.doneAt === undefined || k >= intervals.length) return undefined;
  return lp.doneAt + intervals[k] * day;
};

export const dueReviews = (lessons: Record<string, LessonProgress>, now: number): string[] => {
  const due: [string, number][] = [];
  for (const id of Object.keys(lessons)) {
    const d = nextDue(lessons[id]);
    if (d !== undefined && d <= now) due.push([id, d]);
  }
  return due.sort((a, b) => a[1] - b[1]).map((x) => x[0]);
};

export const markReviewed = (lp: LessonProgress, now: number): LessonProgress => ({
  ...lp,
  reviews: [...lp.reviews, now],
});
