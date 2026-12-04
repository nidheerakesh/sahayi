import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { Lesson, SymbolEntry } from '../../../types/content';
import { defaultProgress, defaultSettings, useStore } from '../../../store';
import SymbolQuiz from './SymbolQuiz';
import { options } from './quiz';

const sym = (id: string, icon: string, en: string): SymbolEntry => ({
  id,
  category: 'status',
  icon,
  name: { ml: id, en: id },
  meaning: { ml: `${en} ml`, en },
  where: { ml: '', en: '' },
  todo: { ml: '', en: '' },
});

const syms = [sym('wifi', 'wifi', 'Connected to Wi-Fi'), sym('bat', 'battery_full', 'Battery is full'), sym('sig', 'signal_cellular_alt', 'Signal bars')];

const lesson = {
  id: 'q2',
  level: 1,
  module: 'basics',
  order: 1,
  type: 'symbol-quiz',
  title: { ml: 'ക്വിസ്', en: 'Sign quiz' },
  summary: { ml: 's', en: 's' },
  icon: 'quiz',
  quiz: { symbols: ['wifi', 'bat'] },
} as Lesson;

const renderQuiz = () =>
  render(
    <MemoryRouter>
      <SymbolQuiz lesson={lesson} items={[syms[0], syms[1]]} pool={syms} />
    </MemoryRouter>,
  );

const wrongOf = (s: SymbolEntry) => options(s, syms).find((o) => !o.correct)!.text.en;

describe('SymbolQuiz', () => {
  beforeEach(() => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' }, progress: defaultProgress });
  });
  afterEach(cleanup);

  it('shows the icon and three meaning choices without any score', () => {
    renderQuiz();
    expect(screen.getByRole('img', { name: 'wifi' })).toBeInTheDocument();
    expect(screen.getByTestId('choice-0')).toBeInTheDocument();
    expect(screen.getByTestId('choice-1')).toBeInTheDocument();
    expect(screen.getByTestId('choice-2')).toBeInTheDocument();
    expect(screen.queryByText(/score|point|star/i)).not.toBeInTheDocument();
  });

  it('gives gentle feedback on a wrong pick and lets him try again', () => {
    renderQuiz();
    fireEvent.click(screen.getByText(wrongOf(syms[0])));
    expect(screen.getByTestId('feedback').textContent).toContain('Not this one');
    expect(screen.queryByTestId('next')).not.toBeInTheDocument();
    expect(screen.getByTestId('choice-0')).not.toBeDisabled();

    fireEvent.click(screen.getByText(syms[0].meaning.en));
    expect(screen.getByTestId('feedback').textContent).toContain('Yes, that is right.');
    expect(screen.getByTestId('next')).toBeInTheDocument();
  });

  it('moves to the next symbol and stores the step', () => {
    renderQuiz();
    fireEvent.click(screen.getByText(syms[0].meaning.en));
    fireEvent.click(screen.getByTestId('next'));
    expect(screen.getByRole('img', { name: 'bat' })).toBeInTheDocument();
    expect(useStore.getState().progress.lessons.q2.step).toBe(1);
    expect(screen.queryByTestId('feedback')).not.toBeInTheDocument();
  });

  it('completes the lesson on the last symbol and offers show me again', () => {
    renderQuiz();
    fireEvent.click(screen.getByText(syms[0].meaning.en));
    fireEvent.click(screen.getByTestId('next'));
    fireEvent.click(screen.getByText(syms[1].meaning.en));
    fireEvent.click(screen.getByTestId('done'));

    const l = useStore.getState().progress.lessons.q2;
    expect(l.done).toBe(true);
    expect(l.stars).toBe(1);
    expect(screen.getByText('Well done.')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('again'));
    expect(screen.getByRole('img', { name: 'wifi' })).toBeInTheDocument();
  });
});
