import type { Lesson } from '../types/content';
import type { Progress } from '../store/progress';

type Done = Progress['lessons'];

export const isLessonDone = (progress: Done, id: string): boolean => progress[id]?.done === true;

export const isLevelComplete = (lessons: Lesson[], progress: Done, lv: number): boolean =>
  lessons.every((l) => l.level !== lv || isLessonDone(progress, l.id));

export const isLevelUnlocked = (lessons: Lesson[], progress: Done, lv: number): boolean => {
  for (let i = 1; i < lv; i++) if (!isLevelComplete(lessons, progress, i)) return false;
  return true;
};

export const isLessonUnlocked = (lessons: Lesson[], progress: Done, lesson: Lesson): boolean =>
  isLevelUnlocked(lessons, progress, lesson.level) &&
  (lesson.requires ?? []).every((id) => isLessonDone(progress, id));

export const nextLesson = (lessons: Lesson[], progress: Done): Lesson | undefined =>
  lessons.find((l) => !isLessonDone(progress, l.id) && isLessonUnlocked(lessons, progress, l));
