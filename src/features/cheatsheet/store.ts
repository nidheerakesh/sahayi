import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import defaults from '../../../content/defaults/cheatsheet.json';
import type { T } from '../../types/content';

export type Note = { id: string; title: T; body: T; todoReview?: boolean };
export type Over = { title: T; body: T };

export const cheatKey = 'sahayi-cheat';
export const cheatVersion = 1;
export const defaultNotes = defaults as Note[];

type Data = { over: Record<string, Over>; custom: Note[] };

type Cheat = Data & {
  save: (id: string, title: T, body: T) => void;
  reset: (id: string) => void;
  add: (title: T, body: T) => string;
};

export const useCheat = create<Cheat>()(
  persist(
    (set) => ({
      over: {},
      custom: [],
      save: (id, title, body) =>
        set((s) =>
          s.custom.some((x) => x.id === id)
            ? { custom: s.custom.map((x) => (x.id === id ? { ...x, title, body } : x)) }
            : { over: { ...s.over, [id]: { title, body } } },
        ),
      reset: (id) =>
        set((s) => {
          const o = { ...s.over };
          delete o[id];
          return { over: o };
        }),
      add: (title, body) => {
        const id = `n-${Date.now()}`;
        set((s) => ({ custom: [...s.custom, { id, title, body }] }));
        return id;
      },
    }),
    {
      name: cheatKey,
      version: cheatVersion,
      partialize: (s) => ({ over: s.over, custom: s.custom }) as unknown as Cheat,
    },
  ),
);

export const mergeNotes = (over: Record<string, Over>, custom: Note[]): Note[] => [
  ...defaultNotes.map((d) => (over[d.id] ? { ...d, ...over[d.id] } : d)),
  ...custom,
];

export const isDefault = (id: string): boolean => defaultNotes.some((d) => d.id === id);
