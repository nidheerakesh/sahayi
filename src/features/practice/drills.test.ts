import { describe, expect, it } from 'vitest';
import { drills } from '../../lib/content';
import { isTarget } from './targets';

describe('practice drill files', () => {
  it('ships turn-on-wifi', () => {
    expect(drills.map((d) => d.id)).toContain('turn-on-wifi');
  });

  it('only targets ids the mock UI has', () => {
    for (const d of drills) {
      for (const s of d.steps) expect(isTarget(s.target), `${d.id}: ${s.target}`).toBe(true);
    }
  });
});
