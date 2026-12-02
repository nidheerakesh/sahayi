import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createSettingsSlice, defaultSettings } from './settings';
import type { Settings, SettingsSlice } from './settings';
import { createProgressSlice, defaultProgress } from './progress';
import type { Progress, ProgressSlice } from './progress';

export * from './settings';
export * from './progress';

export const storeKey = 'sahayi';
export const storeVersion = 1;

export type Store = SettingsSlice & ProgressSlice;

type Data = { settings: Settings; progress: Progress };

export const migrate = (persisted: unknown, version: number): Data => {
  const p = (persisted ?? {}) as Partial<Data>;
  let s: Data = {
    settings: { ...defaultSettings, ...p.settings },
    progress: { ...defaultProgress, ...p.progress },
  };
  if (version < 1) s = { ...s, progress: { ...s.progress, badges: s.progress.badges ?? [] } };
  return s;
};

export const useStore = create<Store>()(
  persist(
    (...a) => ({
      ...createSettingsSlice(...a),
      ...createProgressSlice(...a),
    }),
    {
      name: storeKey,
      version: storeVersion,
      migrate: (persisted, version) => migrate(persisted, version) as unknown as Store,
      partialize: (s) => ({ settings: s.settings, progress: s.progress }) as unknown as Store,
    },
  ),
);

export const useSettings = () => useStore((s) => s.settings);
export const useProgress = () => useStore((s) => s.progress);
