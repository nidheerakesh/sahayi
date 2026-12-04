import { describe, expect, it } from 'vitest';
import { isDone, needsHelp, startRun, tap } from './model';
import { isTarget, screenOf } from './targets';

const hint = { ml: 'x', en: 'x' };
const steps = [
  { target: 'app-settings', hint },
  { target: 'toggle-wifi', hint },
];

describe('drill run state', () => {
  it('advances only on the current target', () => {
    const r = tap(startRun, 'app-settings', steps);
    expect(r).toEqual({ i: 1, wrong: 0 });
    expect(tap(r, 'app-settings', steps)).toEqual({ i: 1, wrong: 1 });
  });

  it('counts wrong taps and asks for help after two', () => {
    const r1 = tap(startRun, 'app-phone', steps);
    expect(r1.i).toBe(0);
    expect(needsHelp(r1)).toBe(false);
    const r2 = tap(r1, 'app-contacts', steps);
    expect(needsHelp(r2)).toBe(true);
  });

  it('resets the wrong count after a right tap', () => {
    const r = tap(tap(startRun, 'x', steps), 'app-settings', steps);
    expect(r).toEqual({ i: 1, wrong: 0 });
  });

  it('is done after the last target and stays done', () => {
    const r = tap(tap(startRun, 'app-settings', steps), 'toggle-wifi', steps);
    expect(isDone(r, steps.length)).toBe(true);
    expect(tap(r, 'toggle-wifi', steps)).toBe(r);
  });
});

describe('sim targets', () => {
  it('knows its ids and their screens', () => {
    expect(isTarget('toggle-wifi')).toBe(true);
    expect(isTarget('toString')).toBe(false);
    expect(screenOf('toggle-wifi')).toBe('settings');
  });
});
