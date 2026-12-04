import { describe, expect, it } from 'vitest';
import { pick } from './vary';
import type { Step } from '../types/content';

const t = (en: string) => ({ ml: en, en });

const s: Step = {
  text: t('Open "Settings".'),
  image: 'a.svg',
  mark: { x: 1, y: 2, kind: 'circle' },
  vary: [
    { brand: ['samsung'], nav: 'gestures', text: t('Samsung gestures') },
    { brand: ['samsung'], text: t('Samsung'), image: 's.svg' },
    { nav: 'gestures', text: t('Swipe up') },
  ],
};

describe('pick', () => {
  it('keeps the plain step when nothing is set', () => {
    expect(pick(s, { brand: '', nav: '' }).text.en).toBe('Open "Settings".');
  });

  it('keeps the plain step for other brands', () => {
    expect(pick(s, { brand: 'other', nav: 'buttons' }).text.en).toBe('Open "Settings".');
  });

  it('takes the first match', () => {
    expect(pick(s, { brand: 'samsung', nav: 'gestures' }).text.en).toBe('Samsung gestures');
    expect(pick(s, { brand: 'samsung', nav: 'buttons' }).text.en).toBe('Samsung');
    expect(pick(s, { brand: 'vivo', nav: 'gestures' }).text.en).toBe('Swipe up');
  });

  it('keeps step fields the variant does not set', () => {
    expect(pick(s, { brand: 'vivo', nav: 'gestures' }).image).toBe('a.svg');
    expect(pick(s, { brand: 'samsung', nav: 'buttons' }).image).toBe('s.svg');
    expect(pick(s, { brand: 'vivo', nav: 'gestures' }).mark?.x).toBe(1);
  });

  it('drops the old mark when the variant has its own picture', () => {
    expect(pick(s, { brand: 'samsung', nav: 'buttons' }).mark).toBeUndefined();
  });
});
