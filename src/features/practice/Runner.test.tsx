import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { defaultSettings, useStore } from '../../store';
import type { Drill } from '../../types/content';
import Runner from './Runner';

const drill: Drill = {
  id: 'fx',
  title: { ml: 'Fixture', en: 'Fixture drill' },
  app: 'home',
  steps: [
    { target: 'app-settings', hint: { ml: 'Tap Settings', en: 'Tap Settings' } },
    { target: 'toggle-wifi', hint: { ml: 'Turn Wi-Fi on', en: 'Turn Wi-Fi on' } },
  ],
};

const el = (id: string) => document.querySelector(`[data-sim="${id}"]`) as HTMLElement;

const renderRunner = () =>
  render(
    <MemoryRouter>
      <Runner drill={drill} />
    </MemoryRouter>,
  );

describe('drill runner', () => {
  beforeEach(() => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
  });

  afterEach(cleanup);

  it('advances only when the step target is tapped', () => {
    renderRunner();
    expect(screen.getByText('Tap Settings')).toBeInTheDocument();
    fireEvent.click(el('app-settings'));
    expect(screen.getByText('Turn Wi-Fi on')).toBeInTheDocument();
    expect(el('toggle-wifi')).not.toBeNull();
  });

  it('ignores wrong taps and offers help after two', () => {
    renderRunner();
    fireEvent.click(el('app-phone'));
    expect(screen.getByText('Tap Settings')).toBeInTheDocument();
    expect(screen.queryByText('Tap Show me for help')).toBeNull();
    fireEvent.click(el('key-1'));
    expect(screen.getByText('Tap Settings')).toBeInTheDocument();
    expect(screen.getByText('Tap Show me for help')).toBeInTheDocument();
  });

  it('Show me highlights the target and the highlight moves on with the step', () => {
    renderRunner();
    fireEvent.click(screen.getByRole('button', { name: 'Show me' }));
    expect(el('app-settings')).toHaveClass('sim-hl');
    fireEvent.click(el('app-settings'));
    expect(el('app-settings')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Show me' }));
    expect(el('toggle-wifi')).toHaveClass('sim-hl');
  });

  it('Show me opens the app that holds the target', () => {
    renderRunner();
    fireEvent.click(el('app-settings'));
    fireEvent.click(el('nav-home'));
    expect(el('toggle-wifi')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Show me' }));
    expect(el('toggle-wifi')).toHaveClass('sim-hl');
  });

  it('shows Well done with Practice again after the last target', () => {
    renderRunner();
    fireEvent.click(el('app-settings'));
    fireEvent.click(el('toggle-wifi'));
    expect(screen.getByText('Well done')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Practice again' }));
    expect(screen.getByText('Tap Settings')).toBeInTheDocument();
  });
});

describe('drill runner with gesture navigation', () => {
  beforeEach(() => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', nav: 'gestures' } });
  });

  afterEach(cleanup);

  it('finishes the drill by tapping its targets', () => {
    renderRunner();
    fireEvent.click(el('app-settings'));
    expect(screen.getByText('Turn Wi-Fi on')).toBeInTheDocument();
    fireEvent.click(el('toggle-wifi'));
    expect(screen.getByText('Well done')).toBeInTheDocument();
  });

  it('Show me opens the app that holds the target after the handle takes you home', () => {
    renderRunner();
    fireEvent.click(el('app-settings'));
    fireEvent.click(el('nav-home'));
    expect(el('toggle-wifi')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Show me' }));
    expect(el('toggle-wifi')).toHaveClass('sim-hl');
  });
});

describe('drill runner with phone hints', () => {
  afterEach(cleanup);

  const vd: Drill = {
    id: 'vx',
    title: { ml: 'V', en: 'V' },
    app: 'home',
    steps: [
      {
        target: 'more-apps',
        hint: { ml: 'Swipe up', en: 'Swipe up' },
        vary: [{ brand: ['xiaomi'], hint: { ml: 'Swipe left', en: 'Swipe left' } }],
      },
      { target: 'app-clock', hint: { ml: 'Tap Clock', en: 'Tap Clock' } },
    ],
  };

  it('shows the hint for the learner phone', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', brand: 'xiaomi' } });
    render(
      <MemoryRouter>
        <Runner drill={vd} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Swipe left')).toBeInTheDocument();
    fireEvent.click(el('more-apps'));
    expect(screen.getByText('Tap Clock')).toBeInTheDocument();
  });

  it('shows the default hint for other phones', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', brand: 'samsung' } });
    render(
      <MemoryRouter>
        <Runner drill={vd} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Swipe up')).toBeInTheDocument();
  });
});
