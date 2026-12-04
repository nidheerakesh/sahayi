import { beforeEach, describe, expect, it } from 'vitest';
import { defaultProgress, defaultSettings, migrate, storeKey, storeVersion, useStore } from './index';

describe('migrate', () => {
  it('fills defaults for empty or old data', () => {
    const r = migrate(undefined, 0);
    expect(r.settings).toEqual(defaultSettings);
    expect(r.progress).toEqual(defaultProgress);
  });

  it('keeps stored values and adds missing keys', () => {
    const r = migrate({ settings: { lang: 'en', scale: 1.5 }, progress: { lessons: {} } }, 0);
    expect(r.settings.lang).toBe('en');
    expect(r.settings.scale).toBe(1.5);
    expect(r.settings.contrast).toBe(false);
    expect(r.progress.badges).toEqual([]);
    expect(r.progress.challenges).toEqual({});
  });

  it('adds empty phone type settings for version 2 data', () => {
    const r = migrate({ settings: { lang: 'en' }, progress: { lessons: {} } }, 2);
    expect(r.settings.brand).toBe('');
    expect(r.settings.nav).toBe('');
  });

  it('turns an old opened timestamp into a count and lastOpened', () => {
    const l = { opened: 1700000000000, done: false, stars: 0, step: 2, reviews: [] };
    const r = migrate({ progress: { lessons: { a: l, b: { ...l, opened: 3 } } } }, 1);
    expect(r.progress.lessons.a.opened).toBe(1);
    expect(r.progress.lessons.a.lastOpened).toBe(1700000000000);
    expect(r.progress.lessons.b.opened).toBe(3);
  });
});

describe('store', () => {
  beforeEach(() => {
    useStore.setState({ settings: defaultSettings, progress: defaultProgress });
  });

  it('uses key sahayi and version 3', () => {
    expect(storeKey).toBe('sahayi');
    expect(storeVersion).toBe(3);
  });

  it('updates settings', () => {
    useStore.getState().setSettings({ lang: 'both', contrast: true });
    expect(useStore.getState().settings.lang).toBe('both');
    expect(useStore.getState().settings.contrast).toBe(true);
  });

  it('tracks lesson progress', () => {
    const s = useStore.getState();
    s.setStep('a', 3);
    s.completeLesson('a', 2, 1000);
    const l = useStore.getState().progress.lessons.a;
    expect(l.done).toBe(true);
    expect(l.stars).toBe(2);
    expect(l.doneAt).toBe(1000);
    expect(l.step).toBe(0);
  });
});
