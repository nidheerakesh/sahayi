import type { Settings } from '../store';
import type { Step } from '../types/content';

export const pick = (s: Step, st: Pick<Settings, 'brand' | 'nav'>): Step => {
  const v = (s.vary ?? []).find(
    (x) =>
      (!x.brand || (st.brand !== '' && st.brand !== 'other' && x.brand.includes(st.brand))) &&
      (!x.nav || x.nav === st.nav),
  );
  if (!v) return s;
  return {
    ...s,
    text: v.text,
    image: v.image ?? s.image,
    mark: v.image ? v.mark : (v.mark ?? s.mark),
    why: v.why ?? s.why,
  };
};
