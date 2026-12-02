import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LevelTree from './LevelTree';
import { useStore, defaultSettings } from '../../store';
import type { Lesson } from '../../types/content';
import type { LessonProgress } from '../../store/progress';

const mk = (id: string, level: number, requires?: string[]): Lesson => ({
  id,
  level: level as Lesson['level'],
  module: 'm',
  order: 1,
  type: 'guide',
  title: { ml: `ml-${id}`, en: `Title ${id}` },
  summary: { ml: 's', en: 's' },
  icon: 'school',
  requires,
});

const doneEntry = (): LessonProgress => ({ opened: 1, done: true, stars: 1, step: 0, reviews: [] });

const renderTree = (lessons: Lesson[], progress: Record<string, LessonProgress> = {}) =>
  render(
    <MemoryRouter>
      <LevelTree lessons={lessons} progress={progress} />
    </MemoryRouter>,
  );

beforeEach(() => {
  useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
});

afterEach(() => {
  cleanup();
});

describe('LevelTree', () => {
  it('shows one section per level that has lessons', () => {
    renderTree([mk('a', 1), mk('c', 3)]);
    expect(screen.getByRole('heading', { name: 'Level 1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Level 3' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Level 2' })).toBeNull();
  });

  it('links an unlocked lesson to its lesson route', () => {
    renderTree([mk('a', 1)]);
    const tile = screen.getByTestId('lesson-a');
    expect(tile.tagName).toBe('A');
    expect(tile).toHaveAttribute('href', '/lesson/a');
    expect(within(tile).getByText('Title a')).toBeInTheDocument();
  });

  it('shows a locked lesson as a non-link tile with the word Locked and a calm hint', () => {
    renderTree([mk('a', 1), mk('b', 1, ['a'])]);
    const tile = screen.getByTestId('lesson-b');
    expect(tile.tagName).toBe('DIV');
    expect(tile.closest('a')).toBeNull();
    expect(within(tile).getByText('Locked')).toBeInTheDocument();
    expect(within(tile).getByText('It opens when the lessons before it are finished.')).toBeInTheDocument();
  });

  it('shows the word Done on a finished lesson', () => {
    renderTree([mk('a', 1)], { a: doneEntry() });
    expect(within(screen.getByTestId('lesson-a')).getByText('Done')).toBeInTheDocument();
  });

  it('does not show Done on a lesson that is not finished', () => {
    renderTree([mk('a', 1)], { a: { ...doneEntry(), done: false } });
    expect(screen.queryByText('Done')).toBeNull();
  });

  it('opens a requires-locked lesson once its requirement is done', () => {
    const lessons = [mk('a', 1), mk('b', 1, ['a'])];
    const { unmount } = renderTree(lessons);
    expect(screen.getByTestId('lesson-b').tagName).toBe('DIV');
    unmount();
    renderTree(lessons, { a: doneEntry() });
    expect(screen.getByTestId('lesson-b').tagName).toBe('A');
    expect(screen.getByTestId('lesson-b')).toHaveAttribute('href', '/lesson/b');
  });

  it('explains a locked level once, under its heading', () => {
    renderTree([mk('a', 1), mk('b', 2)]);
    const lv2 = screen.getByRole('region', { name: 'Level 2' });
    expect(within(lv2).getByText('This level opens when the previous level is finished.')).toBeInTheDocument();
    const lv1 = screen.getByRole('region', { name: 'Level 1' });
    expect(within(lv1).queryByText('This level opens when the previous level is finished.')).toBeNull();
  });

  it('keeps a level with zero lessons from blocking the next one', () => {
    renderTree([mk('a', 1), mk('e', 3)], { a: doneEntry() });
    expect(screen.getByTestId('lesson-e').tagName).toBe('A');
  });

  it('renders Malayalam labels when the language is Malayalam', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'ml' } });
    renderTree([mk('a', 1), mk('b', 1, ['a'])]);
    expect(screen.getByText('പൂട്ടിയിരിക്കുന്നു')).toBeInTheDocument();
    expect(screen.getByText('ലെവൽ 1')).toBeInTheDocument();
  });
});
