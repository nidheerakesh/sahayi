import type { Settings } from '../../store';

export type Skin = 'samsung' | 'xiaomi' | 'vivo' | 'oppo' | 'stock';
export type NavKey = 'back' | 'home' | 'recents';

export const skinOf = (b: Settings['brand']): Skin => (b === '' || b === 'other' ? 'stock' : b);

export const hasDrawer = (s: Skin): boolean => s === 'samsung' || s === 'stock';

export const pullRight = (s: Skin): boolean => s === 'xiaomi';

export const navOrder = (s: Skin): NavKey[] => (s === 'samsung' ? ['recents', 'home', 'back'] : ['back', 'home', 'recents']);
