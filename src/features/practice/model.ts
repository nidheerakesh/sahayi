import type { Drill, DrillApp } from '../../types/content';

export type Run = { i: number; wrong: number };

export const startRun: Run = { i: 0, wrong: 0 };

export const tap = (r: Run, id: string, steps: Drill['steps']): Run => {
  if (r.i >= steps.length) return r;
  if (steps[r.i].target === id) return { i: r.i + 1, wrong: 0 };
  return { i: r.i, wrong: r.wrong + 1 };
};

export const isDone = (r: Run, n: number): boolean => r.i >= n;

export const needsHelp = (r: Run): boolean => r.wrong >= 2;

export const appIcon: Record<DrillApp, string> = {
  home: 'apps',
  phone: 'call',
  contacts: 'contacts',
  messages: 'sms',
  chat: 'chat',
  camera: 'photo_camera',
  settings: 'settings',
  pay: 'payments',
};
