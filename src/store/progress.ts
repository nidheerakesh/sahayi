import type { StateCreator } from 'zustand';

export type LessonProgress = {
  opened: number;
  lastOpened?: number;
  done: boolean;
  stars: number;
  step: number;
  doneAt?: number;
  reviews: number[];
};

export type ChallengeProgress = { done: boolean; confirmed: boolean };

export type Progress = {
  lessons: Record<string, LessonProgress>;
  challenges: Record<string, ChallengeProgress>;
  badges: string[];
};

export const defaultProgress: Progress = { lessons: {}, challenges: {}, badges: [] };

export const emptyLesson = (): LessonProgress => ({ opened: 0, done: false, stars: 0, step: 0, reviews: [] });

export type ProgressSlice = {
  progress: Progress;
  openLesson: (id: string) => void;
  setStep: (id: string, step: number) => void;
  completeLesson: (id: string, stars: number, now?: number) => void;
  addReview: (id: string, now?: number) => void;
  setChallenge: (id: string, p: Partial<ChallengeProgress>) => void;
  addBadge: (id: string) => void;
  resetProgress: () => void;
};

const upd =
  (id: string, f: (l: LessonProgress) => LessonProgress) =>
  (s: { progress: Progress }) => ({
    progress: {
      ...s.progress,
      lessons: { ...s.progress.lessons, [id]: f(s.progress.lessons[id] ?? emptyLesson()) },
    },
  });

export const createProgressSlice: StateCreator<ProgressSlice, [], [], ProgressSlice> = (set) => ({
  progress: defaultProgress,
  openLesson: (id) => set(upd(id, (l) => ({ ...l, opened: l.opened + 1, lastOpened: Date.now() }))),
  setStep: (id, step) => set(upd(id, (l) => ({ ...l, step }))),
  completeLesson: (id, stars, now = Date.now()) =>
    set(upd(id, (l) => ({ ...l, done: true, stars: Math.max(l.stars, stars), step: 0, doneAt: l.doneAt ?? now }))),
  addReview: (id, now = Date.now()) => set(upd(id, (l) => ({ ...l, reviews: [...l.reviews, now] }))),
  setChallenge: (id, p) =>
    set((s) => ({
      progress: {
        ...s.progress,
        challenges: {
          ...s.progress.challenges,
          [id]: { ...(s.progress.challenges[id] ?? { done: false, confirmed: false }), ...p },
        },
      },
    })),
  addBadge: (id) =>
    set((s) =>
      s.progress.badges.includes(id)
        ? s
        : { progress: { ...s.progress, badges: [...s.progress.badges, id] } },
    ),
  resetProgress: () => set({ progress: defaultProgress }),
});
