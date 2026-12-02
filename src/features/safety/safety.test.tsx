import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Feature from './index';
import { defaultSettings, useStore } from '../../store';

vi.mock('../../lib/content', () => {
  const mk = (id: string, type: string) => ({
    id,
    level: 2,
    module: 'm',
    order: 1,
    type,
    title: { ml: `ml-${id}`, en: `Title ${id}` },
    summary: { ml: 's', en: 's' },
    icon: 'school',
  });
  return { lessons: [mk('s1', 'safety-scenario'), mk('g1', 'guide'), mk('s2', 'safety-scenario')] };
});

beforeEach(() => {
  useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
});

afterEach(cleanup);

const go = () =>
  render(
    <MemoryRouter>
      <Feature />
    </MemoryRouter>,
  );

describe('safety screen', () => {
  it('shows five rules, each with a listen button', () => {
    go();
    expect(screen.getAllByTestId(/^rule-/)).toHaveLength(5);
    expect(screen.getAllByTestId('listen')).toHaveLength(5);
  });

  it('links only to safety-scenario lessons', () => {
    go();
    const links = screen.getByTestId('scenarios').querySelectorAll('a');
    expect([...links].map((a) => a.getAttribute('href'))).toEqual(['/lesson/s1', '/lesson/s2']);
  });

  it('links to the payments danger symbols', () => {
    go();
    const a = screen.getByText('Danger signs to know').closest('a');
    expect(a).toHaveAttribute('href', '/symbols?cat=payments');
  });
});
