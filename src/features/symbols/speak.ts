import { activeLangs } from '../../lib/i18n';
import type { Lang, SymbolEntry } from '../../types/content';
import type { Settings } from '../../store';

const bcp: Record<Lang, string> = { ml: 'ml-IN', en: 'en-IN' };

export type SpeakResult = 'ok' | 'novoice';

export const speak = (s: SymbolEntry, lang: Settings['lang']): SpeakResult => {
  const ss = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  if (!ss) return 'novoice';
  const vs = ss.getVoices();
  const langs = activeLangs(lang);
  const ok = langs.filter((l) => vs.length === 0 || vs.some((v) => v.lang.toLowerCase().startsWith(l)));
  ss.cancel();
  ok.forEach((l) => {
    const u = new SpeechSynthesisUtterance(`${s.name[l]}. ${s.meaning[l]}`);
    u.lang = bcp[l];
    ss.speak(u);
  });
  return ok.length === langs.length ? 'ok' : 'novoice';
};
