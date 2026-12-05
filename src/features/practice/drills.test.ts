import { describe, expect, it } from 'vitest';
import { drills } from '../../lib/content';
import { isTarget, screenOf } from './targets';
import type { SimScreen } from './targets';

const opens: Record<string, SimScreen> = {
  'app-phone': 'phone',
  'app-contacts': 'contacts',
  'app-messages': 'messages',
  'app-chat': 'chat',
  'app-camera': 'camera',
  'app-settings': 'settings',
  'app-pay': 'pay',
  'contact-add': 'contact-form',
  'thread-amma': 'chat',
  'thread-ravi': 'chat',
  'pay-contact': 'pay-confirm',
  'more-apps': 'apps',
  'status-pull': 'quick',
  'app-clock': 'clock',
  'app-calculator': 'calculator',
  'app-gallery': 'gallery',
};

const walk = (start: SimScreen, ids: string[]): string | null => {
  let st: SimScreen[] = [start];
  const top = () => st[st.length - 1];
  let name = false;
  let num = false;
  for (const id of ids) {
    if (!isTarget(id)) return `unknown target ${id}`;
    const nav = id === 'nav-back' || id === 'nav-home' || id === 'status-pull';
    if (!nav && screenOf(id) !== top()) return `${id} is not on screen ${top()}`;
    if (id.startsWith('preset-name')) name = true;
    if (id.startsWith('preset-number')) num = true;
    if (id === 'nav-home') st = ['home'];
    else if (id === 'nav-back' || id === 'contact-cancel' || id === 'pay-cancel') st = st.length > 1 ? st.slice(0, -1) : ['home'];
    else if (id === 'contact-save') {
      if (!name || !num) return 'contact-save is disabled';
      st = st.slice(0, -1);
    } else if (opens[id]) st = [...st, opens[id]];
  }
  return null;
};

describe('practice drill files', () => {
  it('ships the sample drills and at least 15 more', () => {
    const ids = drills.map((d) => d.id);
    expect(ids).toContain('save-contact');
    expect(ids).toContain('turn-on-wifi');
    expect(ids.length).toBeGreaterThanOrEqual(17);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only targets ids the mock UI has', () => {
    for (const d of drills) {
      for (const s of d.steps) expect(isTarget(s.target), `${d.id}: ${s.target}`).toBe(true);
    }
  });

  it('has 2 to 6 steps and short hints', () => {
    for (const d of drills) {
      expect(d.steps.length, d.id).toBeGreaterThanOrEqual(2);
      expect(d.steps.length, d.id).toBeLessThanOrEqual(6);
      for (const s of d.steps) {
        for (const h of [s.hint, ...(s.vary ?? []).map((v) => v.hint)]) {
          expect(h.ml.length, d.id).toBeLessThanOrEqual(140);
          expect(h.en.length, d.id).toBeLessThanOrEqual(140);
        }
      }
    }
  });

  it('shows every target on screen at its step', () => {
    for (const d of drills) {
      expect(walk(d.app, d.steps.map((s) => s.target)), d.id).toBeNull();
    }
  });
});
