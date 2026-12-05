import { describe, expect, it } from 'vitest';
import { hasDrawer, navOrder, pullRight, skinOf } from './skin';

describe('phone skins', () => {
  it('falls back to a plain Android look', () => {
    expect(skinOf('')).toBe('stock');
    expect(skinOf('other')).toBe('stock');
    expect(skinOf('vivo')).toBe('vivo');
  });

  it('uses an app drawer only on Samsung and plain Android', () => {
    expect(['samsung', 'xiaomi', 'vivo', 'oppo', 'stock'].map((s) => hasDrawer(s as never))).toEqual([true, false, false, false, true]);
  });

  it('opens quick settings from the right only on Xiaomi', () => {
    expect(pullRight('xiaomi')).toBe(true);
    expect(pullRight('samsung')).toBe(false);
  });

  it('puts Back on the right on Samsung', () => {
    expect(navOrder('samsung')).toEqual(['recents', 'home', 'back']);
    expect(navOrder('oppo')).toEqual(['back', 'home', 'recents']);
  });
});
