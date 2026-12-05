import type { Brand } from '../types/content';

const rules: [Brand, RegExp][] = [
  ['samsung', /^(sm-|sc-|scv|sgh-|galaxy)/i],
  ['xiaomi', /^(redmi|poco|xiaomi|mi\s|m\d{4}[a-z]|\d{5,}[a-z0-9]*[a-z]$)/i],
  ['vivo', /^(vivo|iqoo|v\d{4}|i\d{4})/i],
  ['oppo', /^(oppo|cph\d|rmx\d|realme|oneplus|in20|le2|ne2|kb2|ac20|be20|dn2|gm19|hd19)/i],
];

export const brandOf = (model: string): Brand | '' => rules.find(([, r]) => r.test(model.trim()))?.[0] ?? '';

export const uaModel = (ua: string): string => {
  const m = /Android [^;)]*; ([^;)]+?)(?: Build\/[^;)]*)?\)/.exec(ua)?.[1]?.trim() ?? '';
  return m === 'K' ? '' : m;
};

type Hints = { getHighEntropyValues?: (h: string[]) => Promise<{ model?: string }> };

export const detectModel = async (): Promise<string> => {
  const u = (navigator as Navigator & { userAgentData?: Hints }).userAgentData;
  try {
    const v = u?.getHighEntropyValues ? await u.getHighEntropyValues(['model']) : undefined;
    if (v?.model) return v.model;
  } catch {
    return uaModel(navigator.userAgent);
  }
  return uaModel(navigator.userAgent);
};
