import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { fill, tr } from './i18n';
import { defaultSettings } from '../store';
import LangText from '../components/LangText';
import { useStore } from '../store';

describe('i18n', () => {
  it('fills placeholders', () => {
    expect(fill('Hi {address}', { address: 'Amma' })).toBe('Hi Amma');
    expect(fill('Hi {x}', {})).toBe('Hi {x}');
  });

  it('drops the address when none and no name is set', () => {
    const st = { ...defaultSettings, address: '', name: '' };
    const en = (s: string) => tr({ ml: s, en: s }, 'en', st);
    expect(en('{address}, open the "Contacts" app.')).toBe('Open the "Contacts" app.');
    expect(en('Hello {address}! Nothing can break.')).toBe('Hello! Nothing can break.');
    expect(en('Well done, {address}.')).toBe('Well done.');
    expect(en('Good. {address}, tap it.')).toBe('Good. Tap it.');
    expect(tr({ ml: 'നമസ്കാരം {address}!', en: '' }, 'ml', st)).toBe('നമസ്കാരം!');
  });

  it('uses the address, then the name', () => {
    const x = { ml: 'Hello {address}!', en: 'Hello {address}!' };
    expect(tr(x, 'en', { ...defaultSettings, address: 'Amma', name: 'Ravi' })).toBe('Hello Amma!');
    expect(tr(x, 'en', { ...defaultSettings, address: '', name: 'Ravi' })).toBe('Hello Ravi!');
  });

  it('renders both languages', () => {
    useStore.getState().setSettings({ lang: 'both' });
    render(<LangText k="nav.home" />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('ഹോം')).toBeInTheDocument();
  });
});
