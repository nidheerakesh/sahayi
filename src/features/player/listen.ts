import type { Lang } from '../../types/content';

const tag: Record<Lang, string> = { ml: 'ml-IN', en: 'en-IN' };

export const canListen = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window;

export const speak = (text: string, lang: Lang): void => {
  if (!canListen()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = tag[lang];
  synth.speak(u);
};

export const stop = (): void => {
  if (canListen()) window.speechSynthesis.cancel();
};
