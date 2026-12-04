import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { defaultProgress, defaultSettings, useStore } from '../../store';
import Feature from './index';

const url = 'https://proj.supabase.co';

describe('family admin page', () => {
  beforeEach(() => {
    useStore.setState({ settings: defaultSettings, progress: defaultProgress });
    localStorage.clear();
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  const mount = () =>
    render(
      <MemoryRouter>
        <Feature />
      </MemoryRouter>,
    );

  it('shows the optional setup message when env vars are missing', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    mount();
    expect(screen.getByRole('link', { name: 'supabase/README.md' })).toBeInTheDocument();
    expect(screen.queryByTestId('family-pair')).toBeNull();
  });

  const A = '0f8fad5b-d9cb-469f-a165-70867728950e';
  const env = () => {
    vi.stubEnv('VITE_SUPABASE_URL', url);
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('[]', { status: 200 })));
  };

  it('asks to connect a phone when configured and nothing is paired', () => {
    env();
    mount();
    expect(screen.getByTestId('family-pair')).toBeInTheDocument();
    expect(screen.queryByTestId('family-forget')).toBeNull();
  });

  it('pairs from a pasted link and loads the dashboard', async () => {
    env();
    mount();
    fireEvent.change(screen.getByTestId('family-code'), { target: { value: `https://x.test/#/family?code=${A}` } });
    fireEvent.click(screen.getByTestId('family-connect'));
    await waitFor(() => expect(screen.getByTestId('family-forget')).toBeInTheDocument());
    expect(JSON.parse(localStorage.getItem('sahayi-family-codes') ?? '[]')).toEqual([A]);
  });

  it('shows an error for a bad code', () => {
    env();
    mount();
    fireEvent.change(screen.getByTestId('family-code'), { target: { value: 'hello' } });
    fireEvent.click(screen.getByTestId('family-connect'));
    expect(screen.queryByTestId('family-forget')).toBeNull();
    expect(localStorage.getItem('sahayi-family-codes')).toBeNull();
  });

  it('pairs from the code in the link and forgets on request', async () => {
    env();
    render(
      <MemoryRouter initialEntries={[`/family?code=${A}`]}>
        <Feature />
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByTestId('family-forget')).toBeInTheDocument());
    fireEvent.click(screen.getByTestId('family-forget'));
    expect(screen.getByTestId('family-pair')).toBeInTheDocument();
    expect(localStorage.getItem('sahayi-family-codes')).toBeNull();
  });
});
