import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Certificate from './Certificate';
import { defaultProgress, defaultSettings, useStore } from '../../store';
import type { LessonProgress } from '../../store/progress';
import type { Lesson } from '../../types/content';

const mk = (id: string, level: number): Lesson => ({
  id,
  level: level as Lesson['level'],
  module: 'm',
  order: 1,
  type: 'guide',
  title: { ml: id, en: id },
  summary: { ml: 's', en: 's' },
  icon: 'school',
});

const LESSONS = [mk('a', 1), mk('b', 1), mk('c', 2)];

const doneAt = (ts: number): LessonProgress => ({ opened: 1, done: true, stars: 1, step: 0, reviews: [], doneAt: ts });

const renderCert = (progress: Record<string, LessonProgress>, level = 1) =>
  render(
    <MemoryRouter>
      <Certificate lessons={LESSONS} progress={progress} level={level} />
    </MemoryRouter>,
  );

beforeEach(() => {
  useStore.setState({
    settings: { ...defaultSettings, lang: 'en', name: 'Kunjappan' },
    progress: defaultProgress,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('certificate when the level is locked', () => {
  it('shows a calm message and a link to Learn while a lesson is not done', () => {
    renderCert({ a: doneAt(1000) });
    expect(screen.queryByTestId('certificate')).toBeNull();
    expect(screen.getByText(/Nothing is lost/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to Learn' })).toHaveAttribute('href', '/learn');
  });

  it('has no Print button while locked', () => {
    renderCert({});
    expect(screen.queryByRole('button', { name: 'Print' })).toBeNull();
  });

  it('stays locked for a level that has no lessons', () => {
    renderCert({ a: doneAt(1000), b: doneAt(2000) }, 9);
    expect(screen.queryByTestId('certificate')).toBeNull();
  });
});

describe('certificate when the level is complete', () => {
  it('shows the certificate with a Print button once every lesson in the level is done', () => {
    renderCert({ a: doneAt(1000), b: doneAt(5000) });
    expect(screen.getByTestId('certificate')).toBeInTheDocument();
    expect(screen.queryByText(/Nothing is lost/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Print' })).toBeInTheDocument();
  });

  it('uses the name from settings', () => {
    renderCert({ a: doneAt(1000), b: doneAt(5000) });
    expect(screen.getByText('Kunjappan has finished every lesson of Level 1.')).toBeInTheDocument();
  });

  it('falls back to the address term when no name is set', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', name: '', address: '' } });
    renderCert({ a: doneAt(1000), b: doneAt(5000) });
    expect(screen.getByText('Appooppa has finished every lesson of Level 1.')).toBeInTheDocument();
  });

  it('shows the date of the last completed lesson in the level', () => {
    renderCert({ a: doneAt(new Date(2026, 0, 15, 12).getTime()), b: doneAt(new Date(2026, 2, 3, 12).getTime()) });
    expect(screen.getByText('Completed on 3 March 2026')).toBeInTheDocument();
  });

  it('calls window.print from the Print button', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    renderCert({ a: doneAt(1000), b: doneAt(5000) });
    fireEvent.click(screen.getByRole('button', { name: 'Print' }));
    expect(print).toHaveBeenCalledTimes(1);
  });
});
