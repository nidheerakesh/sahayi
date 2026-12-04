import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useStore } from '../../store';
import type { SymbolEntry } from '../../types/content';
import Detail from './Detail';
import List from './List';
import { filterSymbols } from './model';

const fx: SymbolEntry[] = [
  {
    id: 'wifi',
    category: 'status',
    icon: 'wifi',
    name: { ml: 'വൈഫൈ', en: 'Wi-Fi' },
    meaning: { ml: 'ഇന്റർനെറ്റ് ബന്ധമുണ്ട്.', en: 'The phone is connected to the internet.' },
    where: { ml: 'മുകളിൽ.', en: 'At the top.' },
    todo: { ml: 'ഒന്നും ചെയ്യേണ്ട.', en: 'Nothing to do.' },
  },
  {
    id: 'pay-ok',
    category: 'payments',
    icon: 'check_circle',
    name: { ml: 'പണം അയച്ചു', en: 'Payment sent' },
    meaning: { ml: 'പണം പോയി.', en: 'The money has gone to the other person.' },
    where: { ml: 'സ്ക്രീനിൽ.', en: 'On the screen.' },
    todo: { ml: 'ഒന്നും ചെയ്യേണ്ട.', en: 'Nothing to do.' },
  },
  {
    id: 'otp-ask',
    category: 'warnings',
    icon: 'warning',
    name: { ml: 'ഒടിപി ചോദിക്കുന്നു', en: 'Asks for OTP' },
    meaning: { ml: 'ആരെങ്കിലും കോഡ് ചോദിക്കുന്നു.', en: 'Someone asks for a code.' },
    where: { ml: 'സന്ദേശത്തിൽ.', en: 'In a message.' },
    todo: { ml: 'കോഡ് പറയരുത്.', en: 'Never share the code.' },
    danger: { ml: 'കോഡ് ആർക്കും കൊടുക്കരുത്.', en: 'Never give the code to anyone.' },
  },
  {
    id: 'back',
    category: 'navigation',
    icon: 'arrow_back',
    name: { ml: 'പിന്നോട്ട്', en: 'Back' },
    meaning: { ml: 'മുൻ സ്ക്രീനിലേക്ക്.', en: 'Goes to the previous screen.' },
    where: { ml: 'മുകളിൽ ഇടത്.', en: 'Top left.' },
    todo: { ml: 'അമർത്തുക.', en: 'Tap it.' },
  },
];

const setLang = (lang: 'ml' | 'en' | 'both') => useStore.getState().setSettings({ lang });

beforeEach(() => setLang('en'));
afterEach(() => {
  cleanup();
  setLang('ml');
  Reflect.deleteProperty(window, 'speechSynthesis');
  vi.unstubAllGlobals();
});

describe('filterSymbols', () => {
  it('matches english name case-insensitively', () => {
    expect(filterSymbols(fx, 'WI-FI').map((s) => s.id)).toEqual(['wifi']);
  });

  it('matches malayalam name and english meaning', () => {
    expect(filterSymbols(fx, 'വൈഫൈ').map((s) => s.id)).toEqual(['wifi']);
    expect(filterSymbols(fx, 'previous').map((s) => s.id)).toEqual(['back']);
  });

  it('returns everything for an empty query', () => {
    expect(filterSymbols(fx, '  ')).toHaveLength(fx.length);
  });
});

describe('symbols list', () => {
  const renderList = (url = '/symbols') =>
    render(
      <MemoryRouter initialEntries={[url]}>
        <List items={fx} />
      </MemoryRouter>,
    );

  it('shows category tiles when not searching', () => {
    renderList();
    expect(screen.getByTestId('cat-status')).toBeInTheDocument();
    expect(screen.getByTestId('cat-warnings')).toBeInTheDocument();
    expect(screen.queryByTestId('sym-wifi')).not.toBeInTheDocument();
  });

  it('filters results as the user types', () => {
    renderList();
    fireEvent.change(screen.getByLabelText('Search symbols'), { target: { value: 'otp' } });
    expect(screen.getByTestId('sym-otp-ask')).toBeInTheDocument();
    expect(screen.queryByTestId('sym-wifi')).not.toBeInTheDocument();
    expect(screen.queryByTestId('cat-status')).not.toBeInTheDocument();
  });

  it('shows a message when nothing matches', () => {
    renderList();
    fireEvent.change(screen.getByTestId('search'), { target: { value: 'zzz' } });
    expect(screen.getByTestId('none')).toHaveTextContent('Nothing found');
  });

  it('lists only the tapped category', () => {
    renderList('/symbols?cat=payments');
    expect(screen.getByTestId('sym-pay-ok')).toBeInTheDocument();
    expect(screen.queryByTestId('sym-wifi')).not.toBeInTheDocument();
  });
});

describe('symbol detail', () => {
  const renderDetail = (s: SymbolEntry) =>
    render(
      <MemoryRouter>
        <Detail s={s} />
      </MemoryRouter>,
    );

  it('shows the danger box with icon and word when danger exists', () => {
    renderDetail(fx[2]);
    const box = screen.getByTestId('danger');
    expect(box).toHaveTextContent('Danger');
    expect(box).toHaveTextContent('Never give the code to anyone.');
    expect(screen.getByRole('img', { name: 'Danger' })).toBeInTheDocument();
  });

  it('shows the malayalam danger word in ml mode', () => {
    setLang('ml');
    renderDetail(fx[2]);
    expect(screen.getByTestId('danger')).toHaveTextContent('അപകടം');
  });

  it('has no danger box without danger', () => {
    renderDetail(fx[0]);
    expect(screen.queryByTestId('danger')).not.toBeInTheDocument();
  });

  it('reads name and meaning aloud on Listen', () => {
    const speak = vi.fn();
    const cancel = vi.fn();
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { speak, cancel, getVoices: () => [] },
    });
    class Utt {
      text: string;
      lang = '';
      constructor(t: string) {
        this.text = t;
      }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', Utt);
    renderDetail(fx[0]);
    fireEvent.click(screen.getByTestId('listen'));
    expect(speak).toHaveBeenCalledTimes(1);
    const u = speak.mock.calls[0][0] as Utt;
    expect(u.text).toBe('Wi-Fi. The phone is connected to the internet.');
    expect(u.lang).toBe('en-IN');
  });

  it('says so when no matching voice is installed', () => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { speak: vi.fn(), cancel: vi.fn(), getVoices: () => [{ lang: 'en-IN' }] },
    });
    setLang('ml');
    renderDetail(fx[0]);
    fireEvent.click(screen.getByTestId('listen'));
    expect(screen.getByTestId('voice-note')).toHaveTextContent('മലയാളം ശബ്ദം ഇല്ല');
  });
});
