import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { createAudio, pickVoice } from './audio';
import ListenButton from '../components/ListenButton';
import { useStore } from '../store';

type V = { lang: string; name: string };

let vs: V[] = [];
let spoke: { text: string; lang: string; voice?: V }[] = [];
let listeners: (() => void)[] = [];
let made: { src: string; pause: ReturnType<typeof vi.fn> }[] = [];
let hang = false;

class Utt {
  text: string;
  lang = '';
  voice?: V;
  onend?: () => void;
  onerror?: () => void;
  constructor(t: string) {
    this.text = t;
  }
}

const synth = {
  getVoices: () => vs,
  speak: (u: Utt) => {
    spoke.push({ text: u.text, lang: u.lang, voice: u.voice });
    setTimeout(() => u.onend?.(), 0);
  },
  cancel: vi.fn(),
  addEventListener: (_: string, f: () => void) => {
    listeners.push(f);
  },
  removeEventListener: (_: string, f: () => void) => {
    listeners = listeners.filter((x) => x !== f);
  },
};

class Aud {
  src: string;
  onended?: () => void;
  onerror?: () => void;
  pause = vi.fn();
  constructor(s: string) {
    this.src = s;
    made.push(this);
  }
  play() {
    if (!hang) setTimeout(() => this.onended?.(), 0);
    return Promise.resolve();
  }
}

const ml: V = { lang: 'ml-IN', name: 'ml' };
const en: V = { lang: 'en-IN', name: 'en' };
const text = { ml: 'ml text', en: 'en text' };
const file = { '/content/audio/l1/0.ml.mp3': '/a.mp3' };

beforeEach(() => {
  vs = [ml, en];
  spoke = [];
  listeners = [];
  made = [];
  hang = false;
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', Utt);
  vi.stubGlobal('Audio', Aud);
  useStore.getState().setSettings({ lang: 'ml' });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('speak', () => {
  it('plays a recording when one exists', async () => {
    const { speak } = createAudio(file);
    expect(await speak({ lesson: 'l1', step: 0, lang: 'ml', text })).toBe('file');
    expect(made[0].src).toBe('/a.mp3');
    expect(spoke).toHaveLength(0);
  });

  it('falls back to speech synthesis with the right tag', async () => {
    const { speak } = createAudio({});
    expect(await speak({ lesson: 'l1', step: 0, lang: 'ml', text })).toBe('tts');
    expect(spoke).toEqual([{ text: 'ml text', lang: 'ml-IN', voice: ml }]);
  });

  it('plays Malayalam then English in both mode', async () => {
    const { speak } = createAudio({});
    expect(await speak({ lesson: 'l1', step: 2, lang: 'both', text })).toBe('tts');
    expect(spoke.map((u) => [u.text, u.lang])).toEqual([
      ['ml text', 'ml-IN'],
      ['en text', 'en-IN'],
    ]);
  });

  it('returns no-voice and stays silent without a Malayalam voice', async () => {
    vs = [en];
    const { speak } = createAudio({});
    expect(await speak({ lesson: 'l1', step: 0, lang: 'ml', text })).toBe('no-voice');
    expect(spoke).toHaveLength(0);
  });

  it('still speaks English in both mode when Malayalam voice is missing', async () => {
    vs = [en];
    const { speak } = createAudio({});
    expect(await speak({ lesson: 'l1', step: 0, lang: 'both', text })).toBe('no-voice');
    expect(spoke.map((u) => u.text)).toEqual(['en text']);
  });

  it('returns unsupported when speech synthesis is missing', async () => {
    vi.stubGlobal('speechSynthesis', undefined);
    const { speak } = createAudio({});
    expect(await speak({ lesson: 'l1', step: 0, lang: 'en', text })).toBe('unsupported');
  });

  it('waits for voiceschanged before deciding', async () => {
    vs = [];
    const { speak } = createAudio({});
    const p = speak({ lesson: 'l1', step: 0, lang: 'ml', text });
    vs = [ml];
    listeners.forEach((f) => f());
    expect(await p).toBe('tts');
    expect(spoke[0].lang).toBe('ml-IN');
  });

  it('waits at most one second when no voices ever arrive', async () => {
    vi.useFakeTimers();
    vs = [];
    const { speak } = createAudio({});
    const p = speak({ lesson: 'l1', step: 0, lang: 'ml', text });
    await vi.advanceTimersByTimeAsync(1000);
    expect(await p).toBe('no-voice');
  });

  it('stop halts a playing recording', async () => {
    hang = true;
    const { speak, stop } = createAudio(file);
    const p = speak({ lesson: 'l1', step: 0, lang: 'ml', text });
    stop();
    expect(await p).toBe('file');
    expect(made[0].pause).toHaveBeenCalled();
  });

  it('stop before speech starts speaks nothing', async () => {
    const { speak, stop } = createAudio({});
    const p = speak({ lesson: 'l1', step: 0, lang: 'both', text });
    stop();
    await p;
    expect(spoke).toHaveLength(0);
    expect(synth.cancel).toHaveBeenCalled();
  });
});

describe('pickVoice', () => {
  it('matches underscore and lowercase tags and falls back to prefix', () => {
    expect(pickVoice([en, { lang: 'ml_in', name: 'x' }], 'ml')?.name).toBe('x');
    expect(pickVoice([{ lang: 'ml', name: 'bare' }], 'ml')?.name).toBe('bare');
    expect(pickVoice([en], 'ml')).toBeUndefined();
  });
});

describe('ListenButton', () => {
  it('shows a bilingual message when no Malayalam voice is installed', async () => {
    vs = [en];
    render(createElement(ListenButton, { lesson: 'l1', step: 0, text }));
    fireEvent.click(screen.getByTestId('listen'));
    expect(await screen.findByText('This phone has no Malayalam voice. The text is shown here.')).toBeTruthy();
    expect(screen.getByText('ഈ ഫോണിൽ മലയാളം ശബ്ദം ഇല്ല. വാചകം ഇവിടെ കാണാം.')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('no Malayalam voice');
  });

  it('shows the Listen label in the active language', () => {
    render(createElement(ListenButton, { lesson: 'l1', step: 0, text }));
    expect(screen.getByTestId('listen').textContent).toContain('കേൾക്കുക');
  });
});
