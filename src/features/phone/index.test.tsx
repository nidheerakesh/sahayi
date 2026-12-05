import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import Feature from './index';
import { defaultProgress, defaultSettings, useStore } from '../../store';

const reset = () => {
  useStore.setState({ settings: defaultSettings, progress: defaultProgress });
};

describe('phone setup screen', () => {
  beforeEach(reset);
  afterEach(cleanup);

  it('stores the chosen phone company', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('brand-xiaomi'));
    expect(useStore.getState().settings.brand).toBe('xiaomi');
    expect(screen.getByTestId('brand-xiaomi')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('brand-samsung')).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(screen.getByTestId('brand-other'));
    expect(useStore.getState().settings.brand).toBe('other');
  });

  it('stores the chosen bottom navigation', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('nav-gestures'));
    expect(useStore.getState().settings.nav).toBe('gestures');
    expect(screen.getByTestId('nav-gestures')).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByTestId('nav-buttons'));
    expect(useStore.getState().settings.nav).toBe('buttons');
  });

  it('styles only the chosen option as selected', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('brand-vivo'));
    expect(screen.getByTestId('brand-vivo')).toHaveClass('on');
    expect(screen.getByTestId('brand-oppo')).toHaveClass('secondary');
  });

  it('save returns to Home when there is no history', () => {
    window.location.hash = '#/phone';
    render(<App />);
    fireEvent.click(screen.getByTestId('done'));
    expect(window.location.hash).toBe('#/');
    window.location.hash = '';
  });
});

describe('phone model detection', () => {
  beforeEach(reset);
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const mount = () =>
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );

  const hint = (model: string) =>
    vi.stubGlobal('navigator', {
      ...navigator,
      userAgent: 'Mozilla/5.0 (Linux; Android 10; K)',
      userAgentData: { getHighEntropyValues: async () => ({ model }) },
    });

  it('offers the detected brand and saves it on Yes', async () => {
    hint('SM-A515F');
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
    mount();
    expect(await screen.findByTestId('detect')).toHaveTextContent('This looks like a Samsung phone (SM-A515F)');
    fireEvent.click(screen.getByTestId('detect-yes'));
    expect(useStore.getState().settings.brand).toBe('samsung');
    expect(screen.queryByTestId('detect')).toBeNull();
  });

  it('hides the guess on No without saving', async () => {
    hint('CPH2239');
    mount();
    fireEvent.click(await screen.findByTestId('detect-no'));
    expect(screen.queryByTestId('detect')).toBeNull();
    expect(useStore.getState().settings.brand).toBe('');
  });

  it('shows nothing for an unknown model or once a brand is set', async () => {
    hint('Pixel 7');
    mount();
    await Promise.resolve();
    expect(screen.queryByTestId('detect')).toBeNull();
    cleanup();
    hint('SM-A515F');
    useStore.setState({ settings: { ...defaultSettings, brand: 'xiaomi' } });
    mount();
    await Promise.resolve();
    expect(screen.queryByTestId('detect')).toBeNull();
  });
});
