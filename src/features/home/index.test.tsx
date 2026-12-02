import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { lessons } from '../../lib/content';
import { dailySymbol } from '../../lib/daily';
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

describe('primary button', () => {
  it('is exactly one element on the screen, even with a review due', () => {
    useStore.getState().completeLesson(lessons[0].id, 3, Date.now() - 2 * 86400000);
    const { container } = renderHome();
    expect(container.querySelectorAll('.primary')).toHaveLength(1);
    expect(screen.getByTestId('review-due')).not.toHaveClass('primary');
  });
});

describe('daily symbol', () => {
  it('shows today’s symbol with a link to its page', () => {
    const sym = dailySymbol(new Date());
    renderHome();
    const card = screen.getByTestId('daily-symbol');
    expect(card).toHaveTextContent(sym.name.en);
    expect(card).toHaveTextContent(sym.meaning.en);
    expect(within(card).getByRole('link')).toHaveAttribute('href', `/symbols/${sym.id}`);
  });
});

describe('review prompt', () => {
  const day = 86400000;

  it('is hidden when nothing is due yet', () => {
    useStore.getState().completeLesson(lessons[0].id, 3, Date.now());
    renderHome();
    expect(screen.queryByTestId('review-due')).not.toBeInTheDocument();
  });

  it('shows a Refresh button for a lesson whose review is due', () => {
    const id = lessons[0].id;
    useStore.getState().completeLesson(id, 3, Date.now() - 2 * day);
    renderHome();
    expect(screen.getByTestId('review-due')).toHaveAttribute('href', `/lesson/${id}`);
    expect(screen.getByTestId('review-due')).toHaveTextContent('Refresh:');
  });
});
