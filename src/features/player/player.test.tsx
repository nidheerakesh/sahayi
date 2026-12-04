import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { Lesson } from '../../types/content';
import { defaultProgress, defaultSettings, useStore } from '../../store';
import Player from './index';

const { fx } = vi.hoisted(() => {
  const step = (en: string) => ({ text: { ml: en, en }, why: { ml: `why ${en}`, en: `why ${en}` } });
  const fx: Record<string, unknown> = {
    g1: {
      id: 'g1',
      level: 1,
      module: 'basics',
      order: 1,
      type: 'guide',
      title: { ml: 'പാഠം', en: 'Guide one' },
      summary: { ml: 's', en: 's' },
      icon: 'home',
      steps: [step('First step'), step('Second step'), step('Third step')],
    },
    r1: {
      id: 'r1',
      level: 1,
      module: 'basics',
      order: 2,
      type: 'review',
      title: { ml: 'r', en: 'Review one' },
      summary: { ml: 's', en: 's' },
      icon: 'home',
      steps: [step('Review only step')],
    },
    v1: {
      id: 'v1',
      level: 1,
      module: 'basics',
      order: 4,
      type: 'guide',
      title: { ml: 'v', en: 'Vary one' },
      summary: { ml: 's', en: 's' },
      icon: 'home',
      steps: [
        {
          text: { ml: 'Plain', en: 'Plain' },
          vary: [
            { brand: ['samsung'], text: { ml: 'Samsung', en: 'Samsung' } },
            { nav: 'gestures', text: { ml: 'Swipe', en: 'Swipe' } },
          ],
        },
      ],
    },
    q1: {
      id: 'q1',
      level: 1,
      module: 'basics',
      order: 3,
      type: 'symbol-quiz',
      title: { ml: 'q', en: 'Quiz one' },
      summary: { ml: 's', en: 's' },
      icon: 'home',
      quiz: { symbols: [] },
    },
  };
  return { fx };
});

vi.mock('../../lib/content', () => ({
  lessonById: (id: string) => fx[id] as Lesson | undefined,
  symbolById: () => undefined,
  symbols: [],
}));

const speak = vi.fn<(req: unknown) => Promise<string>>(async () => 'file');
vi.mock('../../lib/audio', () => ({
  speak: (req: unknown) => speak(req),
  stop: vi.fn(),
}));

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/lesson/:id" element={<Player />} />
        <Route path="/" element={<p>HOME PAGE</p>} />
        <Route path="/learn" element={<p>LEARN PAGE</p>} />
      </Routes>
    </MemoryRouter>,
  );

const heading = (text: string) => screen.getByText(text);

