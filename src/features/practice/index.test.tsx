import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { drills } from '../../lib/content';
import { defaultSettings, useStore } from '../../store';
import Feature from './index';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/practice" element={<Feature />} />
        <Route path="/practice/:drillId" element={<Feature />} />
      </Routes>
    </MemoryRouter>,
  );

describe('practice routes', () => {
  beforeEach(() => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
  });

  afterEach(cleanup);

  it('lists drills with the intro line', () => {
    renderAt('/practice');
    expect(screen.getByText("Practise on a fake phone. You can't break anything here.")).toBeInTheDocument();
  });

  it('every shipped drill can be finished by tapping its targets in order', () => {
    for (const nav of ['', 'gestures'] as const) {
      useStore.setState({ settings: { ...defaultSettings, lang: 'en', nav } });
      for (const d of drills) {
        const { unmount } = renderAt(`/practice/${d.id}`);
        for (const s of d.steps) {
          const el = document.querySelector(`[data-sim="${s.target}"]`) as HTMLElement;
          fireEvent.click(el);
        }
        expect(screen.getByText('Well done')).toBeInTheDocument();
        unmount();
      }
    }
  });

  it('says nothing is broken for an unknown drill', () => {
    renderAt('/practice/no-such-drill');
    expect(screen.getByText('This drill could not be found. Nothing is broken.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All practice' })).toHaveAttribute('href', '/practice');
  });
});
