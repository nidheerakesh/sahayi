import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { symbols } from '../../../lib/content';
import { useStore } from '../../../store';
import Quiz from './index';
import { choicesFor } from './pick';

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Quiz />
    </MemoryRouter>,
  );

beforeEach(() => {
  useStore.getState().setSettings({ lang: 'en' });
  useStore.getState().resetProgress();
});
afterEach(cleanup);

describe('quiz retry', () => {
  it('shows Try again on a wrong answer, then lets him pick the right one', () => {
    const pool = symbols.filter((x) => x.category === 'navigation');
    const s = pool[0];
    const wrong = choicesFor(s, symbols).find((o) => o.id !== s.id)!;

    renderAt('/symbols/quiz?cat=navigation');
    fireEvent.click(screen.getByTestId(`choice-${wrong.id}`));
    expect(screen.getByTestId('quiz-status')).toHaveTextContent('Try again');
    expect(screen.getByTestId(`choice-${wrong.id}`)).toBeDisabled();
    expect(screen.queryByTestId('next')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId(`choice-${s.id}`));
    expect(screen.getByTestId('quiz-status')).toHaveTextContent('Correct');
    expect(screen.queryByText('Try again')).not.toBeInTheDocument();
    expect(screen.getByTestId('next')).toBeInTheDocument();
  });

  it('goes on to the next symbol with Next', () => {
    const pool = symbols.filter((x) => x.category === 'navigation');
    const s = pool[0];

    renderAt('/symbols/quiz?cat=navigation');
    fireEvent.click(screen.getByTestId(`choice-${s.id}`));
    fireEvent.click(screen.getByTestId('next'));
    expect(screen.getByText(`2 / ${pool.length}`)).toBeInTheDocument();
    expect(screen.queryByTestId('next')).not.toBeInTheDocument();
  });

  it('shows three choices for every question', () => {
    renderAt('/symbols/quiz');
    const first = symbols[0];
    expect(choicesFor(first, symbols)).toHaveLength(3);
    expect(screen.getAllByRole('button').filter((b) => b.dataset.testid?.startsWith('choice-'))).toHaveLength(3);
  });
});

describe('find it on your phone', () => {
  it('lists three symbols and records Done for that category', () => {
    renderAt('/symbols/quiz?find=warnings');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.queryByTestId('find-done')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('done'));
    expect(useStore.getState().progress.challenges['find-warnings']).toEqual({ done: true, confirmed: false });
    expect(screen.getByTestId('find-done')).toHaveTextContent('Well done');
  });
});