describe('lesson player', () => {
  afterEach(cleanup);

  beforeEach(() => {
    speak.mockClear();
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' }, progress: defaultProgress });
  });

  it('moves next and back through steps', () => {
    renderAt('/lesson/g1');
    expect(heading('First step')).toBeInTheDocument();
    expect(screen.queryByTestId('prev')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('next'));
    expect(heading('Second step')).toBeInTheDocument();
    expect(useStore.getState().progress.lessons.g1.step).toBe(1);

    fireEvent.click(screen.getByTestId('prev'));
    expect(heading('First step')).toBeInTheDocument();
    expect(useStore.getState().progress.lessons.g1.step).toBe(0);
  });

  it('shows the step for the chosen phone type', () => {
    renderAt('/lesson/v1');
    expect(heading('Plain')).toBeInTheDocument();
    cleanup();
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', brand: 'samsung', nav: 'gestures' } });
    renderAt('/lesson/v1');
    expect(heading('Samsung')).toBeInTheDocument();
    cleanup();
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', brand: 'vivo', nav: 'gestures' } });
    renderAt('/lesson/v1');
    expect(heading('Swipe')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('repeat'));
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ step: '0-v' }));
  });

  it('skips a lesson the learner already knows', () => {
    renderAt('/lesson/g1');
    fireEvent.click(screen.getByTestId('skip'));
    const l = useStore.getState().progress.lessons.g1;
    expect(l.done).toBe(true);
    expect(l.stars).toBe(0);
    expect(l.doneAt).toBeGreaterThan(0);
    expect(screen.getByText('LEARN PAGE')).toBeInTheDocument();
  });

  it('offers skip only on the first step of a lesson not yet done', () => {
    renderAt('/lesson/g1');
    fireEvent.click(screen.getByTestId('next'));
    expect(screen.queryByTestId('skip')).not.toBeInTheDocument();
    cleanup();
    useStore.setState({
      progress: { ...defaultProgress, lessons: { g1: { opened: 1, done: true, stars: 1, step: 0, reviews: [] } } },
    });
    renderAt('/lesson/g1');
    expect(screen.queryByTestId('skip')).not.toBeInTheDocument();
  });

  it('shows the done button instead of next on the last step', () => {
    renderAt('/lesson/g1');
    fireEvent.click(screen.getByTestId('next'));
    fireEvent.click(screen.getByTestId('next'));
    expect(heading('Third step')).toBeInTheDocument();
    expect(screen.queryByTestId('next')).not.toBeInTheDocument();
    expect(screen.getByTestId('done')).toBeInTheDocument();
    expect(screen.getByTestId('again')).toBeInTheDocument();
  });

  it('resumes at the stored step', () => {
    useStore.setState({
      progress: { ...defaultProgress, lessons: { g1: { opened: 1, done: false, stars: 0, step: 2, reviews: [] } } },
    });
    renderAt('/lesson/g1');
    expect(heading('Third step')).toBeInTheDocument();
    expect(useStore.getState().progress.lessons.g1.opened).toBeGreaterThan(1);
  });

  it('clamps a stored step that is past the end', () => {
    useStore.setState({
      progress: { ...defaultProgress, lessons: { g1: { opened: 1, done: false, stars: 0, step: 9, reviews: [] } } },
    });
    renderAt('/lesson/g1');
    expect(heading('Third step')).toBeInTheDocument();
  });

  it('marks the lesson done on the last step', () => {
    renderAt('/lesson/g1');
    fireEvent.click(screen.getByTestId('next'));
    fireEvent.click(screen.getByTestId('next'));
    fireEvent.click(screen.getByTestId('done'));
    const l = useStore.getState().progress.lessons.g1;
    expect(l.done).toBe(true);
    expect(l.stars).toBe(1);
    expect(l.doneAt).toBeTypeOf('number');
    expect(screen.getByText('Well done.')).toBeInTheDocument();
    expect(screen.getByTestId('home')).toBeInTheDocument();
  });

  it('show me again returns to the first step', () => {
    renderAt('/lesson/g1');
    fireEvent.click(screen.getByTestId('next'));
    fireEvent.click(screen.getByTestId('next'));
    fireEvent.click(screen.getByTestId('done'));
    fireEvent.click(screen.getByTestId('again'));
    expect(heading('First step')).toBeInTheDocument();
    expect(useStore.getState().progress.lessons.g1.step).toBe(0);
  });

  it('listen speaks the current step in the active language', () => {
    renderAt('/lesson/g1');
    fireEvent.click(screen.getByTestId('listen'));
    expect(speak).toHaveBeenLastCalledWith({
      lesson: 'g1',
      step: 0,
      lang: 'en',
      text: { ml: 'First step', en: 'First step' },
    });
  });

  it('repeat speaks the current step again', () => {
    renderAt('/lesson/g1');
    fireEvent.click(screen.getByTestId('next'));
    fireEvent.click(screen.getByTestId('repeat'));
    expect(speak).toHaveBeenLastCalledWith({
      lesson: 'g1',
      step: 1,
      lang: 'en',
      text: { ml: 'Second step', en: 'Second step' },
    });
  });

  it('shows a calm message and Home for an unknown id', () => {
    renderAt('/lesson/nope');
    expect(screen.getByText('This lesson could not be found. Nothing is broken.')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('home'));
    expect(screen.getByText('HOME PAGE')).toBeInTheDocument();
  });

  it('shows coming soon for other lesson types', () => {
    renderAt('/lesson/q1');
    expect(screen.getByText('This kind of lesson is coming soon.')).toBeInTheDocument();
    expect(screen.getByTestId('home')).toBeInTheDocument();
    expect(screen.getByTestId('back')).toBeInTheDocument();
  });

  it('review lessons use the same step flow', () => {
    renderAt('/lesson/r1');
    expect(heading('Review only step')).toBeInTheDocument();
    expect(screen.getByTestId('done')).toBeInTheDocument();
  });
});
