import type { Lang, T } from '../types/content';

export type Result = 'file' | 'tts' | 'no-voice' | 'unsupported';

export type Req = { lesson: string; step: number | string; lang: Lang | 'both'; text: T };

const rank: Record<Result, number> = { file: 0, tts: 1, unsupported: 2, 'no-voice': 3 };

const tag = (l: Lang): string => `${l}-IN`;

const norm = (x: string): string => x.replace(/_/g, '-').toLowerCase();

const hasSpeech = (): boolean =>
  typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';

export const pickVoice = <V extends { lang: string }>(vs: V[], l: Lang): V | undefined =>
  vs.find((v) => norm(v.lang) === norm(tag(l))) ?? vs.find((v) => norm(v.lang).startsWith(l));

export const createAudio = (files: Record<string, string>) => {
  let gen = 0;
  let halt: () => void = () => {};
  let waited = false;

  const voices = (): Promise<SpeechSynthesisVoice[]> => {
    const v = hasSpeech() ? speechSynthesis.getVoices() : [];
    if (v.length || waited) return Promise.resolve(v);
    waited = true;
    return new Promise((res) => {
      const done = () => {
        clearTimeout(t);
        speechSynthesis.removeEventListener('voiceschanged', done);
        res(speechSynthesis.getVoices());
      };
      const t = setTimeout(done, 1000);
      speechSynthesis.addEventListener('voiceschanged', done);
    });
  };

  const play = (url: string): Promise<boolean> =>
    new Promise((res) => {
      const a = new Audio(url);
      const done = (ok: boolean) => res(ok);
      a.onended = () => done(true);
      a.onerror = () => done(false);
      halt = () => {
        a.pause();
        done(true);
      };
      Promise.resolve(a.play()).catch(() => done(false));
    });

  const say = (text: string, l: Lang, v?: SpeechSynthesisVoice): Promise<Result> =>
    new Promise((res) => {
      const u = new SpeechSynthesisUtterance(text);
      const done = () => res('tts');
      u.lang = tag(l);
      if (v) u.voice = v;
      u.onend = done;
      u.onerror = done;
      halt = done;
      speechSynthesis.speak(u);
    });

  const one = async (url: string | undefined, g: number, l: Lang, text: string): Promise<Result> => {
    if (url && (await play(url))) return 'file';
    if (g !== gen) return 'tts';
    if (!hasSpeech()) return 'unsupported';
    const v = pickVoice(await voices(), l);
    if (l === 'ml' && !v) return 'no-voice';
    if (g !== gen) return 'tts';
    return say(text, l, v);
  };

  const stop = (): void => {
    gen++;
    halt();
    if (hasSpeech()) speechSynthesis.cancel();
  };

  const speak = async ({ lesson, step, lang, text }: Req): Promise<Result> => {
    stop();
    const g = gen;
    const ls: Lang[] = lang === 'both' ? ['ml', 'en'] : [lang];
    let out: Result = 'file';
    for (const l of ls) {
      if (g !== gen) break;
      const r = await one(files[`/content/audio/${lesson}/${step}.${l}.mp3`], g, l, text[l]);
      if (rank[r] > rank[out]) out = r;
    }
    return out;
  };

  return { speak, stop };
};

export const { speak, stop } = createAudio(
  import.meta.glob('/content/audio/**/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<
    string,
    string
  >,
);
