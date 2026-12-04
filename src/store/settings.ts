import type { StateCreator } from 'zustand';
import type { Brand, Nav } from '../types/content';

export type Scale = 1 | 1.25 | 1.5 | 1.75 | 2;

export type Settings = {
  lang: 'ml' | 'en' | 'both';
  scale: Scale;
  contrast: boolean;
  address: string;
  name: string;
  familyPhone: string;
  sync: boolean;
  brand: Brand | 'other' | '';
  nav: Nav | '';
};

export const defaultSettings: Settings = {
  lang: 'ml',
  scale: 1,
  contrast: false,
  address: '',
  name: '',
  familyPhone: '',
  sync: false,
  brand: '',
  nav: '',
};

export type SettingsSlice = {
  settings: Settings;
  setSettings: (p: Partial<Settings>) => void;
};

export const createSettingsSlice: StateCreator<SettingsSlice, [], [], SettingsSlice> = (set) => ({
  settings: defaultSettings,
  setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
});
