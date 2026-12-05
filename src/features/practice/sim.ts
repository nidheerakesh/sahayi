import { createContext, useContext } from 'react';
import type { Skin } from './skin';
import type { SimScreen } from './targets';

export type Contact = { id: string; nameKey: string; number: string };

export type SimState = {
  wifi: boolean;
  bluetooth: boolean;
  airplane: boolean;
  torch: boolean;
  contacts: Contact[];
  thread: string;
};

export const initSim: SimState = {
  wifi: false,
  bluetooth: false,
  airplane: false,
  torch: false,
  contacts: [{ id: 'ravi', nameKey: 'practice.name.ravi', number: '98470 12345' }],
  thread: 'practice.name.amma',
};

export type Sim = {
  screen: SimScreen;
  go: (s: SimScreen) => void;
  back: () => void;
  home: () => void;
  hl: string | null;
  st: SimState;
  setSt: (p: Partial<SimState>) => void;
  skin: Skin;
};

export const SimContext = createContext<Sim | null>(null);

export const useSim = (): Sim => {
  const s = useContext(SimContext);
  if (!s) throw new Error('practice mock UI used outside the fake phone');
  return s;
};
