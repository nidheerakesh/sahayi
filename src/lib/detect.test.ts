import { afterEach, describe, expect, it, vi } from 'vitest';
import { brandOf, detectModel, uaModel } from './detect';

describe('phone brand from model code', () => {
  it.each([
    ['SM-A515F', 'samsung'],
    ['SM-M146B', 'samsung'],
    ['Redmi Note 8', 'xiaomi'],
    ['M2101K6G', 'xiaomi'],
    ['2201117TI', 'xiaomi'],
    ['23021RAAEG', 'xiaomi'],
    ['POCO X3 Pro', 'xiaomi'],
    ['V2027', 'vivo'],
    ['vivo 1906', 'vivo'],
    ['I2017', 'vivo'],
    ['CPH2239', 'oppo'],
    ['RMX3085', 'oppo'],
    ['IN2013', 'oppo'],
    ['LE2111', 'oppo'],
    ['Pixel 7', ''],
    ['moto g(60)', ''],
    ['', ''],
  ])('%s is %s', (m, b) => {
    expect(brandOf(m)).toBe(b);
  });
});

describe('model from the user agent', () => {
  it('reads the model from an older user agent', () => {
    expect(uaModel('Mozilla/5.0 (Linux; Android 10; SM-A505F Build/QP1A.190711.020) AppleWebKit/537.36')).toBe('SM-A505F');
    expect(uaModel('Mozilla/5.0 (Linux; Android 11; RMX3085) AppleWebKit/537.36')).toBe('RMX3085');
  });

  it('ignores the reduced user agent and desktops', () => {
    expect(uaModel('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36')).toBe('');
    expect(uaModel('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36')).toBe('');
  });
});

describe('detectModel', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses client hints when Chrome offers them', async () => {
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (Linux; Android 10; K)',
      userAgentData: { getHighEntropyValues: async () => ({ model: 'SM-A515F' }) },
    });
    expect(await detectModel()).toBe('SM-A515F');
  });

  it('falls back to the user agent', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Linux; Android 9; CPH1911) AppleWebKit' });
    expect(await detectModel()).toBe('CPH1911');
  });

  it('falls back when client hints fail', async () => {
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (Linux; Android 10; K)',
      userAgentData: { getHighEntropyValues: async () => Promise.reject(new Error('no')) },
    });
    expect(await detectModel()).toBe('');
  });
});
