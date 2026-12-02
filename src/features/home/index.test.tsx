import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { lessons } from '../../lib/content';
import { nextLesson } from '../../lib/unlock';
import { useStore } from '../../store';
import Home from './index';

const renderHome = () =>
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );

beforeEach(() => {
  useStore.getState().setSettings({ lang: 'en' });
  useStore.getState().resetProgress();
});
afterEach(cleanup);

describe('continue', () => {
  it('points at the first unlocked lesson', () => {
    const first = nextLesson(lessons, {})!;
    renderHome();
    expect(screen.getByTestId('continue')).toHaveAttribute('href', `/lesson/${first.id}`);
  });

  it('shows a Practice link instead when every lesson is done', () => {
    lessons.forEach((l) => useStore.getState().completeLesson(l.id, 3));
    renderHome();
    expect(screen.getByTestId('continue')).toHaveAttribute('href', '/practice');
  });
});
