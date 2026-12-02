import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { Lesson } from '../../../types/content';
import { defaultProgress, defaultSettings, useStore } from '../../../store';
import Player from '../index';

const { fx } = vi.hoisted(() => {
  const step = (en: string) => ({ text: { ml: en, en } });
  const fx: Record<string, unknown> = {
    c1: {
      id: 'c1',
      level: 1,
      module: 'basics',
      order: 4,
      type: 'challenge',
      title: { ml: 'ദൗത്യം', en: 'Send a photo to family' },
      summary: { ml: 's', en: 's' },
      icon: 'photo_camera',
      steps: [step('Open the camera'), step('Send the photo to family')],
    },
  };
  return { fx };
});

vi.mock('../../../lib/content', () => ({
  lessonById: (id: string) => fx[id] as Lesson | undefined,
  symbolById: () => undefined,
  symbols: [],
}));

vi.mock('../../../lib/audio', () => ({
  speak: vi.fn(async () => 'file'),
  stop: vi.fn(),
}));

const renderAt = () =>
  render(
    <MemoryRouter initialEntries={['/lesson/c1']}>
      <Routes>
        <Route path="/lesson/:id" element={<Player />} />
      </Routes>
    </MemoryRouter>,
  );

describe('challenge lesson', () => {
  beforeEach(() => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' }, progress: defaultProgress });
  });
  afterEach(cleanup);

  it('walks the steps and shows Done on the last one', () => {
    renderAt();
    expect(screen.getByText('Open the camera')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('next'));
    expect(screen.getByText('Send the photo to family')).toBeInTheDocument();
    expect(screen.getByTestId('done').textContent).toContain('Done');
  });

  it('marks the challenge and lesson done, and waits for family to confirm', () => {
    renderAt();
    fireEvent.click(screen.getByTestId('next'));
    fireEvent.click(screen.getByTestId('done'));

    expect(useStore.getState().progress.challenges.c1).toEqual({ done: true, confirmed: false });
    expect(useStore.getState().progress.lessons.c1.done).toBe(true);
    expect(screen.getByText('Waiting for family to confirm')).toBeInTheDocument();
    expect(screen.getByText('Well done.')).toBeInTheDocument();
  });

  it('shows the confirmed note when family has confirmed', () => {
    useStore.setState({
      progress: { ...defaultProgress, challenges: { c1: { done: false, confirmed: true } } },
    });
    renderAt();
    fireEvent.click(screen.getByTestId('next'));
    fireEvent.click(screen.getByTestId('done'));

    expect(screen.getByText('Your family has confirmed this.')).toBeInTheDocument();
    expect(screen.queryByText('Waiting for family to confirm')).not.toBeInTheDocument();
  });
});
