import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { fill } from './i18n';
import LangText from '../components/LangText';
import { useStore } from '../store';

describe('i18n', () => {
  it('fills placeholders', () => {
    expect(fill('Hi {address}', { address: 'Amma' })).toBe('Hi Amma');
    expect(fill('Hi {x}', {})).toBe('Hi {x}');
  });

  it('renders both languages', () => {
    useStore.getState().setSettings({ lang: 'both' });
    render(<LangText k="nav.home" />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('ഹോം')).toBeInTheDocument();
  });
});
