import type { Settings } from '../store';
import type { Brand, DrillStep, Nav, Step } from '../types/content';

type Pref = Pick<Settings, 'brand' | 'nav'>;

const fits = (x: { brand?: Brand[]; nav?: Nav }, st: Pref): boolean =>
  (!x.brand || (st.brand !== '' && st.brand !== 'other' && x.brand.includes(st.brand))) && (!x.nav || x.nav === st.nav);

export const hintOf = (s: DrillStep, st: Pref): DrillStep['hint'] => (s.vary ?? []).find((x) => fits(x, st))?.hint ?? s.hint;

export const pick = (s: Step, st: Pref): Step => {
  const v = (s.vary ?? []).find((x) => fits(x, st));
  if (!v) return s;
  return {
    ...s,
    text: v.text,
    image: v.image ?? s.image,
    mark: v.image ? v.mark : (v.mark ?? s.mark),
    why: v.why ?? s.why,
  };
};
