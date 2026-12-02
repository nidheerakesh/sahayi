import type { ComponentType } from 'react';
import type { SimScreen } from '../targets';
import Home from './Home';

export const apps: Partial<Record<SimScreen, ComponentType>> = {
  home: Home,
};
