import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import Feature from './index';
import { defaultProgress, defaultSettings, useStore } from '../../store';

const reset = () => {
  useStore.setState({ settings: defaultSettings, progress: defaultProgress });
  document.documentElement.className = '';
  document.documentElement.style.removeProperty('--scale');
};

describe('settings screen', () => {
  beforeEach(reset);
  afterEach(cleanup);

  it('changes language in the store', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('lang-en'));
    expect(useStore.getState().settings.lang).toBe('en');
    fireEvent.click(screen.getByTestId('lang-both'));
    expect(useStore.getState().settings.lang).toBe('both');
  });

  it('changes text scale in the store', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('scale-1.5'));
    expect(useStore.getState().settings.scale).toBe(1.5);
  });

  it('toggles high contrast in the store', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('contrast'));
    expect(useStore.getState().settings.contrast).toBe(true);
    fireEvent.click(screen.getByTestId('contrast'));
    expect(useStore.getState().settings.contrast).toBe(false);
  });

  it('keeps the family number to digits only', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByTestId('family'), { target: { value: '+91 98765 43210' } });
    expect(useStore.getState().settings.familyPhone).toBe('919876543210');
  });

  it('stores name and address term', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByTestId('name'), { target: { value: 'Kunjan' } });
    fireEvent.change(screen.getByTestId('address'), { target: { value: 'Ammooma' } });
    expect(useStore.getState().settings.name).toBe('Kunjan');
    expect(useStore.getState().settings.address).toBe('Ammooma');
  });

  it('turns family sync on and off', () => {
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('sync')).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(screen.getByTestId('sync'));
    expect(useStore.getState().settings.sync).toBe(true);
    expect(screen.getByTestId('sync')).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByTestId('sync'));
    expect(useStore.getState().settings.sync).toBe(false);
    expect(screen.getByTestId('sync')).toHaveAttribute('aria-checked', 'false');
  });

  it('copies the family link with this phone code when sync is on', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://proj.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');
    const w = vi.fn(async () => undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: w }, configurable: true });
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', sync: true } });
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId('family-link'));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Link copied'));
    expect(w.mock.calls[0]).toEqual([`${location.origin}${location.pathname}#/family?code=${localStorage.getItem('sahayi-device')}`]);
    vi.unstubAllEnvs();
  });

  it('hides the family link while sync is off', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://proj.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    expect(screen.queryByTestId('family-link')).toBeNull();
    vi.unstubAllEnvs();
  });
});

describe('phone row', () => {
  beforeEach(reset);
  afterEach(cleanup);

  it('shows Not set for both answers before setup', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('phone-change')).toHaveAttribute('href', '/phone');
    expect(screen.getAllByText('Not set').length).toBeGreaterThanOrEqual(2);
  });

  it('shows the chosen company and navigation', () => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en', brand: 'vivo', nav: 'gestures' } });
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );
    expect(screen.getByText('Vivo')).toBeInTheDocument();
    expect(screen.getByText('A thin line, no buttons')).toBeInTheDocument();
    expect(screen.queryByText('Not set')).not.toBeInTheDocument();
  });
});

describe('settings applied to the document', () => {
  afterEach(cleanup);

  beforeEach(() => {
    reset();
    window.location.hash = '#/settings';
  });

  afterEach(() => {
    window.location.hash = '';
  });

  it('sets --scale on html when text scale changes', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('scale-2'));
    expect(document.documentElement.style.getPropertyValue('--scale')).toBe('2');
  });

  it('sets the contrast class on html when high contrast changes', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('contrast'));
    expect(document.documentElement.classList.contains('contrast')).toBe(true);
    fireEvent.click(screen.getByTestId('contrast'));
    expect(document.documentElement.classList.contains('contrast')).toBe(false);
  });
});
