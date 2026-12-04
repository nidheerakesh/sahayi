import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { lessons } from '../../lib/content';
import { dailySymbol } from '../../lib/daily';
import { nextLesson } from '../../lib/unlock';
import { pull } from '../family/sync';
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

describe('family notice', () => {
  const note = { id: 'n1', text_ml: 'ഇന്ന് വിളിക്കൂ', text_en: 'Call me today', created_at: '2026-01-01T00:00:00Z' };

  const setRemote = async (list: unknown[], on: boolean) => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://proj.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (u: string) => new Response(JSON.stringify(u.includes('notices') ? list : []), { status: 200 })),
    );
    useStore.getState().setSettings({ sync: true });
    await act(() => pull());
    useStore.getState().setSettings({ sync: on });
  };

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('is hidden when no notice exists', async () => {
    await setRemote([], true);
    renderHome();
    expect(screen.queryByTestId('home-notice')).not.toBeInTheDocument();
  });

  it('shows the notice when sync is on', async () => {
    await setRemote([note], true);
    renderHome();
    expect(screen.getByTestId('home-notice')).toHaveTextContent('Call me today');
  });

  it('stays hidden when sync is off', async () => {
    await setRemote([note], false);
    renderHome();
    expect(screen.queryByTestId('home-notice')).not.toBeInTheDocument();
  });
});

describe('phone setup card', () => {
  beforeEach(() => useStore.getState().setSettings({ brand: '', nav: '' }));

  it('is shown when the phone is not set up', () => {
    renderHome();
    expect(screen.getByTestId('home-phone')).toBeInTheDocument();
    expect(screen.getByTestId('phone-setup')).toHaveAttribute('href', '/phone');
  });

  it('is shown when only the company is set', () => {
    useStore.getState().setSettings({ brand: 'samsung' });
    renderHome();
    expect(screen.getByTestId('home-phone')).toBeInTheDocument();
  });

  it('is hidden once both company and navigation are set', () => {
    useStore.getState().setSettings({ brand: 'other', nav: 'gestures' });
    renderHome();
    expect(screen.queryByTestId('home-phone')).not.toBeInTheDocument();
  });

  it('keeps one primary button on the screen', () => {
    const { container } = renderHome();
    expect(container.querySelectorAll('.primary')).toHaveLength(1);
  });
});
